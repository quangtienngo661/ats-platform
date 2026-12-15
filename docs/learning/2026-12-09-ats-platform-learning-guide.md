# ATS Platform: tài liệu học theo từng giai đoạn (GĐ1–GĐ4)

> **Ngày viết:** 09/12/2026. **Code đối chiếu:** nhánh `fix/manual-test-findings`, tức `dev` (đã merge GĐ1–GĐ4, PR #60–#85) cộng một số thay đổi chưa commit. Vì vậy số dòng của `interview-generation.processor.ts` và `copilot.service.ts` có thể lệch vài dòng so với `dev`.
> **Cách làm:** đọc spec và delivery của từng giai đoạn, rồi mở code kiểm từng điểm. Các trích dẫn `file:line` quan trọng đã được grep lại trong cùng ngày.
> **Độ tin cậy:** đoạn code trích nguyên văn (có thể rút gọn). Con số trong ví dụ có hai loại: lấy từ unit test, ghi **(số trong test)**; tự đặt để minh hoạ, ghi **(minh hoạ)**. Tài liệu này không chạy test nào.
> **Khi nào cũ:** khi code ở các file được trích thay đổi. Gặp chỗ lệch thì tin code, không tin tài liệu này.

Đường dẫn trong bài là đường dẫn tương đối từ gốc repo. `api/` là `apps/api/src/app/`, `common/` là `apps/api/src/common/`, `web/` là `apps/web/src/`.

---

## 0. Bức tranh chung

```
Trình duyệt (Next.js, apps/web)
   │  HTTP (server action)          │  Socket.IO (room user_<id>, job_<id>)
   ▼                                ▼
NestJS API (apps/api) ── BullMQ (Redis) ── các worker: cv-processing, cv-screening,
   │                                           embedding, notification-email, interview-reminders
   ▼
PostgreSQL 18 + pgvector  (Prisma, libs/backend/database)
   ▲
LLM: Gemini hoặc OpenAI (LlmService)   Embedding: OpenAI   Video: LiveKit
```

| GĐ | Thời gian (đề cương) | Chủ đề | Ý chính cần hiểu |
|---|---|---|---|
| 1 | 07–27/09 | Multi-tenant, org_admin, ổn định | Mỗi dòng dữ liệu thuộc một tổ chức; API lọc theo tổ chức ở mọi truy vấn |
| 2 | 28/09–25/10 | Nghiệp vụ tuyển dụng | State machine của đơn, việc nặng đẩy vào queue, email theo kiểu outbox |
| 3 | 26/10–22/11 | RAG | Biến chữ thành vector, tìm cái gần nghĩa, nhét kết quả vào prompt |
| 4 | 23/11–13/12 | Phỏng vấn video, co-pilot, thống kê | Token có hạn theo cửa sổ giờ, phòng chờ qua socket, gợi ý bằng luật chứ không bằng LLM |
| 5 | 14–26/12 | Kiểm thử, tối ưu, báo cáo | Chưa bắt đầu |

Ba mẫu thiết kế lặp lại ở mọi giai đoạn. Nhận ra chúng thì đọc code nhanh hơn:

1. **Hàm thuần cho luật, service cho phần nối DB.** Ví dụ `joinWindow`, `suggestNextStep`, `matchSkills`, `costOf`, `reachedStages`. Luật nằm trong hàm không đụng DB nên test được mọi biên với chi phí thấp.
2. **Việc chậm hoặc dễ hỏng thì đẩy vào BullMQ.** Request HTTP trả lời ngay, worker làm phần nặng và tự thử lại.
3. **Không tin dữ liệu từ client.** Không tin tổ chức ghi trong token, không tin MIME khai báo, không tin `bankQuestionId` LLM trả về, không tin `key` gợi ý đã cũ.

---

## 1. GĐ1: Multi-tenant và làm vững hệ thống

### 1.1 Organization là ranh giới giữa các công ty

**Vấn đề.** Một database phục vụ nhiều công ty. Recruiter của công ty A không được thấy tin tuyển dụng nháp, đơn hay CV đã chấm của công ty B.

**Cách làm.** Có thêm bảng `Organization` nằm trên `Department`. Các bảng nghiệp vụ (department, job posting, application, cv screening, ai config…) có cột `organizationId` NOT NULL kèm index. Hai ngoại lệ cố ý: `Candidate` không có `organizationId` vì ứng viên là kho chung, ai cũng nộp được vào mọi công ty; `Skill` cũng dùng chung.

Bằng chứng:
- `libs/backend/database/prisma/schema.prisma`: `model Organization` và `enum UserRole { candidate recruiter admin org_admin }`.
- Ràng buộc mà Prisma không viết được thì viết bằng SQL trong migration `20260916133840_add_org_admin_binding_check`:
  ```sql
  CHECK (("role" = 'org_admin') = ("organization_id" IS NOT NULL))
  ```
  Đọc là: tài khoản là `org_admin` khi và chỉ khi có gắn tổ chức. Enum value và CHECK nằm ở hai migration riêng, vì Postgres không cho dùng một enum value mới trong chính transaction tạo ra nó.

### 1.2 Không tin tổ chức ghi trong token

Thoạt nghe thì tưởng JWT chứa `organizationId`. Thực tế **không chứa**. [auth.service.ts:148-152](../../apps/api/src/app/auth/auth.service.ts#L148):

```ts
const accessToken = await this.jwtService.signAsync({
  userId: user.userId,
  role: user.role as UserRole,
  fullName: user.fullName,
});
```

Mỗi request, `JwtStrategy` đọc lại role, trạng thái và tổ chức từ DB qua `resolveTenantCaller` ([jwt.strategy.ts:42](../../apps/api/src/app/auth/strategies/jwt.strategy.ts#L42)). Kết quả là một object `TenantCaller` ([tenant-caller.ts:16](../../apps/api/src/common/tenancy/tenant-caller.ts#L16)): `{ userId, role, organizationId }`.

**Ví dụ (minh hoạ).** Token của recruiter X được cấp lúc X còn ở công ty A. Admin chuyển X sang công ty B hoặc khoá tài khoản. Request kế tiếp đọc DB nên áp ngay công ty B, hoặc trả 401 "Tài khoản đã bị vô hiệu hóa". Không phải đợi token hết hạn.

Test: `apps/api/src/app/auth/strategies/jwt.strategy.spec.ts`, ca "reads the organization fresh on every request, never from the token".

### 1.3 Lọc theo tổ chức bằng helper gọi tường minh

Dự án không dùng Prisma middleware hay Row-Level Security. Service gọi helper một cách tường minh, nên đọc code là thấy chỗ nào đã lọc. Helper chính, [tenant-caller.ts:61-69](../../apps/api/src/common/tenancy/tenant-caller.ts#L61):

```ts
export function organizationScope(caller: TenantCaller): { organizationId?: string } {
  if (isPlatformAdmin(caller.role)) return {};
  if (isOrganizationStaff(caller.role)) {
    return { organizationId: requireCallerOrganization(caller) };
  }
  throw new ForbiddenException(NOT_ALLOWED);
}
```

Cùng file còn có:
- `requireCallerOrganization` (:48): staff chưa gắn tổ chức thì trả 403. Không trả danh sách rỗng, vì danh sách rỗng trông giống "không có dữ liệu" và che mất lỗi cấu hình. Đây gọi là *fail closed*.
- `assertInCallerOrganizationOr404` (:105): dữ liệu của tổ chức khác thì trả **404**, không trả 403, để người ngoài không biết id đó có tồn tại.
- `resolveWriteOrganization` (:129): khi tạo mới thì dùng tổ chức của chính người gọi.

**Đường đi của một request** `GET /api/job-postings` từ recruiter công ty A:

```
request-id middleware → Helmet → JwtStrategy.validate → resolveTenantCaller (đọc DB)
  → JobPostingsController.findAll → JobPostingsService.findAll
  → where = { ...organizationScope(viewer) }  = { organizationId: 'A' }
  → prisma.jobPosting.findMany({ where })  → tin của công ty B không bao giờ ra
```

Có một ngoại lệ cố ý: khách vãng lai và ứng viên thấy tin `active` của **mọi** công ty, vì bảng việc làm là chung. Chỉ staff bị giới hạn theo tổ chức.

### 1.4 Hai cấp admin

[roles.guard.ts:12](../../apps/api/src/common/guards/roles.guard.ts#L12):

```ts
export function grantedRoles(role: UserRole): UserRole[] {
    return role === UserRole.org_admin ? [UserRole.org_admin, UserRole.recruiter] : [role];
}
```

- `admin` là chủ nền tảng, đi qua mọi route.
- `org_admin` là quản trị của một công ty. Nó tự có quyền của `recruiter`, nên không phải sửa từng `@Roles(...)` trên hàng chục route.

**Ví dụ.** org_admin gọi `POST /api/organizations` (route yêu cầu `admin`): danh sách quyền `[org_admin, recruiter]` không chứa `admin`, nên bị 403. Cũng org_admin đó gọi `POST /api/job-postings` (yêu cầu `admin` hoặc `recruiter`) thì qua được nhờ `recruiter`; sau đó service vẫn chỉ cho làm trong tổ chức của nó.

### 1.5 BullMQ retry và cái bẫy "shallow merge"

Đây là bài học quan trọng nhất của Phase 0.5: **tick checkbox khi hành vi đã được chứng minh lúc chạy, không phải khi viết xong code.**

[app.module.ts:55-66](../../apps/api/src/app/app.module.ts#L55):

```ts
// Every queue inherits these. IMPORTANT: `registerQueue()` merges shallowly
// ({ ...sharedConfig, ...queueConfig } in @nestjs/bullmq), so passing
// `defaultJobOptions` there REPLACES this object wholesale ...
defaultJobOptions: {
  attempts: 3,
  backoff: { type: 'exponential', delay: 10000 },
  removeOnComplete: true,
},
```

"Shallow merge" là gộp hai object chỉ ở tầng ngoài cùng. Nếu một module gọi `registerQueue({ name, defaultJobOptions: { removeOnComplete: true } })`, toàn bộ object `defaultJobOptions` chung bị **thay hẳn**. `attempts` biến mất, nên job chỉ chạy một lần. Phase 0 đã tick "attempts: 3", nhưng 3 queue thực tế không retry.

**Ví dụ.** Gemini lỗi tạm thời khi chấm CV. Lần 1 hỏng, đợi khoảng 10 giây, lần 2 hỏng, đợi khoảng 20 giây, lần 3. Trong worker, [cv-screenings.processor.ts](../../apps/api/src/app/cv-screenings/processors/cv-screenings.processor.ts) tự hỏi "đây có phải lần cuối không":

```ts
const maxAttempts = job.opts.attempts ?? 1;
const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;
```

Chưa phải lần cuối thì ném lỗi lại để BullMQ thử tiếp. Lần cuối mới ghi `failed`.

**Lỗ hổng còn lại.** Không có unit test nào giữ quy tắc "không truyền `defaultJobOptions` trong `registerQueue`". Quy tắc này chỉ được giữ bằng comment.

### 1.6 Các lớp bảo vệ khác của Phase 0/0.5

| Lớp | Chống gì | Bằng chứng |
|---|---|---|
| Rate limit lưu trong Redis | Dò mật khẩu. Bộ đếm còn nguyên khi API khởi động lại | `auth.module.ts`: `throttlers: [{ ttl: 60000, limit: 5 }]`, `storage: new RedisThrottlerStorage(redis)` |
| Magic bytes của PDF | File `.exe` đổi tên thành `.pdf` | [cvs.service.ts:13, :42](../../apps/api/src/app/cvs/cvs.service.ts#L42): 5 byte đầu phải là `%PDF-` |
| Kiểm env lúc khởi động | Thiếu key thì app chết ngay khi boot với danh sách lỗi dễ đọc, không chết âm thầm lúc dùng | `common/configs/env.validation.ts` |
| Helmet, CORS, Swagger | Header bảo mật; Swagger tắt ở production | `apps/api/src/main.ts` |
| Correlation ID | Lần theo một request qua log | `request-id.middleware.ts` + `nestjs-cls` |

**Ví dụ magic bytes.** Ứng viên gửi `virus.exe` đổi tên thành `cv.pdf`, header khai `Content-Type: application/pdf`. Lớp 1 (MIME khai báo) cho qua. Lớp 2 đọc 5 byte đầu là `MZ…`, khác `%PDF-`, nên trả 400 "File không đúng định dạng PDF". Không tạo dòng CV và không đưa job vào queue.

Hai lỗ hổng còn mở: `refresh`, `logout` và `request-email-verification` chưa có rate limit; file bị từ chối vẫn nằm lại trong `uploads/` vì multer đã lưu nó trước khi kiểm.

<details><summary>Tự kiểm tra GĐ1</summary>

1. Vì sao gọi `GET /job-postings/<id của công ty B>` trả 404 chứ không trả 403? → Trả 403 là thừa nhận id đó tồn tại, nên lộ thông tin. 404 trông giống hệt một id không có thật.
2. Đổi tổ chức của recruiter thì phải đợi token hết hạn không? → Không. `JwtStrategy` đọc lại DB ở mỗi request.
</details>

---

## 2. GĐ2: Nghiệp vụ tuyển dụng

### 2.1 State machine của đơn ứng tuyển (Kanban)

**Vấn đề.** Recruiter không được nhảy cóc, ví dụ từ `screening` thẳng sang `offer`, và mỗi lần chuyển phải để lại lịch sử.

[applications.service.ts:39-58](../../apps/api/src/app/applications/applications.service.ts#L39):

```ts
const VALID_TRANSITIONS = {
  [ApplicationStatus.applied]:   [ApplicationStatus.screening, ApplicationStatus.rejected],
  [ApplicationStatus.screening]: [ApplicationStatus.interview, ApplicationStatus.rejected],
  [ApplicationStatus.interview]: [ApplicationStatus.offer,     ApplicationStatus.rejected],
  [ApplicationStatus.offer]:     [ApplicationStatus.hired,     ApplicationStatus.rejected],
};
```

```
applied → screening → interview → offer → hired
   └──────────┴───────────┴─────────┴──→ rejected      (hired, rejected, cancelled: trạng thái cuối)
```

Khi chuyển hợp lệ, một transaction làm ba việc: đổi status, ghi `applicationHistory`, và nếu là `rejected` thì huỷ các lịch phỏng vấn sắp tới. Sau khi transaction xong mới gửi thông báo cho ứng viên.

**Ví dụ.** Kéo thẻ từ `screening` sang `offer` thì nhận 400: "Không thể chuyển trạng thái từ 'screening' sang 'offer'. Các trạng thái hợp lệ: [interview, rejected]". Không ghi gì và không gửi email.

Web (`KanbanClient.tsx`) cũng chặn kéo lùi và nhảy cóc, nhưng đó chỉ là trải nghiệm người dùng. **API mới là nơi quyết định.** Test `applications.service.spec.ts` thử đủ 49 cặp (7×7 trạng thái).

### 2.2 CV pipeline: upload trả lời ngay, parse chạy ngầm

```
POST /cvs/upload ─► kiểm %PDF- ─► rút text ─► lưu CV (pending) ─► queue "cv-processing"
                                                                        │
   CvParsingProcessor ◄─────────────────────────────────────────────────┘
     ├─ LlmService.parseCV (Gemini flash)
     ├─ transaction: tạo CVParsedData + CV = completed
     ├─ queue "embedding" (GĐ3)
     └─ socket "cvs:parsed_successfully"
```

`cvs.service.ts:73`: `this.cvProcessingQueue.add('parse-cv', { cvId })`. Queue giới hạn 15 job/phút (`setGlobalRateLimit(15, 60000)`) để không vượt quota của AI. Ứng viên phải bấm xác nhận kết quả parse (`isConfirmed`) thì mới nộp đơn được.

### 2.3 AI screening: LLM chấm điểm thành phần, code tính điểm tổng

LLM trả về ba điểm thành phần (kỹ năng, kinh nghiệm, học vấn). **Điểm tổng và đề xuất do code tính, không do LLM**, [cv-screenings.service.ts:442-459](../../apps/api/src/app/cv-screenings/cv-screenings.service.ts#L442):

```ts
const raw = skillsScore * wSkills + experienceScore * wExp + educationScore * wEdu;
return Math.round(raw * 100) / 100;
...
if (overallScore >= normalizedThreshold) return AiRecommendation.interview;
return AiRecommendation.reject;
```

**Ví dụ (số trong test).** Trọng số 0,5/0,3/0,2, LLM chấm 80/70/90. Điểm tổng = 40 + 21 + 18 = **79**. Ngưỡng 60 thì đề xuất `interview`. Ngưỡng ghi dạng phân số 0,8 được hiểu là 80, nên 79 ra `reject`.

Kết quả chấm **chỉ là gợi ý** (ADR 0002): nó không bao giờ tự đổi trạng thái đơn. Enum `AiRecommendation` chỉ còn `interview` và `reject`; mức `hire` đã bỏ từ 16/07. Recruiter có thể duyệt hoặc sửa điểm (`reviewScreening`), và phải ghi chú khi sửa.

### 2.4 Chấm hàng loạt (SP2)

- Mỗi lần tối đa 50 đơn (`BULK_SCREENING_LIMIT`). Mỗi user gọi tối đa 3 lần/phút; bộ đếm tính theo `userId`, không theo IP.
- Bulk không có queue riêng. Nó đưa N job vào **chính queue `cv-screening`**, kèm `notify: false` để recruiter không bị 50 thông báo dồn.
- Một hàm `checkScreeningEligibility` (`screening-eligibility.ts`) dùng chung cho nút chấm một đơn và nút chấm hàng loạt, nên hai nút không bao giờ đưa ra kết luận khác nhau. Có 5 lý do bỏ qua: chưa chuyển sang screening, đã ở trạng thái cuối, đang trong hàng đợi, đã chấm, thất bại 3 lần.

**Ví dụ (minh hoạ).** Tin có 60 đơn chưa chấm. `POST {}` đưa 50 đơn nộp sớm nhất vào queue và trả `{ queued: 50, skipped: [], remaining: 10 }`. Gọi lần hai thì chấm nốt 10 đơn. Gọi lần thứ tư trong cùng một phút thì nhận 429.

Xuất CSV: có BOM để Excel đọc đúng tiếng Việt, xuống dòng CRLF, và chống *CSV injection*. Ô bắt đầu bằng `= + - @` được thêm tab phía trước. Nhờ vậy tên `=cmd|'/c calc'!A1` không chạy thành công thức khi mở trong Excel.

### 2.5 Email tự động (SP3): bảng `email_notifications` làm outbox

**Vấn đề.** Gửi email không được làm chậm thao tác của recruiter. Nếu SMTP lỗi thì vẫn phải còn bản ghi để biết và gửi lại.

```
updateStatus (đã commit) ─► notify():
   1. tạo thông báo trong app (lỗi thì chỉ ghi log)
   2. INSERT email_notifications (status = pending; user bị khoá thì skipped)
   3. queue.add('send-notification-email', { notificationId }, { jobId: notificationId })
NotificationEmailProcessor ─► render ─► MailService.sendMail ─► sent | skipped | failed
```

Chi tiết đáng học:
- Chỉ gửi email khi đơn chuyển sang `interview`, `offer`, `hired` hoặc `rejected` (`NOTIFY_CANDIDATE_ON`, `candidate-notifications.service.ts:34`). Chuyển sang `screening` thì không gửi.
- `jobId = id của dòng`, nên lỡ add cùng một dòng hai lần thì BullMQ bỏ qua lần sau. Worker gặp dòng đã `sent` cũng bỏ qua. Đây là tính *idempotent*: chạy lại không gây gửi trùng.
- Bị từ chối kèm 2 lịch phỏng vấn bị huỷ thì gửi **một** email `application_rejected` liệt kê hai lịch đó, không gửi thêm hai email huỷ lịch.
- Môi trường test dùng **Mailpit** (`docker-compose.test.yml`) để hứng email thật. E2E đọc hộp thư Mailpit để kiểm.

### 2.6 Scorecard, ghi chú nội bộ, so sánh ứng viên (SP1)

| Tính năng | Luật chính | Ví dụ lỗi |
|---|---|---|
| Scorecard (1–5, 4 tiêu chí) | Chỉ người phỏng vấn của lịch đó được nộp; lịch phải `completed`; DB có CHECK 1..5 | Người đặt lịch (không phải người phỏng vấn) nộp thì 403; lịch còn `scheduled` thì 409 |
| Ghi chú nội bộ | Chỉ tác giả được sửa hoặc xoá; ứng viên không bao giờ thấy | Platform admin cố viết ghi chú thì 403 |
| So sánh | 2–4 đơn của cùng một tin; không xếp hạng, không ghi gì | Gửi 5 id hoặc id của tin khác thì 400 |

### 2.7 Phía ứng viên (PR #64)

- Lịch phỏng vấn của ứng viên chỉ trả các trường cần thiết (`candidateScheduleSelect`): có tên người phỏng vấn nhưng không có email hay số điện thoại. Đây là nguyên tắc *least privilege*: chỉ đưa đúng phần cần dùng.
- Timeline chỉ hiện lý do từ chối ở lần từ chối mới nhất, và chỉ khi đơn vẫn đang `rejected`.
- Lọc lương theo khoảng giao nhau: tin 20–30 triệu khớp với bộ lọc 15–25 triệu; tin không ghi lương bị loại khi đang lọc lương.

<details><summary>Tự kiểm tra GĐ2</summary>

1. Vì sao điểm tổng do code tính mà không để LLM tính? → Để cộng trọng số luôn đúng, kiểm bằng test được, và đổi trọng số mà không phải đổi prompt.
2. Redis sập đúng lúc `queue.add` email thì sao? → Dòng `email_notifications` vẫn ở `pending` và có log cảnh báo. Request của recruiter không lỗi.
</details>

---

## 3. GĐ3: RAG (Retrieval-Augmented Generation)

### 3.1 RAG là gì, nói gọn

LLM chỉ biết những gì nằm trong prompt. **RAG** gồm ba bước:

1. **Retrieval:** tìm trong dữ liệu của mình vài mẩu liên quan nhất tới câu hỏi.
2. **Augmented:** dán các mẩu đó vào prompt.
3. **Generation:** để LLM trả lời dựa trên prompt đã có thêm dữ kiện.

Để "tìm cái liên quan", ta không so chữ mà so **nghĩa**. Nghĩa được biểu diễn bằng vector.

**Vấn đề thật của dự án (bug B-01).** Trước GĐ3, LLM tự so kỹ năng trong CV với kỹ năng của tin. Cùng một CV chấm hai lần ra hai kết quả khác nhau, và "ReactJS" với "React.js" lúc khớp lúc không. GĐ3 chuyển việc so khớp sang code và dùng vector.

### 3.2 Embedding: chữ thành vector

Embedding model biến một đoạn chữ thành một dãy số (ở đây 1536 số). Hai đoạn chữ cùng nghĩa cho ra hai vector chỉ về cùng một hướng.

[embedding.service.ts:7-8](../../apps/api/src/common/external-apis/embedding/embedding.service.ts#L7):

```ts
export const EMBEDDING_MODEL = 'text-embedding-3-small';
export const EMBEDDING_DIMENSIONS = 1536;   // phải khớp cột vector(1536) trong DB
```

Embedding **luôn dùng OpenAI**, kể cả khi `AI_PROVIDER=gemini`.

**Chữ nào được embed?** [embedding-text.ts](../../apps/api/src/common/vector/embedding-text.ts#L59) (`buildEmbeddingText`):

| Đối tượng | Chữ được embed | Ví dụ |
|---|---|---|
| Skill | tên + từ đồng nghĩa, nối bằng `; ` | `ReactJS; React; React.js` |
| CV đã parse | summary + `Skills: …` + `Positions: …` | `Backend dev 3 năm\nSkills: React.js; Node\nPositions: Senior Developer` |
| Câu hỏi phỏng vấn | nội dung câu hỏi | `Giải thích useEffect chạy khi nào?` |

### 3.3 Đo "gần nghĩa": cosine similarity

Cosine similarity đo góc giữa hai vector: 1 là cùng hướng, 0 là không liên quan. Code tự viết hàm này, [skill-matcher.ts:31](../../apps/api/src/app/cv-screenings/skill-matcher.ts#L31): `dot / (sqrt(normA) * sqrt(normB))`.

**Tính tay với vector 3 chiều (minh hoạ):**

```
a = [1, 2, 0]      b = [2, 3, 1]      c = [0, 0, 3]
a·b = 1·2 + 2·3 + 0·1 = 8
|a| = √5 ≈ 2,236   |b| = √14 ≈ 3,742
cos(a, b) = 8 / (2,236 × 3,742) ≈ 0,956   → rất gần
cos(a, c) = 0 / (…) = 0                    → không liên quan
```

Vector thật có 1536 chiều, nhưng phép tính giống hệt. pgvector có toán tử `<=>` tính **cosine distance** = 1 − cosine similarity. Distance càng nhỏ thì càng gần.

### 3.4 pgvector: vector nằm ngay trong Postgres

Migration `20261102200000_enable_pgvector_and_embedding_columns`:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE "skills"         ADD COLUMN "embedding" vector(1536);
ALTER TABLE "cv_parsed_data" ADD COLUMN "embedding" vector(1536);
```

- Prisma không hiểu kiểu `vector`, nên schema ghi `embedding Unsupported("vector(1536)")?`. Mọi thao tác đọc và ghi vector đi qua raw SQL trong `VectorSearchService`.
- Cột cho phép null, nghĩa là "chưa embed". Truy vấn tìm kiếm luôn lọc `embedding IS NOT NULL`.
- **Không có index ANN** (HNSW hay ivfflat). Đây là quyết định có chủ đích: dữ liệu chỉ vài chục CV, quét tuần tự đã đủ nhanh. Khi lên khoảng 100 nghìn dòng mới cần `CREATE INDEX … USING hnsw (embedding vector_cosine_ops)`.
- Image Postgres tự build: `docker/postgres/Dockerfile`, `postgres:18.4-alpine` + pgvector `v0.8.1`.

Lợi ích lớn nhất khi để vector trong Postgres là **hybrid search**: lọc `WHERE` bình thường và sắp theo nghĩa trong cùng một câu SQL. [vector-search.service.ts:98-118](../../apps/api/src/common/vector/vector-search.service.ts#L98):

```sql
SELECT "question_id", "question_text", "expected_points", "difficulty"::text
FROM "interview_questions"
WHERE "topic_id" = ${topicId}
  AND "difficulty" = ${difficulty}::difficulty_level
  AND "is_active" = true
  AND "embedding" IS NOT NULL
ORDER BY "embedding" <=> ${literal}::vector      -- gần nghĩa nhất lên đầu
LIMIT ${limit}
```

Mọi giá trị đều là tham số bind (`${…}` của `Prisma.sql`), không cộng chuỗi. Tên bảng không làm tham số được, nên chỉ lấy từ một map hằng (`EMBEDDING_TARGETS`). Cách này chặn SQL injection.

### 3.5 Hai thời điểm: index time và query time

```
INDEX TIME (chạy ngầm, một lần cho mỗi dòng)
  tạo Skill / CV parse xong / tạo câu hỏi
     └► embeddingQueue.enqueue(target, id)          queue "embedding", concurrency 5
          └► EmbeddingProcessor: loadRow → buildEmbeddingText → embed → writeEmbedding
                UPDATE skills SET embedding = '[0.012, -0.034, …]'::vector WHERE skill_id = …

QUERY TIME (mỗi lần chấm CV, ví dụ)
  CvScreeningProcessor
     ├► matchSkillsForScreening   embed kỹ năng của CV, đọc vector kỹ năng của tin, so với τ
     ├► chooseMode / AnchorRetriever   tìm 3 CV đã duyệt gần nhất của cùng tin (SQL <=>)
     ├► getRawJson                 dán <skill_match> và <anchors> vào prompt
     └► llmService.screeningCV     LLM chấm điểm
```

Embedding chạy trong queue nên OpenAI chậm hay lỗi cũng không làm hỏng thao tác "tạo skill" hay "upload CV". Dòng nào chưa có vector thì `embedding-backfill.service.ts` quét `WHERE embedding IS NULL` và đưa lại vào queue.

### 3.6 Skill match và ngưỡng τ

[skill-matcher.ts:2](../../apps/api/src/app/cv-screenings/skill-matcher.ts#L2) và [:102](../../apps/api/src/app/cv-screenings/skill-matcher.ts#L102):

```ts
export const DEFAULT_SKILL_MATCH_THRESHOLD = 0.85;  // τ, đổi bằng env SKILL_MATCH_THRESHOLD (0.8 trước 12/12)
...
if (similarity >= threshold && (best === null || similarity > best.similarity)) {
    best = { text: skill.text, similarity };
}
```

So khớp một kỹ năng của tin đi qua **hai bước** (từ 12/12/2026):

1. **Alias.** Tên kỹ năng và các `synonyms` của nó (cột `skills.synonyms`) được chuẩn hoá: chữ thường, bỏ dấu cách, `.`, `_`, `-`. Kỹ năng CV nào trùng một alias thì khớp ngay, similarity ghi là 1.
2. **Vector.** Không trùng alias thì mới so cosine. Khớp nếu có **ít nhất một** kỹ năng CV đạt similarity ≥ τ (dùng `>=`, nên đúng bằng τ vẫn khớp).

```ts
const aliasKey = (text: string) => text.normalize('NFC').toLowerCase().replace(/[\s._-]+/g, '');
```

Cần biết: τ **không nằm trong SQL**. Bước này đọc vector ra rồi so bằng hàm `cosine()` viết bằng TypeScript.

**Vì sao cần alias: số đo thật (12/12/2026, `text-embedding-3-small`).**

| Cặp | Cùng nghĩa? | Similarity |
|---|---|---|
| PostgreSQL ~ Postgres | có | 0,917 |
| ReactJS ~ React.js | có | 0,912 |
| Java ~ JavaScript | **không** | 0,662 |
| Node ~ Node.js | có | 0,517 |
| "cơ sở dữ liệu" ~ Database | có | 0,499 |
| ReactJS ~ PostgreSQL | không | 0,297 |
| "lập trình hướng đối tượng" ~ OOP | có | 0,280 |

Không có ngưỡng τ nào tách được hai nhóm: Java~JavaScript (khác nghĩa, 0,66) cao hơn Node~Node.js (cùng nghĩa, 0,52). Thử nhét synonyms vào chuỗi đem embed cũng không giải quyết được. Vì vậy cách chọn là: τ = **0,85** cho các biến thể chính tả rất gần, còn tên viết tắt và tiếng Việt thì do `synonyms` bắt. Dữ liệu probe: `docs/tasks/gd3-rag/results/task-2.3-threshold-probe.txt`.

**Ví dụ.** Tin yêu cầu `Node.js` (synonyms `Node`, `NodeJS`) và `PostgreSQL`. CV ghi `Node, Postgres, Java`.

| Kỹ năng của tin | Khớp bằng | Kết quả |
|---|---|---|
| Node.js | alias `Node` (similarity ghi 1) | matched_required |
| PostgreSQL | vector, Postgres 0,917 ≥ 0,85 | matched_required |
| (nếu tin cần JavaScript) | Java chỉ 0,662 < 0,85, không trùng alias | missing_required |

Kết quả `matched` và `missing` lưu trong screening lấy từ bộ so khớp, **không lấy từ LLM**.

**Còn mở:** chưa có màn hình hay API để sửa `synonyms`; hiện chỉ điền bằng SQL seed.

### 3.7 Augmentation: dán dữ kiện vào prompt

Prompt chấm CV gồm các khối có thẻ (`cv-screenings.processor.ts:368, :380`):

```
<cv_data>…</cv_data>
<jd_data>…</jd_data>
<skill_match>{"matched_required":[{"skill":"ReactJS","cv_skill":"React.js","similarity":0.92}],
              "matched_optional":[…], "missing_required":["PostgreSQL"]}</skill_match>
<anchors>[{"cv_summary":"…","skills_score":80,"experience_score":70,"education_score":60}, …]</anchors>
```

System prompt (`common/constants/gemini-api.ts`) dặn LLM: "Do NOT re-match these skills yourself" và "Do NOT copy their scores". Nó cũng dặn coi các khối này là dữ liệu, không phải lệnh. Câu dặn sau để chống *prompt injection*, tức chữ trong CV giả làm lệnh cho LLM.

### 3.8 Anchors: dùng CV đã duyệt làm thước đo

**Ý tưởng.** Với cùng một tin, recruiter đã duyệt hoặc sửa điểm của vài CV. Khi chấm CV mới, lấy **3 CV đã duyệt giống nó nhất** và cho LLM xem điểm mà con người đã chốt. LLM nhờ đó hiểu "70 điểm ở tin này nghĩa là gì", nên điểm ít dao động giữa các lần chấm. Kỹ thuật này gọi là *few-shot*.

Chọn chế độ, [anchor-retriever.ts:27-36](../../apps/api/src/app/cv-screenings/anchor-retriever.ts#L27):

```ts
if (input.forced) return input.forced;
if (!input.embeddingsAvailable) return 'none';
return input.reviewedCount >= input.k ? 'skills_anchors' : 'skills';
```

| Chế độ | Khi nào | Prompt có gì |
|---|---|---|
| `none` | Embedding lỗi hoặc thiếu key | Như trước GĐ3 |
| `skills` | Có vector nhưng chưa đủ 3 CV đã duyệt | thêm `<skill_match>` |
| `skills_anchors` | Có ít nhất k = 3 CV đã duyệt (`DEFAULT_ANCHOR_COUNT`) | thêm cả `<anchors>` |

SQL tìm anchor (`nearestAnchorScreenings`, :128) chỉ tìm trong **cùng `job_id`**, loại chính đơn đang chấm, và chỉ lấy screening đã review. Nhờ vậy không lẫn dữ liệu giữa các công ty và không đưa danh tính ứng viên vào prompt.

Mọi bước RAG đều **xuống cấp an toàn**: embedding hay SQL lỗi thì quay về `none` và vẫn chấm như cũ, không làm hỏng việc chấm.

### 3.9 Ngân hàng câu hỏi

Trước GĐ3, LLM tự nghĩ 10 câu hỏi cho mỗi buổi phỏng vấn thử. Giờ cách làm là:

1. Embed chuỗi "chủ đề + bối cảnh ứng viên", lấy 25 câu gần nhất trong ngân hàng cùng topic và cùng độ khó (`BANK_CANDIDATES = 25`).
2. Gửi danh sách đó cho LLM kèm `newQuestionsNeeded: Math.max(0, 10 - bank.length)`.
3. LLM chọn 10 câu, có thể sửa lời nhẹ, và chỉ viết câu mới khi thiếu.
4. **Code kiểm lại câu trả lời của LLM** bằng `reconcileSelection` ([question-selection.ts:30](../../apps/api/src/app/interviews/session/question-selection.ts#L30)). `bankQuestionId` không có thật hoặc bị trùng thì câu đó bị đổi thành `generated`. Đáp án mẫu và độ khó lấy từ ngân hàng, không lấy từ LLM.

**Ví dụ (minh hoạ).** Tìm được 6 câu nên `newQuestionsNeeded = 4`. LLM trả 10 câu: 6 câu có id đúng, 3 câu không id, 1 câu có id bịa `q-fake`. Kết quả là 6 `bank` và 4 `generated`.

Lưu ý: khi tìm được từ 10 câu trở lên thì `newQuestionsNeeded` là 0.

**Đã seed (13/12/2026):** 225 câu, gồm 5 topic (React.js, Node.js & NestJS, SQL & Database Design, Data Structures & Algorithms, System Design), mỗi topic có 15 câu cho mỗi mức dễ/trung bình/khó. Seed nằm ở `libs/backend/database/prisma/seed_interview_questions.sql`, sinh từ `docs/tasks/gd3-rag/question-bank/*.json`. Cả 225 câu đã có embedding trên DB dev.

### 3.10 Đo độ nhất quán: chứng minh RAG có ích

Nói "RAG giúp điểm ổn định hơn" thì phải có số. Script nằm ở `docs/tasks/gd3-rag/results/consistency/`: chấm cùng một cặp CV–tin 5 lần ở mỗi chế độ, rồi so độ lệch chuẩn (*standard deviation*). Độ lệch càng nhỏ thì càng ổn định.

**Kết quả thật (13/12/2026, `gpt-6.1-sol`, τ = 0,85, k = 3).** Kế hoạch ban đầu là 10 cặp × 3 chế độ × 5 lần = 150 lần gọi. Vì giới hạn credit, đã chạy 4 cặp × 3 chế độ × 5 lần = 60 lần (khoảng 0,77 USD). 4 cặp là các ứng viên giả có điểm quanh ngưỡng 60.

| Chế độ | Độ lệch chuẩn TB của điểm tổng | Lớn nhất |
|---|---|---|
| none | 1,30 | 2,09 |
| skills | 1,27 | 2,08 |
| skills_anchors | 1,47 | 2,66 |

Ví dụ một cặp (p2, ứng viên "khá" cho job Backend):

```
none:            64, 61, 63,2, 61,8, 60,4    → mean 62,1
skills:          61,3, 61, 61,1, 59,7, 62    → mean 61,0   (một lần rơi dưới ngưỡng 60)
skills_anchors:  64,9, 66,6, 67,6, 64, 68,6  → mean 66,3
```

Đọc kết quả:
- Model này vốn chấm ổn định ở cả 3 chế độ (±1–3 điểm).
- **RAG không giảm dao động rõ rệt.** `skills_anchors` còn nhỉnh hơn một chút, nhưng với mẫu nhỏ này, chênh 0,2 điểm có thể chỉ là nhiễu.
- Tác dụng thấy được của RAG là **dời mức điểm** theo thước đo của anchors, không phải làm điểm bớt dao động.
- Script in cảnh báo này và giữ nguyên số. File: `docs/tasks/gd3-rag/results/consistency/summary.md` và `runs.json`.

Hạn chế: chỉ 4 cặp, CV giả, và điểm của anchors do người viết seed đặt tay chứ không phải recruiter thật duyệt.

### 3.11 Đổi nhà cung cấp LLM

[llm.module.ts:10-14](../../apps/api/src/common/external-apis/llm/llm.module.ts#L10):

```ts
export function createLlmClient(configService: ConfigService): LlmClient {
    return configService.get('AI_PROVIDER') === 'openai'
        ? new OpenAiClient(configService)
        : new GeminiClient(configService);
}
```

Code gọi LLM chỉ biết `LlmService` (8 thao tác: `parseCV`, `screeningCV`, `explainSuggestion`…). Mỗi thao tác chọn tier `pro` hoặc `flash`, có timeout 120 giây, và ghi một dòng `AiUsageLog` dù thành công hay lỗi. Đổi Gemini sang OpenAI chỉ cần đổi env, không sửa code gọi.

### 3.12 Phần GĐ3 còn cần AI thật

Đã làm ngày 12–13/12/2026: chọn τ bằng probe thật và thêm so khớp alias (§3.6), seed 225 câu hỏi (§3.9), đo độ nhất quán 60 lần (§3.10). Còn lại:

- Màn hình sửa `synonyms` cho kỹ năng.
- Đo độ nhất quán trên mẫu lớn hơn, với anchors do recruiter thật duyệt.
- Unit test đều mock `EmbeddingService` và `LlmService`. Riêng SQL đã được chứng minh trên Postgres thật bằng các script probe, nhưng probe dùng vector tự tạo, không dùng vector của OpenAI.

<details><summary>Tự kiểm tra GĐ3</summary>

1. Vì sao cần cả `<skill_match>` lẫn `<anchors>`? → `<skill_match>` cố định *dữ kiện* (khớp kỹ năng nào). `<anchors>` cố định *thang điểm* (70 nghĩa là gì ở tin này).
2. Vector của một skill được tạo lúc nào? → Ngay sau khi tạo skill, qua queue `embedding`. Không tạo trong request HTTP.
3. Nếu OpenAI sập lúc chấm CV thì sao? → `ragMode = none`, chấm như trước GĐ3.
</details>

---

## 4. GĐ4: Phỏng vấn trực tuyến, AI co-pilot, thống kê

### 4.1 Cửa sổ giờ vào phòng

[interview-room.rules.ts:9-38](../../apps/api/src/app/interviews/room/interview-room.rules.ts#L32):

```ts
export const ROOM_OPENS_BEFORE_MINUTES = 15;
export const ROOM_CLOSES_AFTER_MINUTES = 30;
export function joinWindow(startAt: Date, durationMinutes: number): JoinWindow {
  const start = startAt.getTime();
  return {
    opensAt:  new Date(start - ROOM_OPENS_BEFORE_MINUTES * MINUTE),
    closesAt: new Date(start + (durationMinutes + ROOM_CLOSES_AFTER_MINUTES) * MINUTE),
  };
}
```

**Ví dụ (số trong test).** Phỏng vấn 09:00–10:00, giờ Việt Nam.

| Giờ vào | Kết quả |
|---|---|
| 08:44:59 | 400 "Phòng phỏng vấn mở lúc 08:45 ngày 20/11/2026" |
| 08:45:00 hoặc 10:30:00 | Vào được (hai đầu đều tính) |
| 10:30:01 | 400 "Buổi phỏng vấn đã kết thúc" |

Web có một bản sao của luật này (`web/lib/interview-room-window.ts`) nhưng **chỉ để hiển thị**. Đồng hồ của API mới quyết định.

### 4.2 Token LiveKit

API ký JWT tại chỗ bằng `livekit-server-sdk` và không gọi sang server LiveKit. Token chỉ vào được một phòng (`interview-<id>`), và **hết hạn đúng lúc phòng đóng** ([livekit.service.ts:33-52](../../apps/api/src/common/external-apis/livekit/livekit.service.ts#L33)):

```ts
const ttlSeconds = Math.max(1, Math.floor((request.expiresAt.getTime() - request.now.getTime()) / 1000));
const token = new AccessToken(apiKey, apiSecret, { identity, name, metadata, ttl: ttlSeconds });
token.addGrant({ roomJoin: true, room: request.room, canPublish: true, canSubscribe: true, canPublishData: true });
```

Vào lúc 09:10 thì token sống tới 10:30. Vào lúc 09:30 thì token ngắn hơn, nhưng mốc 10:30 không đổi. Thiếu biến `LIVEKIT_*` thì trả 503 "Phòng phỏng vấn trực tuyến chưa được cấu hình", và API vẫn chạy bình thường.

### 4.3 Thứ tự kiểm quyền: đừng để lộ thông tin

`InterviewRoomService.join` (:115) kiểm theo thứ tự cố định:

```
tìm lịch (404) → có phải người tham gia? (403) → trong cửa sổ giờ? (400) → LiveKit đã cấu hình? (503) → phòng chờ
```

Kiểm "người tham gia" **trước** "giờ". Nhờ vậy người ngoài vào lúc 08:00 chỉ nhận "Bạn không tham gia buổi phỏng vấn này", không biết được phòng mở lúc mấy giờ.

### 4.4 Phòng chờ và Socket.IO

```
Ứng viên POST /join ──► chưa được cho vào ──► ghi candidateWaitingAt (lần đầu)
                                          ├─► emit "interview-room:waiting" tới user_<interviewer>, user_<người đặt lịch>
                                          └─► trả {status:'waiting'} (KHÔNG có token)
Người phỏng vấn thấy banner "… đang chờ từ 08:50" ─► bấm "Cho vào" ─► POST /admit
   ─► ghi candidateAdmittedAt ─► emit "interview-room:admitted"
Trang của ứng viên nghe event (hoặc cứ 20 giây hỏi lại) ─► gọi /join lần nữa ─► nhận token ─► LiveKit
```

Các chỗ đáng học:
- `updateMany({ where: { interviewId, candidateAdmittedAt: null }, … })` là phép ghi có điều kiện: chỉ lần ghi đầu tiên thắng. Bấm "Cho vào" hai lần vẫn giữ nguyên giờ của lần đầu.
- Socket có thể rớt, nên client hỏi lại mỗi 20 giây (`RECHECK_MS`). Socket cho tốc độ, polling đảm bảo không lỡ.
- Mỗi user có một room Socket.IO `user_<userId>` (`socket-io.service.ts:94`). Client lọc event theo `interviewId`, nên event của buổi phỏng vấn khác bị bỏ qua.
- Đổi giờ hoặc hình thức phỏng vấn thì hai mốc thời gian được xoá, và ứng viên phải chờ lại từ đầu.

### 4.5 Job hẹn giờ: nhắc lịch và báo phòng đã mở

`planReminders` ([interview-reminders.rules.ts:42](../../apps/api/src/app/interviews/reminders/interview-reminders.rules.ts#L42)) tạo các *delayed job* trong queue `interview-reminders`:

- `reminder` chạy lúc giờ bắt đầu − 24 giờ.
- `room-open` (chỉ với phỏng vấn online) chạy lúc giờ bắt đầu − 15 phút.

**Mẹo xử lý khi đổi lịch: không xoá job cũ.** Mỗi job mang theo `startAt` lúc được lên kế hoạch, và `jobId = kind-interviewId-startMs`. Khi job chạy, nó so `startAt` với lịch hiện tại. Lệch nhau thì đó là job cũ, bỏ qua.

**Ví dụ (minh hoạ).** Lịch 20/11 09:00, tạo ngày 15/11. `reminder` hẹn 19/11 09:00, `room-open` hẹn 20/11 08:45. Ngày 18/11 lịch dời sang 21/11: các job cũ vẫn chạy nhưng thấy giờ đã đổi nên bỏ qua; hai job mới có id mới.

### 4.6 AI co-pilot: luật quyết định, LLM chỉ giải thích

Gợi ý bước tiếp theo trên thẻ Kanban do **bảng luật thuần** `suggestNextStep` quyết định (`copilot-rules.ts`), không do LLM. Mỗi gợi ý có một `key`, [copilot-rules.ts:94](../../apps/api/src/app/copilot/copilot-rules.ts#L94):

```ts
key: `${ruleId}:${facts.status}:${facts.currentStageSince.toISOString()}`,
```

**Ví dụ (số trong test).** Đơn ở `screening` từ 18/11 03:00Z, điểm AI 82, ngưỡng 60. Gợi ý là "Mời phỏng vấn", lý do "Điểm sàng lọc 82 (AI), ngưỡng 60.", hành động `move_status → interview`. `key = invite_interview:screening:2026-11-18T03:00:00.000Z`. Điểm đúng 60 vẫn qua. Điểm 59,9 thì gợi ý "Mở hồ sơ", và **không bao giờ có nút từ chối một chạm**.

**Chống áp dụng gợi ý đã cũ (409).** Tab 1 đã chuyển đơn sang `interview`. Tab 2 vẫn còn gợi ý cũ và bấm "Áp dụng". Server tính lại gợi ý, thấy `key` khác ([copilot.service.ts:179](../../apps/api/src/app/copilot/copilot.service.ts#L179)), nên trả 409 "Gợi ý đã thay đổi. Tải lại trang để xem gợi ý mới." và không thay đổi gì. Đây là *optimistic concurrency*: không khoá dữ liệu trước, mà kiểm lại ở lúc ghi.

- **Áp dụng** đi qua FSM sẵn có (`updateStatus`) và ghi một dòng `CopilotDecision(accepted)`.
- **Bỏ qua** ghi `dismissed`. Gợi ý bị ẩn cho tới khi `key` đổi.
- **AI giải thích** gọi LLM viết 2–4 câu về các dữ kiện mà luật đã chốt. Không lưu kết quả. LLM lỗi thì trả 503.

### 4.7 Thống kê: phễu tuyển dụng

"Đã tới giai đoạn S" nghĩa là lịch sử có `toStatus = S` hoặc trạng thái hiện tại là S ([recruitment-metrics.ts:28](../../apps/api/src/app/analytics/recruitment-metrics.ts#L28)). Cách đếm này xử lý đúng các ca bị lùi lại hoặc nhảy cóc.

**Ví dụ (minh hoạ).** 10 đơn trong kỳ: 10 đã ở `applied`, 7 tới `screening`, 4 tới `interview` (một đơn sau đó bị lùi về screening nhưng vẫn được tính). Tỉ lệ chuyển: screening 7/10 = 0,7; interview 4/7 ≈ 0,5714. Kỳ không có dữ liệu thì tỉ lệ là `null`, không chia cho 0.

### 4.8 Chi phí AI

Mỗi lần gọi LLM ghi số token kèm `organizationId`. Admin nhập giá cho mỗi 1 triệu token, [ai-cost.ts:36-45](../../apps/api/src/app/ai-usage-logs/ai-cost.ts#L36):

```ts
if (!price) return null;     // chưa có giá thì null, không bao giờ là 0
return round6((promptTokens * price.inputUsdPerMillion + completionTokens * price.outputUsdPerMillion) / 1_000_000);
```

**Ví dụ (số trong test).** 1.234 token vào × 2,5 USD/M + 567 token ra × 10 USD/M = 0,003085 + 0,00567 = **0,008755 USD**. Một model chưa có giá làm tổng của nhóm đó thành `null` và được liệt kê vào `modelsWithoutPrice`. Lý do: trả 0 sẽ làm người đọc tưởng chi phí bằng không.

<details><summary>Tự kiểm tra GĐ4</summary>

1. Vì sao token LiveKit hết hạn đúng lúc phòng đóng mà không đặt cố định 1 giờ? → Để không ai giữ token mà vào lại phòng sau giờ đóng.
2. Vì sao co-pilot dùng luật thay vì hỏi LLM "bước tiếp theo là gì"? → Luật cho kết quả giống nhau mỗi lần, test được, và không tốn tiền. LLM chỉ được dùng để diễn đạt lại.
3. Hai recruiter cùng bấm "Áp dụng" một gợi ý thì sao? → Người sau nhận 409 vì `key` đã đổi.
</details>

---

## 5. Chỗ tài liệu và code lệch nhau, điều chưa kiểm

| Chỗ | Tài liệu nói | Code |
|---|---|---|
| README, bảng queue | "7 specialized business queues" | Thiếu `notification-email` (GĐ2) và `embedding` (GĐ3) |
| README, dòng `cv-screening` | "updates application status" | Screening không bao giờ đổi trạng thái đơn (ADR 0002, có test giữ) |
| Spec GĐ4 R12, R14 | Câu lỗi 409 và 503 | Code dùng câu khác. Nhánh hiện tại đang sửa spec cho khớp |
| Spec GĐ4 R20 | Backfill chi phí cho `cv_scoring` | Migration backfill cả `embedding` |
| `migration-roadmap.md` | GĐ3, GĐ4 "chờ merge" | Đã merge vào `dev` (02/12) |

Chưa kiểm trong tài liệu này: không chạy test hay E2E nào; các con số "N/N pass" trong `docs/deliveries/*` đều lấy từ tài liệu. Mọi thứ cần AI thật (mục 3.12 và "AI giải thích") chưa được kiểm.

## 6. Đọc tiếp ở đâu

- Spec và quyết định của từng giai đoạn: `docs/tasks/gd3-rag/{spec,decision}.md`, `docs/tasks/gd4/{spec,decision}.md`, `docs/tasks/gd1-multi-tenant-tracking.md`.
- Kết quả bàn giao: `docs/deliveries/gd2-*.md`, `gd3-rag.md`, `gd4.md`.
- Cách học hiệu quả: mở file test `*.spec.ts` cạnh file code. Tên test là câu mô tả hành vi, và mỗi test là một ví dụ có giá trị cụ thể.
