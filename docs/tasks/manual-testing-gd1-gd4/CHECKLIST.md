# Checklist kiểm tay GĐ1 → GĐ4

**Dùng cho:** nhánh `fix/manual-test-findings` (đã gồm 6 lỗi sửa ngày 02/12/2026) chạy trên test stack cô lập.
Cách bật stack và seed: [README.md](README.md) mục 1. Tài khoản, mật khẩu và mã tin của lần seed gần nhất:
`accounts.local.md` cùng thư mục (chỉ có trên máy, không commit). Mỗi mục ghi **nhóm seed** trong ngoặc vuông,
ví dụ [gd3] là các tài khoản ở mục `## gd3` của file đó.

| Địa chỉ | Dùng cho |
|---|---|
| `http://localhost:3001/sign-in` | ứng viên |
| `http://localhost:3001/sign-in/admin` | admin, org_admin (nút **Org**), recruiter (nút **Recruiter**) |
| Mailpit `http://localhost:58025` (hoặc `59025` nếu dùng file override ở README) | email test |

Một trình duyệt chỉ giữ một phiên: muốn đổi vai thì đăng xuất (menu tài khoản) hoặc dùng thêm cửa sổ ẩn danh.
Đăng nhập giới hạn 5 lần/phút cho mỗi email trên một IP, và 30 lần/phút cho cả IP. AI dùng key giả: mục **[AI thật]** sẽ báo lỗi hoặc dùng điểm seed sẵn.

Đánh dấu `[x]` khi đạt; ghi chú cạnh mục nào khác kỳ vọng.

## GĐ1 — multi-tenant, portal org_admin [gd1]

Org_admin A và recruiter A **chưa có**: bạn tạo ở 1.2 và 1.6 bằng email `adminA` / `recruiterA` của nhóm gd1.

- [ ] 1.1 Chưa đăng nhập, mở `/recruiter-management` và `/my-profile` → về trang đăng nhập.
- [ ] 1.2 Admin → **Quản lý người dùng** → **Thêm người dùng**: vai trò Quản trị tổ chức, chọn **tổ chức A** (ô Tổ chức bắt buộc) → **Tạo tài khoản**. Tải lại: dòng mới có "Quản trị tổ chức" và "Tổ chức: GĐ1 tổ chức A …".
- [ ] 1.3 Admin → **Phòng ban** và **Cấu hình AI**: thấy cả A và B, mỗi mục có nhãn "Tổ chức: …".
- [ ] 1.4 Đăng nhập email org_admin A nhưng chọn **Admin** → "Tài khoản của bạn không có quyền truy cập portal này".
- [ ] 1.5 Đăng nhập lại, chọn **Org** → vào **Phòng ban**, chỉ thấy phòng A; menu không có Quản lý người dùng; tải lại vẫn vậy.
- [ ] 1.6 Org_admin A → **Nhà tuyển dụng** → **Thêm nhà tuyển dụng**: ô Phòng ban chỉ có phòng A. Tạo recruiter A; recruiter A đăng nhập được.
- [ ] 1.7 Org_admin A → **Tin tuyển dụng** → **Tạo tin tuyển dụng**, chọn người phụ trách là recruiter A, nhập mô tả, **Tiếp tục không dùng AI** → **Lưu tin**. Danh sách chỉ có tin của A (không thấy "GĐ1 tin B").
- [ ] 1.8 Org_admin A → **Cấu hình AI** → menu **⋯** của cấu hình thứ hai → **Đặt làm mặc định**: "Đặt mặc định thành công". Cấu hình mặc định của B không đổi (đăng nhập org_admin B để xem).
- [ ] 1.9 Org_admin A mở `/jobs/<mã tin B>/kanban` (mã ở accounts.local.md) → trang **404 "Không tìm thấy trang"**, không thấy dữ liệu của B.
- [ ] 1.10 Admin → user org_admin A → **Tùy chọn** → **Chỉnh sửa** → đổi tổ chức sang B → **Lưu thay đổi**. Tab đang mở của org_admin A, tải lại: chỉ còn dữ liệu của B.
- [ ] 1.11 Ứng viên [gd1] đăng nhập rồi mở `/user-management` → về trang chủ.

## GĐ2 — nghiệp vụ tuyển dụng, ứng viên, email

