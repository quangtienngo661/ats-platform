# Decisions — Thông tin công ty (17/12/2026)

Đi kèm design doc [`../specs/2026-12-17-company-profile-design.md`](../specs/2026-12-17-company-profile-design.md).

**Nhãn:** ✅ = phương án được chọn. **Ai chốt:** "Chủ dự án" = trả lời trong chat; "Chờ duyệt cùng plan" = trợ lý đề xuất, có hiệu lực
khi chủ dự án duyệt plan.

## Tóm tắt

| # | Quyết định | Chọn | Ai chốt |
|---|---|---|---|
| D1 | Làm trang thông tin công ty hay bỏ | Làm | Chủ dự án |
| D2 | Giao diện | Theo mockup trong chat | Chủ dự án |
| D3 | Dữ liệu có hiện cho ứng viên không | Có, trên trang chi tiết tin | Chủ dự án |
| D4 | Logo | Chưa làm | Chủ dự án |

## D1 — Làm hay bỏ

Đề cương có mục này, trang hiện tại là giao diện giả. Không làm thì không hỏng chức năng nào.

| Phương án | Trade-off |
|---|---|
| ✅ Làm thật | Đủ mục của đề cương; tốn công ở API, web và một migration |
| Gỡ trang giả, ghi vào phần hạn chế của báo cáo | Nhanh; vẫn thiếu một mục của đề cương |

## D2, D3 — Giao diện và nơi hiển thị

Mockup gồm hai phần: trang nhập cho quản trị viên doanh nghiệp và khối công ty trên trang tin tuyển dụng. Chủ dự án trả lời "lên plan làm đi"
cho câu hỏi duyệt cả hai phần.

| Phương án | Trade-off |
|---|---|
| ✅ Trang nhập kèm khối công ty trên trang tin | Dữ liệu nhập vào có người xem; phải thêm dữ liệu vào API công khai |
| Chỉ trang nhập | Ít việc hơn; dữ liệu lưu xong không hiện ở đâu |

Nút "Luyện phỏng vấn cho tin này" trong mockup thuộc việc khác, làm sau nếu còn thời gian.

## D4 — Logo

✅ Tạm bỏ nút tải logo, vì phải làm thêm phần lưu ảnh. Trợ lý đề xuất khi mô tả phạm vi; chủ dự án duyệt mockup không có logo.

## Đề xuất kỹ thuật — chờ duyệt cùng plan

| Đề xuất | Bỏ gì | Vì sao |
|---|---|---|
| Thêm cột vào `organizations` | Bảng `organization_profiles` riêng | Quan hệ 1–1, bảy cột, luôn đọc cùng nhau |
| `PATCH /organizations/me`, tổ chức lấy từ caller | `PATCH /organizations/:id` cho `org_admin` | Không nhận ID từ client thì không có ID để đoán |
| Ẩn mã số thuế, điện thoại, email với ứng viên | Trả hết ra API công khai | Trang không cần đăng nhập, dễ bị thu thập hàng loạt |
| Bỏ quyền của `admin` ở trang này | Giữ cho `admin` | `admin` không thuộc tổ chức nào nên không có gì để sửa |
| Giao diện cũ dùng chung trang mới | Giữ bản giả trong `src/legacy` | Mở quyền cho `org_admin` mà giữ bản giả thì họ vẫn gặp nút lưu không lưu |
| Danh sách lĩnh vực cố định trong `@ats-platform/types` | Dùng lại `job_categories` | `job_categories` là ngành nghề của tin, không phải lĩnh vực của công ty |
| Từng DTO chọn dùng câu báo lỗi riêng (`context: { userMessage: true }`) | Dùng `message` của decorator cho mọi DTO | Nhiều DTO đang có câu tiếng Anh hoặc không có câu nào |
| `noValidate`, thông báo lấy từ một nguồn | Để trình duyệt tự kiểm | Bong bóng của trình duyệt hiện theo ngôn ngữ trình duyệt, không theo bảng thông báo |
