# Thông tin công ty — design (17/12/2026)

Quyết định và các phương án đã bỏ: [`../decisions/2026-12-17-company-profile-decisions.md`](../decisions/2026-12-17-company-profile-decisions.md).

## Vấn đề

Đề cương yêu cầu quản trị viên doanh nghiệp (`org_admin`) tự thiết lập thông tin doanh nghiệp. Hiện trạng:

- `/company-profile` là giao diện giả: số liệu viết cứng ("Acme Corporation", "524 nhân viên"), nút lưu chỉ là `setTimeout`.
- Chỉ `admin` (quản trị hệ thống) mở được trang, không menu nào dẫn tới. `admin` lại không thuộc tổ chức nào.
- Bảng `organizations` chỉ có `name`, `slug`, `created_at`. API chưa có route cập nhật.
- Trang chi tiết tin tuyển dụng không hiện tên công ty.

## Kết quả cần đạt

1. `org_admin` mở "Thông tin công ty" từ thanh bên, sửa, lưu, tải lại trang vẫn thấy dữ liệu đã lưu (giao diện mới).
2. `org_admin` chỉ đọc và sửa được tổ chức của mình. `recruiter`, `candidate`, khách: không sửa được.
3. Trang chi tiết tin tuyển dụng hiện tên công ty và một khối giới thiệu công ty.
4. Không còn số liệu giả ở trang này, kể cả khi bật giao diện cũ.

## Dữ liệu

Thêm bảy cột **nullable** vào `organizations`, không cần điền dữ liệu cho dòng cũ:

| Trường API | Cột | Quy tắc | Ứng viên thấy |
|---|---|---|---|
| `name` (đã có) | `name` | bắt buộc, sau khi trim còn 1–200 ký tự | có |
| `taxCode` | `tax_code` | `^\d{10}(-\d{3})?$` | không |
| `industry` | `industry` | một giá trị trong `COMPANY_INDUSTRIES` | có |
| `description` | `description` | tối đa 2.000 ký tự, văn bản thuần | có |
| `address` | `address` | tối đa 300 ký tự | có |
| `phone` | `phone` | `^[0-9+() .-]{8,20}$` | không |
| `email` | `email` | email hợp lệ, tối đa 254 ký tự | không |
| `website` | `website` | URL `http`/`https`, tối đa 300 ký tự | có |

`COMPANY_INDUSTRIES` = `Công nghệ thông tin`, `Tài chính - Ngân hàng`, `Y tế - Chăm sóc sức khỏe`, `Giáo dục - Đào tạo`,
`Sản xuất - Chế tạo`, `Thương mại điện tử`, `Khác`. Đặt trong `@ats-platform/types` để API và web dùng chung một danh sách.

Quy tắc nhập:

- Mọi chuỗi được trim trước khi kiểm. Với bảy trường mới, chuỗi rỗng thành `null` (xóa giá trị). Trường không gửi lên thì giữ nguyên.
- `website` không có `://` thì thêm `https://` phía trước (`congty.vn` → `https://congty.vn`). Không nhận scheme khác `http`/`https`,
  không nhận URL có `user:pass@`, và `new URL(...)` phải đọc được (tên miền dính ký tự vô hình U+200D qua được `IsUrl` nhưng làm
  `new URL` ném lỗi).
  Giá trị này thành link trên trang công khai nên đây là chốt chặn XSS thứ nhất; khối công ty có chốt thứ hai.
- `slug` không sửa được ở đây.

Thông báo lỗi (tiếng Việt, mỗi trường một câu):

| Trường | Thông báo |
|---|---|
| `name` rỗng | `Nhập tên công ty` |
| `name` dài | `Tên công ty tối đa 200 ký tự` |
| `taxCode` | `Mã số thuế gồm 10 chữ số, hoặc 10 chữ số kèm -3 số của chi nhánh` |
| `industry` | `Lĩnh vực hoạt động không có trong danh sách` |
| `description` | `Giới thiệu tối đa 2000 ký tự` |
| `address` | `Địa chỉ tối đa 300 ký tự` |
| `phone` | `Số điện thoại không hợp lệ` |
| `email` | `Email không hợp lệ` |
| `website` | `Website không hợp lệ` |

API trả `Dữ liệu không hợp lệ: ` kèm các câu trên, nối bằng `; `.

Hiện `collectValidationMessages` trong `main.ts` bỏ `message` của decorator và ghép tên trường tiếng Anh với câu dịch chung (`taxCode không
hợp lệ`). Phải sửa chỗ này thì bảng trên mới tới người dùng: decorator nào khai báo `context: { userMessage: true }` thì API dùng đúng
`message` của nó. DTO khác giữ hành vi cũ, vì nhiều DTO không có `message` hoặc có câu tiếng Anh.

## API

- `GET /organizations/me` (đã có; `org_admin`, `recruiter`): trả thêm bảy trường mới. `GET /organizations/:id` (`admin`) cũng vậy vì
  dùng chung hàm. `GET /organizations` giữ nguyên.