**Lọc việc [gd2-filter]** (không cần đăng nhập), mở `/job-postings?q=<mã gd2f…>` (mã có trong tên tin, ví dụ `gd2f8effc0f0`):
- [ ] 2.1 Thấy 4 tin "Lọc một/hai/ba/bốn", **không** có "Lọc nháp".
- [ ] 2.2 **Bộ lọc** → Mức lương "Từ" `12.000.000` → Enter: còn "Lọc một" và "Lọc hai"; địa chỉ có `salaryMin=12000000`.
- [ ] 2.3 Từ `20.000.000`, Đến `10.000.000` → **Áp dụng**: "Mức lương tối thiểu không thể lớn hơn mức lương tối đa", danh sách không đổi.
- [ ] 2.4 Chọn kỹ năng "… A": còn "Lọc một" và "Lọc ba". Không có nút kỹ năng "… B" (chỉ tin nháp có).
- [ ] 2.5 **Xóa bộ lọc** → về danh sách đủ, địa chỉ sạch.
- [ ] 2.6 Thu cửa sổ còn bề ngang điện thoại: trang không tràn ngang.

**Lịch phỏng vấn [gd2-sched]**
- [ ] 2.7 Recruiter → **Lịch phỏng vấn** → **Đặt phỏng vấn**: hình thức **Trực tuyến**, để trống Đường dẫn phòng họp (có dòng "Không bắt buộc. Để trống: dùng phòng phỏng vấn trực tuyến của hệ thống."), 09:00, 60 phút → **Đặt lịch**: "Đặt lịch phỏng vấn thành công".
- [ ] 2.8 Mailpit: email "Lịch phỏng vấn: …" ghi "09:00–10:00, <thứ>, <ngày> (giờ Việt Nam)" và "Link phòng họp: http://localhost:3001/interview-room/…".
- [ ] 2.9 Ứng viên → **Lịch phỏng vấn**: lịch 09:00, "Phòng mở lúc 08:45", chỉ có tên người phỏng vấn (không email/SĐT).
- [ ] 2.10 Ứng viên → **Đơn của tôi**: đơn chưa được AI chấm **không** hiện "AI Score" *(lỗi L2 đã sửa)*. **Xem tiến trình**: Đã nộp đơn → Đang sàng lọc → Vòng phỏng vấn.

**Đánh giá ứng viên — SP1 [gd2-eval]** (mở tin "GĐ2 đánh giá ứng viên …", chọn ứng viên A, tab **Đánh giá phỏng vấn**)
- [ ] 2.11 Recruiter A → **Nộp đánh giá** khi chưa chọn gì: không lưu.
- [ ] 2.12 Nhận xét 2001 ký tự: "Nhận xét không được vượt quá 2000 ký tự".
- [ ] 2.13 Chọn đủ 4 điểm, khuyến nghị, nhận xét ngắn → lưu: hiện điểm x/5, khuyến nghị, nút **Sửa đánh giá**.
- [ ] 2.14 Recruiter B (cùng khoa) mở cùng ứng viên: thấy đánh giá của A, **không** có nút Nộp/Sửa.
- [ ] 2.15 Danh sách ứng viên → tick 2 ứng viên → **So sánh**: bảng điểm AI và trung bình đánh giá; ứng viên chưa có đánh giá ghi "Chưa có".

**Chấm hàng loạt và CSV — SP2 [gd2-bulk]** (recruiter 1, tin "GĐ2 bulk job A …" trong **Tin tuyển dụng**)
- [ ] 2.16 Danh sách ứng viên: "Tất cả 62 · Mới 1 · Sàng lọc 60 · Phỏng vấn 1"; tab **Mới** và **Phỏng vấn** mỗi tab có 1 người *(lỗi L1 đã sửa)*.
- [ ] 2.17 **Kanban** của tin: đủ 62 thẻ.
- [ ] 2.18 Tick 3 đơn sàng lọc → **Chấm AI** → **Bắt đầu chấm**: "Đã đưa 3 đơn vào hàng đợi · Bỏ qua 0 đơn". *(Với key giả, job sẽ thất bại sau 3 lần thử. Đây là bình thường.)*
- [ ] 2.19 **Xuất CSV** → mở bằng **Excel**: tiếng Việt đúng dấu, 62 dòng, không có đơn huỷ, không có cột email/SĐT.

