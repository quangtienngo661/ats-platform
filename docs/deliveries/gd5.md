# GĐ5 — Kiểm thử, tối ưu, báo cáo — as-built (15/12/2026)

Phạm vi chủ dự án chốt ngày 14/12: kiểm thử, tối ưu theo số đo, viết báo cáo. Không deploy lên máy chủ, không làm Judge0.

## Kiểm thử

- E2E: 14 file, 56 test trên stack test. 52 đạt, 1 lỗi, 3 không chạy vì phụ thuộc test lỗi. Lỗi là hết 5 giây chờ `/health` lúc dựng
  dữ liệu. Chạy lại file đó ba lần: 12/12 đạt. Chưa xác định chắc chắn nguyên nhân chậm.
- Sau khi sửa code, chạy lại ba file E2E liên quan (`gd2-candidate-schedules`, `gd4-dashboard`, `gd1-org-admin`): 17/17 đạt. Chưa chạy
  lại đủ 14 file.
- Unit test: API 1.283/1.283, web 1.345/1.345. Lint 0 lỗi. Build đạt; trên máy này phải đặt `NODE_ENV=production` khi build web.
- Test nhập liệu của web quá giới hạn 5 giây khi chạy cả bộ trên máy này; `vitest.config.mts` đặt giới hạn chung 15 giây.
- `docker-compose.test.yml` nhận `TEST_REDIS_PORT` khi cổng 56379 bận.
- `.dockerignore` bỏ qua `node_modules` và `.next` ở thư mục lồng (git worktree trong `.claude`).

## Tối ưu

Chi tiết và cách chạy lại: [`docs/tasks/gd5/load/README.md`](../tasks/gd5/load/README.md).

- API thống kê 30 ngày: p50 từ 250 còn 56 ms (1 kết nối), 6.716 còn 2.112 ms (50 kết nối).
- Danh sách ứng viên để đặt lịch: từ 27.982 còn 5.007 KB; p50 từ 893 còn 173 ms (1 kết nối). API nhận thêm `?status=`.

## Báo cáo

- File nộp (Word và PDF) theo mẫu báo cáo Đồ án 1, nằm ở `docs/tasks/gd5/report/` trên máy của chủ dự án. Không commit vì repo public và file có
  thông tin cá nhân.
- Dựng lại từ nội dung trong `content_*.py`: `python build_report.py <báo cáo ĐA1.docx> <file ra.docx>`, rồi
  `powershell -File finish_report.ps1 <file ra.docx>` để Word cập nhật mục lục và xuất PDF. Dựng lại sẽ ghi đè phần sửa tay trong Word.
- Sơ đồ: `node docs/tasks/gd5/report/diagrams.mjs`. Ảnh màn hình: `capture.mjs`, dữ liệu giả.

## Còn lại

- Đề cương có mục deploy; chưa làm. Báo cáo ghi rõ ở phần Hạn chế.
- Màn hình phỏng vấn thử ghi “2 dễ · 5 trung bình · 3 khó”, nhưng khi ngân hàng đủ câu thì cả 10 câu cùng độ khó đã chọn. Cần chọn: sửa
  chữ trên màn hình, hoặc lấy câu hỏi theo tỉ lệ.
- Phòng LiveKit chưa thử giữa hai mạng khác nhau.