- `PATCH /organizations/me` (mới; `@Roles(org_admin)`): body là tập con các trường ở bảng trên, trả tổ chức sau khi sửa. Tổ chức lấy
  từ caller đã resolve trong DB, không nhận `organizationId` từ client (gửi lên thì 400 do `forbidNonWhitelisted`). `admin` qua được
  `RolesGuard` nhưng không có tổ chức nên nhận 403.
- `GET /job-postings/:id`: thêm `organization: { name, industry, description, address, website }` cho mọi người xem. Danh sách
  `GET /job-postings` giữ nguyên để không phình payload.

## Web

**Trang `/company-profile`**, theo mockup đã duyệt:

- Một cột rộng tối đa 720 px như trang hiện tại, tiêu đề "Thông tin công ty", hai khối `Surface` và nút "Lưu thay đổi" ở góc phải dưới:

  | Khối | Dòng | Ô |
  |---|---|---|
  | Hồ sơ công ty | 1 | Tên công ty |
  | | 2 | Mã số thuế · Lĩnh vực hoạt động |
  | | 3 | Giới thiệu (3 dòng chữ) |
  | Liên hệ | 1 | Địa chỉ |
  | | 2 | Số điện thoại · Email |
  | | 3 | Website |

  Hai ô cùng dòng xếp chồng trên điện thoại.
- Thêm so với mockup: một dòng dưới tiêu đề, "Ứng viên xem được tên, lĩnh vực, giới thiệu, địa chỉ và website."
- Lưu xong hiện "Đã lưu thông tin công ty" và ô nhập lấy giá trị API trả về. Lỗi thì hiện thông báo của API và **giữ nguyên chữ người
  dùng đang gõ**. Mọi thông báo lấy từ một nguồn: form đặt `noValidate`, trình duyệt không hiện bong bóng riêng. Trong lúc lưu, các ô và
  nút bị khóa để chữ gõ thêm không bị mất. Không dùng `<form action>` với ô `defaultValue`, vì React 19 reset form sau khi action chạy xong, kể cả khi lỗi.
- Sau khi lưu, tên công ty ở thanh bên đổi theo.
- Bỏ: dải số liệu, logo, mạng xã hội, khối "Lời khuyên", nút "Hủy thay đổi".

**Quyền:** `/company-profile` chuyển từ `admin` sang chỉ `org_admin`. `admin` vào thì về `/dashboard`, `recruiter` cũng vậy.

**Thanh bên:** mục "Thông tin công ty" đứng đầu nhóm "Quản trị" của `org_admin`. Breadcrumb cùng tên.

**Giao diện cũ:** route này luôn dựng trang mới, xóa bản giả ở `src/legacy`. Phần còn lại của giao diện cũ giữ nguyên,
nên thanh bên cũ không có mục này; ở đó phải gõ địa chỉ.

**Trang chi tiết tin tuyển dụng (giao diện mới):**

- Dưới tiêu đề tin: "Tên công ty · Tên phòng ban"; thiếu một trong hai thì bỏ dấu chấm giữa. Ô chữ viết tắt
  cạnh tiêu đề lấy theo tên công ty, rồi tới phòng ban, rồi tới tên tin.
- Cột phải thêm khối công ty, đứng trước khối phòng ban: tên, lĩnh vực, giới thiệu (giữ xuống dòng), địa chỉ và website
  (hai dòng cuối có icon, không có nhãn chữ). Trường trống thì không hiện. Website không đọc được hoặc không phải `http`/`https` cũng không hiện. Link website mở tab mới với `rel="noopener noreferrer nofollow"` và hiện phần host.

## Ngoài phạm vi

Logo, mạng xã hội, trang công ty riêng cho ứng viên, tên công ty trên danh sách tin, lịch sử thay đổi, `admin` sửa hộ tổ chức,
"Luyện phỏng vấn" từ tin tuyển dụng.

## Rủi ro và triển khai

- Migration chỉ thêm cột nullable, code cũ vẫn chạy với schema mới. Rollback: triển khai lại code cũ; cột thừa không ảnh hưởng.
- `name` đang được dùng ở email mời phỏng vấn và lịch phỏng vấn của ứng viên, nên đổi tên sẽ hiện ở đó ngay. Đây là hành vi mong muốn.
- Hai người cùng sửa: người lưu sau ghi đè. Chấp nhận, vì mỗi tổ chức thường có một `org_admin`.

## Sau này thêm thì đổi gì

| Thêm | Phải đổi | Schema/API |
|---|---|---|
| Một trường văn bản mới | cột, DTO, `IOrganizationProfile`, một ô trong form | có, chỉ thêm |
| Logo | chỗ lưu ảnh, route upload, cột `logo_url`, ảnh trong form và khối công ty | có, chỉ thêm |
| Lĩnh vực mới | `COMPANY_INDUSTRIES` | không |
| Cho ứng viên thấy điện thoại, email | `publicOrganizationSelect`, `IPublicOrganization`, khối công ty | API, chỉ thêm |
| `admin` sửa hộ | route `PATCH /organizations/:id` gọi lại cùng hàm service, trang chọn tổ chức | API, chỉ thêm |