**Email — SP3 [gd2-email]** (xem thư ở Mailpit)
- [ ] 2.20 Ứng viên mở tin "GĐ2 email <b>… & co": tiêu đề hiện đúng chữ `<b>`, không in đậm. **Ứng tuyển ngay** → chọn CV → **Nộp đơn ứng tuyển**: có email "Đã nhận đơn ứng tuyển".
- [ ] 2.21 Recruiter kéo đơn sang **Sàng lọc**: không có email. Sang **Phỏng vấn**: email "Bạn được mời vào vòng phỏng vấn".
- [ ] 2.22 Recruiter từ chối đơn (ghi lý do nội bộ): email "Kết quả đơn ứng tuyển" lời lẽ trung tính, **không** chứa lý do.

## GĐ3 — duyệt điểm AI, ngân hàng câu hỏi [gd3]

Tin "GĐ3 review job …" có 2 ứng viên ở Sàng lọc, mỗi người điểm AI 73, ngưỡng 60.
- [ ] 3.1 Recruiter → hồ sơ ứng viên A → **Duyệt điểm** → đổi "Điểm kỹ năng sau duyệt" 80 → 90, để trống lý do → **Lưu điểm duyệt**: "Vui lòng nhập lý do khi sửa điểm".
- [ ] 3.2 Nhập lý do → lưu: khối Gợi ý AI hiện **78** (= 0,5×90 + 0,3×70 + 0,2×60), "Đã duyệt", "Điểm AI ban đầu: 73"; trạng thái vẫn Sàng lọc.
- [ ] 3.3 Kanban: thẻ A hiện 78 và "Đã duyệt"; thẻ B vẫn 73.
- [ ] 3.4 Xuất CSV của tin: có điểm hiệu lực 78, điểm AI gốc 73, cột "Đã duyệt".
- [ ] 3.5 Ứng viên A → **Đơn của tôi**: "AI Score: 78%", không có thông tin người duyệt.
- [ ] 3.6 Admin → **Chủ đề phỏng vấn** → **Thêm chủ đề** → menu **⋯** → **Câu hỏi** → thêm 1 câu độ khó Trung bình (có "Ý mong đợi") → bấm **Ẩn**: câu chuyển sang nhóm "Đã ẩn", có nút **Hiện lại**.
- [ ] 3.7 Admin → **Nhật ký AI**: bộ lọc loại có "Embedding" và "AI co-pilot".
- [ ] 3.8 Admin/Org → **Cấu hình AI**: dòng giải thích ngưỡng là "Từ 60 điểm: AI gợi ý mời phỏng vấn · Dưới 60 điểm: AI gợi ý loại", không còn chữ "Hire" *(lỗi L3 đã sửa)*.
- [ ] 3.9 **[AI thật]** Chấm CV thật, khớp kỹ năng theo embedding, sinh phiên phỏng vấn thử từ ngân hàng câu hỏi.

## GĐ4 — phòng phỏng vấn, co-pilot, dashboard

**Phòng phỏng vấn [gd4-room]**. Phòng mở sẵn tới khoảng **85 phút sau giờ seed** (giờ seed ghi ở đầu `accounts.local.md`). Hết giờ thì
seed lại: `node docs/tasks/manual-testing-gd1-gd4/seed.mjs gd4-room`. Cần **hai trình duyệt** (thường + ẩn danh), cho
phép camera và micro.
- [ ] 4.1 Recruiter → **Lịch phỏng vấn** → mở lịch → **Vào phòng phỏng vấn** → màn kiểm thiết bị → **Vào phòng**. Góc trên ghi "Phòng đóng lúc …".
- [ ] 4.2 Ứng viên → **Lịch phỏng vấn** → **Vào phòng phỏng vấn**: màn "Đang chờ người phỏng vấn cho vào", **không** có màn kiểm thiết bị.
- [ ] 4.3 Màn recruiter (trong vòng 20 giây): dải "<tên ứng viên> đang chờ từ HH:mm" + nút **Cho vào**. Chuông thông báo có "Ứng viên đang chờ".
- [ ] 4.4 Bấm **Cho vào**: màn ứng viên tự sang bước kiểm thiết bị → **Vào phòng**: hai bên thấy video và tên nhau.
- [ ] 4.5 Thanh điều khiển ghi **Micro · Camera · Chia sẻ màn hình · Trò chuyện · Rời phòng**; chat có "Nhập tin nhắn", nút **Gửi**; lúc chờ kết nối ghi "Đang kết nối…". Không còn chữ tiếng Anh *(lỗi L6 đã sửa)*.
- [ ] 4.6 Gửi một tin nhắn chat: bên kia thấy kèm tên người gửi. Bật **Chia sẻ màn hình**: nút đổi thành "Dừng chia sẻ màn hình", màn chia sẻ hiện to.
- [ ] 4.7 **Rời phòng**: recruiter về `/interviews`, ứng viên về `/my-interviews`.
- [ ] 4.8 Tài khoản "outsider" [gd4-room] mở cùng link phòng: "Không vào được phòng phỏng vấn" — "Bạn không tham gia buổi phỏng vấn này".

