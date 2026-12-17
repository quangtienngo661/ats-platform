# Thông tin công ty — plan tóm tắt (17/12/2026)

Spec: [`../superpowers/specs/2026-12-17-company-profile-design.md`](../superpowers/specs/2026-12-17-company-profile-design.md) ·
Plan: [`../superpowers/plans/2026-12-17-company-profile.md`](../superpowers/plans/2026-12-17-company-profile.md)

1. Cho API trả câu báo lỗi tiếng Việt viết riêng cho từng ô, thay vì "taxCode không hợp lệ".
2. Thêm bảy cột thông tin công ty vào database và API để quản trị viên doanh nghiệp đọc, sửa công ty của mình.
3. Trả phần thông tin công khai của công ty kèm chi tiết tin tuyển dụng.
4. Thay trang giả bằng form lưu thật, bỏ số liệu viết cứng và bản giả ở giao diện cũ.
5. Mở trang cho quản trị viên doanh nghiệp, thêm mục vào thanh bên, bỏ quyền của quản trị viên hệ thống.
6. Hiện tên và khối giới thiệu công ty trên trang chi tiết tin tuyển dụng.
7. Thêm test chạy trên trình duyệt thật, chạy lại toàn bộ kiểm tra, cập nhật tài liệu và nguồn báo cáo.

# Thông tin công ty — as-built (17/12/2026)

Nhánh `feat/company-profile`.

## Đã thay đổi

- **API, câu báo lỗi:** decorator khai báo `context: USER_MESSAGE` thì API trả đúng `message` của nó, mỗi trường một câu. DTO khác giữ
  câu chung như cũ. Phần này chuyển từ `main.ts` sang `common/validation/validation-messages.ts`.
- **Database:** migration `20261217090000_add_organization_profile` thêm bảy cột nullable vào `organizations`.
- **API, tổ chức:** `PATCH /organizations/me` chỉ cho `org_admin`, tổ chức lấy từ caller. `GET /organizations/me` và
  `GET /organizations/:id` trả thêm bảy trường. `GET /organizations` giữ nguyên.
- **API, tin tuyển dụng:** `GET /job-postings/:id` có thêm `organization` gồm tên, lĩnh vực, giới thiệu, địa chỉ, website. Mã số thuế,
  điện thoại và email không có trong response này.
- **Web, trang công ty:** `/company-profile` là form lưu thật, chỉ `org_admin` mở được, có mục "Thông tin công ty" ở thanh bên. Giao
  diện cũ dùng chung form này; bản giả trong `src/legacy` đã xóa.
- **Web, trang tin tuyển dụng:** hiện "Công ty · Phòng ban" dưới tiêu đề và khối công ty ở cột phải.
- **Phỏng vấn thử:** bỏ dòng tỉ lệ dễ, trung bình, khó ở màn hình chọn độ khó, vì cả 10 câu cùng độ khó đã chọn.
- **Nguồn báo cáo:** thêm bảy cột vào bảng `organizations`, bỏ hai hạn chế đã hết đúng.

## Kiểm tra đã chạy

| Lệnh | Kết quả |
|---|---|
| `npx nx test api --runInBand --silent` | 1.357 test, 117 suite, đều pass |
| `npm run test:web` | 1.387 test, 216 file, đều pass |
| `npx nx lint api` | 0 lỗi, 397 cảnh báo |
| `npm run lint:web`, `npm run typecheck:web` | 0 lỗi |
| `NODE_ENV=production npx nx run-many --target=build` | 4 project build được |
| `npm run test:e2e:web -- gd1-org-admin` | 9/9 pass trên `docker-compose.test.yml` |

Đã xem trang công ty và trang tin tuyển dụng ở 1440 px và 375 px, thêm trang công ty với cookie `talentai-ui=legacy`: không cuộn ngang, từ
dài 180 ký tự tự xuống dòng, công ty chỉ có tên thì không hiện dòng trống.

## Lệch so với plan

- Container `livekit` không khởi động được: Windows đang giữ dải UDP 57818–57917, trùng cổng 57882. E2E chạy với bốn service còn lại
  (`postgres`, `redis`, `mailpit`, `api`); `gd1-org-admin` không dùng phòng video.
- `prisma generate` cần biến `DATABASE_URL` để đọc config, nên chạy với một địa chỉ giả; lệnh này không kết nối database.
- Test "giao diện cũ" trong `page.test.tsx` kiểm thêm giá trị đã lưu của ô Website, vì bản trong plan vẫn pass với trang giả.
- Bỏ icon cạnh nhãn ở khối "Liên hệ", để các nhãn trong hai khối giống nhau. Spec không nhắc tới icon này.

## Sửa sau review độc lập

- Mất mạng hoặc hết phiên đăng nhập đúng lúc lưu làm trang lỗi thay chỗ form, mất chữ vừa gõ. Giờ form giữ nguyên chữ và hiện "Không lưu
  được thông tin công ty. Thử lại."
- Để lại: ký tự NUL trong request tự soạn làm API trả 500 (API tạo tổ chức có từ trước cũng vậy); tên chỉ gồm ký tự vô hình vẫn lưu được;
  `name` sai kiểu nhận câu "Tên công ty tối đa 200 ký tự".

## Chưa kiểm, còn lại

- Chưa chạy các file E2E khác ngoài `gd1-org-admin`, nhất là các file cần phòng video.
- Chưa áp migration vào database dev. Container `ats-api` đang chạy vẫn là code cũ.
- Chưa thử trên Safari, Firefox và điện thoại thật.
- Phải dựng lại báo cáo Word và PDF từ nguồn. Dựng lại sẽ ghi đè mọi chỗ sửa tay trong Word.
