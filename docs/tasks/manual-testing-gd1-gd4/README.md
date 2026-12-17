# Kiểm tay GĐ1 → GĐ4 trên `dev`

**Cập nhật:** 02/12/2026, `dev` = `ca620eb` (sau PR #85 và chuỗi GĐ4 #80–#83). Tài liệu này gom một lần chuẩn bị chung
cho cả bốn giai đoạn. Kịch bản chi tiết của GĐ2 và GĐ4 đã có sẵn, ở đây chỉ trỏ sang; GĐ1 và GĐ3 viết mới bên dưới.

Mọi dữ liệu nằm trong test stack cô lập (`docker-compose.test.yml`, DB `ats_test`), không đụng DB dev hay prod.
AI dùng key giả: mọi bước cần Gemini/OpenAI thật sẽ lỗi hoặc dùng dữ liệu chấm seed sẵn. Những bước đó đánh dấu **[AI thật]**.

## 1. Chuẩn bị (một lần)

Từ thư mục gốc repo, trên `dev`, Docker Desktop đang chạy:

```bash
npm ci
docker compose -f docker-compose.test.yml up -d --build --wait
node apps/web/e2e/support/prepare-local.mjs
node docs/tasks/manual-testing-gd1-gd4/seed.mjs all
```

`seed.mjs` dùng lại hàm tạo fixture của E2E, **không dọn**, in tài khoản/tên tin theo từng giai đoạn và lưu vào
`docs/tasks/manual-testing-gd1-gd4/accounts.local.md` và `.json` (dữ liệu test, không commit). Mật khẩu của mỗi nhóm ở trường
`password`. Admin hệ thống của test stack: `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `docker-compose.test.yml`.

Chạy web ở terminal khác (không dùng `.env` gốc: nó trỏ `NEXT_PUBLIC_*` về production):

```bash
NODE_ENV=development NEXT_PUBLIC_API_BASE_URL=http://localhost:55000/api API_INTERNAL_URL=http://localhost:55000/api NEXT_PUBLIC_SOCKET_URL=http://localhost:55000 node node_modules/next/dist/bin/next dev apps/web --hostname localhost --port 3001
```

| Địa chỉ | Dùng cho |
|---|---|
| `http://localhost:3001/sign-in` | ứng viên |
| `http://localhost:3001/sign-in/admin` | admin, org_admin, recruiter (chọn vai trò) |
| `http://localhost:58025` | Mailpit: mọi email test |
| `http://localhost:55000/api/docs` | Swagger của API |
| `postgresql://…@localhost:55432/ats_test` | DB test (chuỗi kết nối ở `prepare-local.mjs`) |

Đăng nhập giới hạn 5 lần/60 giây cho mỗi email trên một IP, và 30 lần/60 giây cho cả IP (`auth-throttlers.ts`). Khi xong: `docker compose -f docker-compose.test.yml stop`, rồi
`git checkout -- apps/web/next-env.d.ts docs/tasks/test-defect-fixes/results/local-fixture.json docs/tasks/gd1-week3/results/e2e-fixture.json`.

## 2. Kịch bản kiểm

Checklist đầy đủ GĐ1 → GĐ4, mỗi mục ghi nhóm seed và điều phải thấy: [CHECKLIST.md](CHECKLIST.md). Kịch bản chi tiết
hơn của GĐ2 và GĐ4 (dùng làm tham khảo):
[`gd2-parallel-execution/manual-testing/README.md`](../gd2-parallel-execution/manual-testing/README.md),
[`gd4/manual-checklist.md`](../gd4/manual-checklist.md). Kết quả lần kiểm 02/12/2026:
[results-2026-12-02.md](results-2026-12-02.md).

`seed.mjs` ghi tài khoản, mật khẩu và mã tin vào `accounts.local.md` (bảng dễ đọc) và `accounts.local.json`; cả hai
chỉ để dùng trên máy, không commit.

## 3. Windows giữ mất cổng

Windows có thể giữ trước cả dải cổng (kiểm bằng `netsh interface ipv4 show excludedportrange protocol=tcp`). Ngày
03/12/2026 dải 57759–58358 bị giữ, trùng cổng LiveKit (57880–57882) và Mailpit (58025): `docker compose up` báo
`ports are not available`. Đổi cổng phía máy bằng một file override **ngoài repo**:

```yaml
services:
  mailpit:
    ports: !override
      - "127.0.0.1:51025:1025"
      - "127.0.0.1:59025:8025"
  api:
    environment:
      LIVEKIT_PUBLIC_URL: ws://localhost:59880
  livekit:
    environment:
      LIVEKIT_CONFIG: |
        port: 7880
        rtc:
          tcp_port: 59881
          udp_port: 59882
          node_ip: 127.0.0.1
          use_external_ip: false
        keys:
          ats-test: ats-local-livekit-secret-not-for-production
    ports: !override
      - "127.0.0.1:59880:7880"
      - "127.0.0.1:59881:59881"
      - "127.0.0.1:59882:59882/udp"
```

rồi chạy `docker compose -f docker-compose.test.yml -f <file-override> up -d --build --wait`. Cổng media của LiveKit
phải trùng số trong và ngoài container, nên đổi cả `LIVEKIT_CONFIG`. Mailpit khi đó ở `http://localhost:59025`.
E2E đọc Mailpit qua `WEB_E2E_MAILPIT_URL`.

Nếu mọi cổng ra máy cùng treo (curl tới 55000 không trả lời) trong khi container vẫn healthy: `docker desktop restart`
rồi `up` lại; dữ liệu trong volume giữ nguyên.

## 4. Dữ liệu demo và video thuyết trình

Video thuyết trình dùng **dữ liệu demo theo nghiệp vụ thật** ([`demo/data.mjs`](demo/data.mjs)), không dùng fixture E2E:
hai công ty hư cấu — *Công ty Cổ phần Phần mềm Lam Sơn* (3 khối, 4 nhà tuyển dụng, tin Senior Backend Engineer,
Frontend Engineer, Data Engineer, Machine Learning Engineer, QA Automation Engineer, một tin nháp DevOps Engineer, 23 ứng
viên ở mọi vòng) và *Công ty TNHH Dữ liệu Hải Đăng* (chưa có nhân sự; video GĐ1 tạo quản trị viên và nhà tuyển dụng).
Email dùng đuôi `.demo` (không phải tên miền thật). Mọi tài khoản demo có mật khẩu `Demo@2026`; admin hệ thống như mục 1.

Seed chỉ chạy trên DB **mới** (từ chối nếu đã có dữ liệu demo), nên dùng một project Docker riêng để khỏi đụng DB test:

```bash
docker compose -f docker-compose.test.yml stop                       # dừng stack test, giữ dữ liệu
docker compose -p ats-demo -f docker-compose.test.yml [-f <override cổng>] up -d --wait
node docs/tasks/manual-testing-gd1-gd4/demo/seed-demo.mjs
node docs/tasks/manual-testing-gd1-gd4/record/record.mjs all          # hoặc: gd1 gd2 gd3 gd4
```

Các video làm thay đổi dữ liệu (tạo tài khoản, chuyển vòng, từ chối…), nên muốn quay lại thì dựng lại DB:
`docker compose -p ats-demo -f docker-compose.test.yml down -v` (chỉ xoá volume của project `ats-demo`) rồi `up` và seed.

Video ra ở `record/videos/` (không commit): `gd1`, `gd2`, `gd3`, `gd4-phong-phong-van` (hai góc nhìn ghép đôi) và
`gd4-copilot-dashboard`. Nhịp chậm cho người xem (mỗi thao tác 0,35 giây, gõ từng ký tự, phụ đề dừng ~3,5 giây). Mỗi lần
đăng nhập là một đoạn quay riêng; khoảng chờ giới hạn đăng nhập (5 lần/phút mỗi email trên một IP) rơi vào giữa các đoạn nên không
xuất hiện trong video. Mailpit mặc định `http://localhost:59025` (`RECORD_MAILPIT_URL`). Phòng họp dùng camera/micro
giả của Chromium. Video **không** thay được: mở CSV bằng Excel, gọi video thật giữa hai mạng, AI thật.

## 5. Kiểm lại bằng lệnh

```bash
npx jest --config apps/api/jest.config.ts --runInBand --silent
npm run test:web -- --no-file-parallelism
```

Kết quả 02/12/2026 trên `ca620eb`: API 112 suite / 1.265 test xanh, web 210 file / 1.316 test xanh.

Hai bẫy khi chạy từ worktree `.claude/worktrees/…`:
- `npx prisma generate` cần `DATABASE_URL` có giá trị (giá trị giả cũng được), không thì báo `PrismaConfigEnvError`.
- Jest của API báo `testMatch … 0 matches`: glob của `testMatch` bỏ qua thư mục bắt đầu bằng dấu chấm (`.claude`). Chạy
  từ checkout chính, hoặc dùng config tạm thay `testMatch` bằng `testRegex: "api.src.(app|common).*[.]spec[.]ts$"`.

E2E toàn bộ (cần test stack + biến `WEB_E2E_*`): [`test-defect-fixes/README.md`](../test-defect-fixes/README.md).