**AI co-pilot trên Kanban [gd3]** (dùng ứng viên B nếu A đã chuyển ở mục 3)
- [ ] 4.9 Thẻ ở Sàng lọc có "Gợi ý: Mời phỏng vấn"; bấm vào: lý do "Điểm sàng lọc 73 (AI), ngưỡng 60." và "Bạn quyết định; gợi ý không tự thực hiện."
- [ ] 4.10 **Áp dụng**: thẻ sang Phỏng vấn, gợi ý mới "Đặt lịch phỏng vấn"; lịch sử đơn có "Áp dụng gợi ý co-pilot: Mời phỏng vấn".
- [ ] 4.11 Ở thẻ khác bấm **Bỏ qua**, tải lại trang: gợi ý đó không hiện lại.
- [ ] 4.12 **AI giải thích** với key giả: "Chưa tạo được giải thích. Dùng các lý do ở trên." *(lỗi L5 đã sửa)*. **[AI thật]**: 2–4 câu tiếng Việt.
- [ ] 4.13 Recruiter mở `/jobs/<mã tin của tổ chức khác>/kanban`: trang **404**, không phải "Kiểm tra kết nối mạng" *(lỗi L4 đã sửa)*.

**Dashboard và chi phí AI [gd4-dash]**
- [ ] 4.14 Recruiter → **Bảng điều khiển**, chọn tin "GĐ4 analytics job …": phễu 5 → 4 → 3 → 2 → 1, mỗi bước có "% so với bước trước"; **không** có khối "Chi phí AI".
- [ ] 4.15 Đổi 7 / 90 ngày: địa chỉ có `?days=7` / `?days=90`; tải lại vẫn giữ bộ lọc.
- [ ] 4.16 Org_admin → **Bảng điều khiển**: khối "Chi phí AI" có "Chấm CV · 1.000.000 token · $2.50" và "Chưa có giá cho: gd4-unpriced-…".
- [ ] 4.17 Admin → **Nhật ký AI** → **Bảng giá model AI**: nhập giá `-1` → **Lưu giá**: "Giá phải là số từ 0 đến 100000, tối đa 4 chữ số thập phân."; nhập giá hợp lệ cho `gd4-unpriced-…` → "Đã lưu giá cho …".
- [ ] 4.18 Org_admin xem lại dashboard: không còn "Chưa có giá", tổng chi phí tính được.

## Không được xảy ra (kiểm suốt quá trình)

- [ ] Người ở tổ chức/phòng ban khác xem được dữ liệu không phải của mình.
- [ ] Co-pilot tự đổi trạng thái hoặc tự từ chối hồ sơ khi chưa bấm.
- [ ] Ứng viên vào được phòng họp trước khi người phỏng vấn bấm **Cho vào**.
- [ ] Ứng viên thấy điểm chi tiết của người duyệt, ghi chú nội bộ hoặc lý do từ chối.

## Chưa kiểm được trên máy này

Hai người ở hai mạng khác nhau (cần server công khai, đã hoãn từ 02/12/2026); nhắc lịch trước 24 giờ (phải đợi
đúng 24 giờ hoặc tạo lịch sau ~24 giờ 2 phút); mọi mục **[AI thật]**.
