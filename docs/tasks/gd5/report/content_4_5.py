# -*- coding: utf-8 -*-
"""Chapters 4 and 5 and the references. Load numbers are read from docs/tasks/gd5/load/results."""
import json
from pathlib import Path

RESULTS = Path(__file__).resolve().parents[1] / 'load' / 'results'
# Filled from the last full run on this branch (see docs/deliveries/gd5.md).
TESTS = json.loads((Path(__file__).with_name('test-counts.json')).read_text(encoding='utf-8'))


def rows(label):
    data = json.loads((RESULTS / f'{label}.json').read_text(encoding='utf-8'))['rows']
    return {(r['scenario'], r['connections']): r for r in data}


BASE, DASH, SCHED = rows('baseline'), rows('after-dashboard'), rows('after-schedulable')


def n(v):
    """vi-VN number: thousands with a dot, decimals with a comma."""
    s = f'{v:,.2f}'.rstrip('0').rstrip('.') if isinstance(v, float) else f'{v:,}'
    return s.replace(',', '\0').replace('.', ',').replace('\0', '.')


def load_row(label, scenario):
    r = [BASE[(scenario, c)] for c in (1, 10, 50)]
    return [label, n(r[0]['kb'])] + [n(x['p50']) for x in r] + [n(r[2]['requestsPerSecond'])]


def screen(title, shot, caption, functions, desc):
    return [('H3', title), ('P', '**Chức năng chính:**'), ('B', functions), ('P', '**Mô tả:** ' + desc),
            ('FIG', f'screenshots/{shot}.png', caption, 15.4)]


def shots(*items):
    return [b for i in items for b in i]


CHAPTER_4 = [
    ('H1', 'XÂY DỰNG ỨNG DỤNG'),
    ('P', 'Chương này trình bày các màn hình chính, sau đó là kết quả kiểm thử, đo tải và đo RAG. Ảnh chụp từ hệ thống chạy trên máy cục bộ với dữ liệu minh họa; tên người và tên công ty là giả.'),
    ('H2', 'Màn hình của khách và ứng viên'),
] + shots(
    screen('Trang chủ', 'guest-home', 'Màn hình Trang chủ', ['Tìm việc theo vị trí, kỹ năng hoặc công ty.', 'Đi tới đăng ký, đăng nhập.'],
           'Khách tìm việc ngay từ trang đầu, không cần tài khoản.'),
    screen('Danh sách việc làm', 'guest-jobs', 'Màn hình Danh sách việc làm', ['Lọc theo hình thức làm việc, mức lương, kỹ năng.', 'Xem nhanh lương, phòng ban, kỹ năng yêu cầu.'],
           'Bộ lọc nằm trên URL nên người dùng gửi được đường dẫn đã lọc cho người khác.'),
    screen('Chi tiết tin tuyển dụng', 'guest-job-detail', 'Màn hình Chi tiết tin tuyển dụng', ['Xem mô tả, mức lương, kỹ năng yêu cầu.', 'Xem giới thiệu, địa chỉ, website của công ty.', 'Nộp đơn khi đã đăng nhập.'],
           'Khách thấy nút “Đăng nhập để ứng tuyển”; ứng viên thấy nút nộp đơn và chọn CV đã xác nhận.'),
    screen('Đăng nhập', 'guest-sign-in', 'Màn hình Đăng nhập', ['Đăng nhập bằng email và mật khẩu.', 'Lấy lại mật khẩu qua mã OTP.'],
           'Ứng viên và nhân sự có hai cổng đăng nhập riêng. Phiên đăng nhập nằm trong cookie HttpOnly. Riêng access token được đưa xuống trang để mở kết nối Socket.IO, nên mã JavaScript của trang vẫn đọc được token này.'),
    screen('Quản lý CV', 'candidate-cvs', 'Màn hình CV của tôi', ['Tải CV dạng PDF.', 'Xem và xác nhận dữ liệu AI bóc tách.'],
           'Ứng viên kiểm lại dữ liệu trước khi dùng CV để nộp đơn. Khi CV được bóc tách xong, hệ thống tạo embedding ở nền.'),
    screen('Tiến trình đơn ứng tuyển', 'candidate-application-detail', 'Màn hình Tiến trình đơn ứng tuyển', ['Xem các mốc đã qua và thời điểm.', 'Biết bước tiếp theo.'],
           'Ứng viên chỉ thấy tiến trình của đơn, không thấy ghi chú nội bộ hay phiếu đánh giá.'),
    screen('Lịch phỏng vấn của ứng viên', 'candidate-interviews', 'Màn hình Lịch phỏng vấn của ứng viên', ['Xem lịch sắp tới và đã qua.', 'Vào phòng phỏng vấn trực tuyến.'],
           'Nút “Vào phòng phỏng vấn” chỉ hiện khi phòng đang mở. API kiểm lại khung giờ, không dựa vào đồng hồ của trình duyệt.'),
    screen('Phòng chờ', 'room-waiting', 'Màn hình Phòng chờ của ứng viên', ['Chờ người phỏng vấn cho vào.', 'Tự kiểm tra lại trạng thái.'],
           'Màn hình tự chuyển sang bước kiểm tra camera và micro khi ứng viên được cho vào.'),
    screen('Phòng phỏng vấn', 'room-live', 'Màn hình Phòng phỏng vấn (hình thử thay cho camera)', ['Bật, tắt micro và camera.', 'Chia sẻ màn hình, trò chuyện bằng chữ, rời phòng.'],
           'Ảnh chụp bằng hai trình duyệt tự động, dùng luồng hình thử của Chromium thay cho camera thật. Góc phải hiện giờ đóng phòng.'),
    screen('Chọn chủ đề phỏng vấn thử', 'candidate-mock-interview', 'Màn hình Chọn chủ đề phỏng vấn thử', ['Chọn chủ đề và độ khó.', 'Tiếp tục phiên dang dở, xem lại kết quả cũ.'],
           'Năm chủ đề có sẵn, mỗi chủ đề 45 câu hỏi chia đều cho ba độ khó.'),
    screen('Làm bài phỏng vấn thử', 'mock-session', 'Màn hình Làm bài phỏng vấn thử', ['Trả lời từng câu, theo dõi tiến độ.', 'Nhận câu hỏi thêm theo câu trả lời.'],
           'Câu hỏi và trạng thái phiên được đẩy qua Socket.IO. Ứng viên tải lại trang vẫn tiếp tục từ câu đang làm.'),
    screen('Kết quả phỏng vấn thử', 'mock-result', 'Màn hình Kết quả phỏng vấn thử', ['Xem điểm tổng và điểm từng câu.', 'Xem điểm mạnh, điểm cần cải thiện, kế hoạch học.'],
           'Mỗi câu mở ra được để xem nhận xét, ý đã trả lời và ý còn thiếu.'),
) + [('H2', 'Màn hình của nhà tuyển dụng')] + shots(
    screen('Bảng điều khiển', 'recruiter-dashboard', 'Màn hình Bảng điều khiển của nhà tuyển dụng', ['Xem số đơn, số tin, số người đã tuyển, số ngày tuyển trung bình.', 'Xem phễu tuyển dụng và thời gian ở mỗi vòng.', 'Lọc theo khoảng thời gian và theo tin.'],
           'Phễu đếm đơn đã từng tới mỗi vòng dựa trên lịch sử trạng thái, nên đơn bị từ chối sau phỏng vấn vẫn được tính ở vòng phỏng vấn.'),
    screen('Quản lý tin tuyển dụng', 'recruiter-jobs', 'Màn hình Quản lý tin tuyển dụng', ['Tạo, sửa, đăng, đóng tin.', 'Lọc theo trạng thái, xem số ứng viên.'],
           'Danh sách chỉ gồm tin thuộc phạm vi của nhà tuyển dụng.'),
    screen('Danh sách ứng viên của một tin', 'recruiter-candidates', 'Màn hình Danh sách ứng viên của một tin', ['Chọn nhiều đơn để chấm bằng AI hoặc so sánh.', 'Chấm mọi đơn đủ điều kiện.', 'Xuất danh sách ra CSV.'],
           'File CSV mở được tiếng Việt trong Excel. Giá trị bắt đầu bằng ký tự công thức được vô hiệu hóa để tránh chèn công thức.'),
    screen('Bảng Kanban', 'recruiter-kanban', 'Màn hình Bảng Kanban', ['Kéo thả ứng viên giữa các vòng.', 'Xem điểm, số ngày ở vòng hiện tại, gợi ý của co-pilot.'],
           'Cột đích không hợp lệ theo sơ đồ trạng thái sẽ bị từ chối. Người khác đang mở cùng tin thấy thay đổi qua Socket.IO.'),
    screen('Gợi ý của co-pilot', 'copilot-dialog', 'Màn hình Gợi ý của co-pilot', ['Xem lý do của gợi ý.', 'Nhờ AI giải thích, bỏ qua hoặc áp dụng.'],
           'Lý do luôn kèm số liệu, ví dụ điểm 73 và ngưỡng 60. Hộp thoại ghi rõ điểm do AI chấm hay đã được người duyệt.'),
    screen('Hồ sơ ứng viên', 'recruiter-candidate-detail', 'Màn hình Hồ sơ ứng viên', ['Xem điểm tổng và ba điểm thành phần.', 'Xem kỹ năng khớp, kỹ năng thiếu, lý do của AI.', 'Mở phiếu đánh giá và ghi chú.'],
           'Kỹ năng khớp do bước so alias và vector quyết định, không phụ thuộc cách LLM diễn đạt.'),
    screen('Duyệt điểm sàng lọc', 'recruiter-score-review', 'Màn hình Duyệt điểm sàng lọc', ['So điểm AI và điểm sau duyệt.', 'Sửa điểm, ghi lý do.'],
           'Giữ nguyên cả ba điểm là xác nhận. Khi sửa điểm, ô lý do chuyển thành bắt buộc.'),
    screen('Đánh giá phỏng vấn', 'recruiter-evaluation', 'Màn hình Đánh giá phỏng vấn', ['Chấm bốn tiêu chí từ 1 tới 5.', 'Chọn mức đề xuất và ghi nhận xét.'],
           'Chỉ người phỏng vấn của lịch đó nộp và sửa được phiếu.'),
    screen('So sánh ứng viên', 'recruiter-compare', 'Màn hình So sánh ứng viên', ['So sánh 2–4 ứng viên của cùng một tin.', 'Đối chiếu điểm, kỹ năng và đánh giá phỏng vấn.'],
           'Mỗi ứng viên là một cột. Dữ liệu chưa có hiện “Chưa có”, không hiện số 0.'),
    screen('Lịch phỏng vấn của nhà tuyển dụng', 'recruiter-interviews', 'Màn hình Lịch phỏng vấn của nhà tuyển dụng', ['Xem lịch theo tuần.', 'Đặt, đổi, hủy lịch.'],
           'Lịch online không nhập đường dẫn thì dùng phòng của hệ thống. Đổi hoặc hủy lịch sẽ gửi email cho ứng viên.'),
) + [('H2', 'Màn hình quản trị')] + shots(
    screen('Thông tin công ty', 'org-company', 'Màn hình Thông tin công ty', ['Sửa tên, mã số thuế, lĩnh vực, giới thiệu.', 'Sửa địa chỉ, điện thoại, email, website.'],
           'Chỉ quản trị tổ chức mở được trang này và chỉ sửa được công ty của mình. Ứng viên thấy tên, lĩnh vực, giới thiệu, địa chỉ và website ở trang chi tiết tin; mã số thuế, điện thoại và email không hiện ra ngoài.'),
    screen('Phòng ban', 'org-departments', 'Màn hình Quản lý phòng ban', ['Thêm, sửa, xóa phòng ban.', 'Xem số thành viên.'],
           'Quản trị tổ chức chỉ thấy phòng ban của tổ chức mình.'),
    screen('Nhà tuyển dụng', 'org-recruiters', 'Màn hình Quản lý nhà tuyển dụng', ['Tạo tài khoản và gán phòng ban.', 'Sửa thông tin, xóa tài khoản.'],
           'Tài khoản mới tự thuộc tổ chức của người tạo.'),
    screen('Cấu hình AI', 'org-ai-config', 'Màn hình Cấu hình AI', ['Đặt trọng số kỹ năng, kinh nghiệm, học vấn.', 'Đặt ngưỡng gợi ý mời phỏng vấn.'],
           'Tổng ba trọng số phải bằng 100%. Mỗi tổ chức có cấu hình riêng.'),
    screen('Chi phí AI', 'org-ai-cost', 'Màn hình Chi phí AI của tổ chức', ['Xem số lượt gọi, số token và chi phí theo tháng.'],
           'Chi phí tính từ bảng giá do quản trị hệ thống nhập. Model chưa có giá thì hiện “Chưa có giá”; hệ thống không hiện tổng sai.'),
    screen('Quản lý người dùng', 'admin-users', 'Màn hình Quản lý người dùng', ['Tìm, lọc theo vai trò và trạng thái.', 'Tạo, sửa, ngưng hoặc xóa tài khoản.'],
           'Chỉ quản trị hệ thống thấy người dùng của mọi tổ chức.'),
    screen('Chủ đề phỏng vấn', 'admin-topics', 'Màn hình Chủ đề phỏng vấn', ['Quản lý chủ đề.', 'Quản lý ngân hàng câu hỏi của từng chủ đề.'],
           'Câu hỏi mới được tạo embedding ở nền. Câu hỏi bị ẩn không được chọn cho phiên mới.'),
    screen('Nhật ký AI', 'admin-ai-usage', 'Màn hình Nhật ký AI', ['Xem từng lời gọi AI: tác vụ, model, token, thời gian, kết quả.', 'Nhập giá theo model.'],
           'Nhật ký ghi cả lời gọi lỗi, giúp phát hiện khi nhà cung cấp có sự cố.'),
) + [
    ('H2', 'Kiểm thử và đánh giá'),
    ('H3', 'Kiểm thử tự động'),
    ('TAB', 'Kết quả kiểm thử tự động', ['Loại', 'Công cụ', 'Phạm vi', 'Kết quả'], [
        ['Unit test của API', 'Jest', 'Quy tắc nghiệp vụ, phân quyền, cách ly tổ chức, hàng đợi', TESTS['api']],
        ['Unit, component test của web', 'Vitest', 'Hành vi của màn hình, Server Actions', TESTS['web']],
        ['End-to-end test', 'Playwright', '14 file, chạy trình duyệt thật với API, PostgreSQL, Redis, SMTP và LiveKit', TESTS['e2e']],
    ], [2300, 1400, 3000, 2000]),
    ('P', 'Kết quả trong bảng là lần chạy đầy đủ trên CI ngày 17/12/2026. Trước đó, một lần chạy end-to-end trên máy phát triển có 1 test lỗi do hết 5 giây chờ API trả lời khi máy đang biên dịch giao diện. Chạy lại file test này ba lần liên tiếp đều đạt; nguyên nhân chậm chưa được xác định chắc chắn.'),
    ('P', 'End-to-end test dùng một bộ Docker riêng với database riêng, không chạm dữ liệu phát triển. Nhà cung cấp AI được thay bằng bản giả lập để kết quả lặp lại được và không tốn phí; phần gọi AI thật được kiểm riêng.'),

    ('H3', 'Đo tải các API đọc nhiều'),
    ('P', 'Mục đích là tìm API chậm khi dữ liệu lớn. Điều kiện đo:'),
    ('B', [
        'Dữ liệu: 2.000 tin, 40.000 đơn và khoảng 100.000 dòng lịch sử; một tổ chức có 10.000 đơn.',
        'Công cụ: autocannon, mỗi phép đo 12 giây, với 1, 10 và 50 kết nối đồng thời.',
        'Môi trường: API và database trong Docker trên một máy 12 luồng CPU. Công cụ đo chạy cùng máy, nên số liệu dùng để so sánh trước và sau, không đại diện cho máy chủ thật.',
    ]),
    ('TAB', 'Thời gian phản hồi trước khi tối ưu (p50, mili giây)', ['API', 'KB', '1 kết nối', '10 kết nối', '50 kết nối', 'Yêu cầu/giây (50)'], [
        load_row('Danh sách việc làm, trang 1', 'jobs-first-page'),
        load_row('Tìm việc theo từ khóa', 'jobs-search'),
        load_row('Danh sách việc làm, trang 100', 'jobs-last-page'),
        load_row('Chi tiết tin', 'job-detail'),
        load_row('Đơn của một tin, 50 đơn/trang', 'applications-page'),
        load_row('Kanban 500 đơn', 'kanban-500'),
        load_row('Co-pilot cho 500 đơn', 'copilot-500'),
        load_row('Thống kê 30 ngày', 'dashboard-30d'),
    ], [2900, 1000, 1150, 1200, 1200, 1250]),
    ('P', 'Không có yêu cầu nào lỗi hoặc hết thời gian chờ trong các phép đo ở bảng trên. Hai chỗ chậm bất thường là API thống kê và API lấy danh sách ứng viên có thể đặt lịch. API sau trả về '
          + n(round(BASE[('schedulable-all', 1)]['kb'] / 1024, 1)) + ' MB mỗi lần; với 50 kết nối, chỉ ' + n(BASE[('schedulable-all', 50)]['ok']) + ' yêu cầu hoàn tất trong 12 giây.'),
    ('H3', 'Tối ưu và đo lại'),
    ('P', '**API thống kê.** Hàm tính xu hướng theo ngày tạo một đối tượng định dạng ngày (Intl.DateTimeFormat) cho từng đơn. Với 3.333 ngày, cách này tốn 281–922 mili giây; dùng chung một đối tượng chỉ tốn 2,6–4,6 mili giây và cho kết quả giống hệt. Bản sửa tạo đối tượng một lần cho cả khoảng thời gian.'),
    ('P', '**Danh sách ứng viên đặt lịch.** Trang lịch phỏng vấn tải mọi đơn của tổ chức rồi lọc ở giao diện, trong khi chỉ cần đơn ở vòng phỏng vấn. Bản sửa thêm tham số status cho API để database lọc trước.'),
    ('TAB', 'Kết quả trước và sau khi tối ưu', ['API', 'Kết nối', 'p50 trước (ms)', 'p50 sau (ms)', 'Yêu cầu/giây trước', 'Yêu cầu/giây sau'], [
        [label, str(c), n(BASE[(s, c)]['p50']), n(after[(s, c)]['p50']), n(BASE[(s, c)]['requestsPerSecond']), n(after[(s, c)]['requestsPerSecond'])]
        for label, s, after, cs in (('Thống kê 30 ngày', 'dashboard-30d', DASH, (1, 10, 50)), ('Ứng viên đặt lịch', 'schedulable-all', SCHED, (1, 10)))
        for c in cs
    ], [2200, 1000, 1400, 1300, 1400, 1400]),
    ('P', 'API thống kê nhanh hơn '
          + n(round(BASE[('dashboard-30d', 1)]['p50'] / DASH[('dashboard-30d', 1)]['p50'], 1)) + ' lần với một kết nối và '
          + n(round(BASE[('dashboard-30d', 50)]['p50'] / DASH[('dashboard-30d', 50)]['p50'], 1)) + ' lần với 50 kết nối. Danh sách đặt lịch giảm từ '
          + n(round(BASE[('schedulable-all', 1)]['kb'] / 1024, 1)) + ' MB còn ' + n(round(SCHED[('schedulable-all', 1)]['kb'] / 1024, 1))
          + ' MB; API này chưa phân trang nên vẫn tăng theo số đơn ở vòng phỏng vấn. Em chưa đo lại trường hợp 50 kết nối cho API này.'),

    ('H3', 'Đo độ ổn định của điểm AI khi có RAG'),
    ('P', 'Giả thuyết là RAG làm điểm ổn định hơn giữa các lần chấm. Để kiểm chứng, em chấm 10 cặp CV và tin tuyển dụng, mỗi cặp 5 lần ở mỗi chế độ, tổng cộng 150 lượt với model gpt-6.1-sol (60 lượt ngày 13/12 và 90 lượt ngày 17/12/2026). Chế độ skills đưa kết quả khớp kỹ năng vào prompt; skills_anchors đưa thêm các CV mốc đã duyệt. Số đo là độ lệch chuẩn của 5 lần chấm trên thang 100; số nhỏ là ổn định.'),
    ('TAB', 'Độ lệch chuẩn trung bình của điểm theo chế độ', ['Chế độ', 'Kỹ năng', 'Kinh nghiệm', 'Học vấn', 'Điểm tổng', 'Điểm tổng lớn nhất'], [
        ['none (không RAG)', '2,88', '3,04', '1,67', '1,89', '4,06'],
        ['skills', '1,41', '2,90', '1,23', '1,31', '3,67'],
        ['skills_anchors', '2,32', '1,61', '1,07', '1,51', '3,80'],
    ], [2100, 1200, 1400, 1200, 1300, 1500]),
    ('P', '**Điểm có xu hướng ổn định hơn khi có RAG, nhưng chưa đủ bằng chứng để kết luận.** So với khi không có RAG, độ lệch trung bình của điểm tổng giảm 31% với skills và 20% với skills_anchors. Tuy vậy, độ lệch chỉ giảm ở 6 và 5 trên 10 cặp. Kiểm định hoán vị theo cặp cho p = 0,16 và p = 0,39, chưa đạt mức 0,05.'),
    ('P', 'Điểm vẫn có thể chênh nhiều giữa hai lần chấm: cặp dao động mạnh nhất chênh 11,5 điểm khi không có RAG và trên 10 điểm ở cả hai chế độ RAG. Vì vậy nhà tuyển dụng cần duyệt điểm, nhất là với CV có điểm gần ngưỡng mời phỏng vấn.'),
    ('P', 'RAG còn có ba lợi ích khác: kỹ năng khớp theo quy tắc cố định, mức điểm dịch theo các CV người đã duyệt, và xem lại được CV nào đã dùng làm mốc. CV trong phép đo là dữ liệu tự tạo, điểm mốc do em đặt, nên kết quả chưa nói lên độ chính xác so với nhà tuyển dụng thật.'),
]

CHAPTER_5 = [
    ('H1', 'KẾT LUẬN'),
    ('H2', 'Kết quả đạt được'),
    ('B', [
        '**Multi-tenant:** nhiều tổ chức dùng chung hệ thống, dữ liệu tách ở mức dòng, có vai trò quản trị tổ chức.',
        '**Sàng lọc AI:** khớp kỹ năng theo nghĩa, dùng CV đã duyệt làm mốc, duyệt và sửa điểm, chấm hàng loạt.',
        '**Phỏng vấn:** ngân hàng 225 câu hỏi cho phỏng vấn thử; phòng video có phòng chờ, nhắc lịch và phiếu đánh giá.',
        '**Hỗ trợ quyết định:** chín luật gợi ý bước tiếp theo, phễu tuyển dụng, chi phí AI theo tổ chức.',
        '**Liên lạc với ứng viên:** tám loại email theo mốc tuyển dụng, gửi lại khi lỗi và không gửi trùng.',
        '**Chất lượng:** test tự động ở ba mức, CI trên mỗi pull request, hai điểm nghẽn hiệu năng đã sửa và có số đo trước, sau.',
    ]),
    ('H2', 'Nhận xét'),
    ('H3', 'Ưu điểm'),
    ('B', [
        'Quy trình liền mạch từ tìm việc tới khi có kết quả, không phải rời hệ thống để phỏng vấn.',
        'AI có vai trò rõ ràng: đưa điểm và gợi ý. Mọi thay đổi trạng thái do người thực hiện và có lịch sử.',
        'Phần phụ thuộc bên ngoài (LLM, embedding, SMTP) lỗi thì thao tác chính vẫn hoàn tất.',
        'Đổi nhà cung cấp AI bằng cấu hình, không sửa mã nghiệp vụ.',
    ]),
    ('H3', 'Hạn chế'),
    ('B', [
        '**Chưa triển khai lên máy chủ công khai.** Hệ thống chạy bằng Docker Compose trên máy cục bộ. Đề cương có mục triển khai; phần này chưa thực hiện.',
        '**Phòng video chưa thử giữa hai mạng khác nhau.** Người dùng sau NAT chặt có thể cần máy chủ TURN.',
        '**Chưa đủ bằng chứng là RAG làm điểm ổn định hơn.** Độ lệch giảm trong phép đo, nhưng mẫu chỉ có 10 cặp và dùng CV tự tạo.',
        '**Tên gọi khác của kỹ năng chưa sửa được trên giao diện,** phải nạp bằng script.',
        '**Socket.IO chạy một tiến trình.** Muốn chạy nhiều bản API phải thêm Redis adapter.',
        '**Nhắc lịch trước 24 giờ** mới được kiểm bằng unit test, chưa theo dõi trọn một ngày thật.',
    ]),
    ('H2', 'Hướng phát triển'),
    ('B', [
        '**Triển khai thật:** máy chủ có HTTPS, sao lưu database, TURN cho LiveKit, giám sát và cảnh báo.',
        '**Đánh giá RAG trên dữ liệu thật:** so điểm AI với điểm của nhiều nhà tuyển dụng, tăng số CV và số lần chấm.',
        '**Phỏng vấn thử bằng giọng nói:** dùng LiveKit Agents để AI nghe và nói (ADR 0005).',
        '**Trợ lý ghi chép:** ghi lại và tóm tắt buổi phỏng vấn khi hai bên đồng ý.',
        '**Tìm lại ứng viên cũ:** dùng vector CV để gợi ý ứng viên đã nộp trước đây cho tin mới.',
        '**Bài kiểm tra lập trình:** tích hợp Judge0 để chấm mã nguồn tự động.',
        '**Microservices:** tách dần dịch vụ AI và thông báo trước khi tải tăng (ADR 0003, ADR 0004).',
    ]),
]

ACCESS = 'Truy cập tháng 12/2026.'
REFERENCES = [
    'Ngô Quang Tiến, Báo cáo Đồ án 1: Xây dựng website quản lý tuyển dụng tích hợp phỏng vấn thử và sàng lọc ứng viên bằng trí tuệ nhân tạo, Trường Đại học Công nghệ Thông tin, 2026.',
    'P. Lewis và cộng sự, “Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks”, NeurIPS, 2020. Có tại: https://arxiv.org/abs/2005.11401.',
    f'pgvector, Open-source vector similarity search for Postgres. Có tại: https://github.com/pgvector/pgvector. {ACCESS}',
    f'OpenAI, Embeddings guide. Có tại: https://platform.openai.com/docs/guides/embeddings. {ACCESS}',
    f'Google AI, Gemini API Documentation. Có tại: https://ai.google.dev/docs. {ACCESS}',
    f'LiveKit, LiveKit Documentation. Có tại: https://docs.livekit.io/. {ACCESS}',
    f'W3C, WebRTC: Real-Time Communication in Browsers. Có tại: https://www.w3.org/TR/webrtc/. {ACCESS}',
    f'NestJS, NestJS Documentation. Có tại: https://docs.nestjs.com/. {ACCESS}',
    f'Next.js, Next.js Documentation. Có tại: https://nextjs.org/docs. {ACCESS}',
    f'PostgreSQL Global Development Group, PostgreSQL Documentation. Có tại: https://www.postgresql.org/docs/. {ACCESS}',
    f'Prisma, Prisma Documentation. Có tại: https://www.prisma.io/docs. {ACCESS}',
    f'BullMQ, BullMQ Documentation. Có tại: https://docs.bullmq.io/. {ACCESS}',
    f'Socket.IO, Socket.IO Documentation. Có tại: https://socket.io/docs/. {ACCESS}',
    f'C. Richardson, Pattern: Transactional outbox. Có tại: https://microservices.io/patterns/data/transactional-outbox.html. {ACCESS}',
    f'Playwright, Playwright Documentation. Có tại: https://playwright.dev/docs/intro. {ACCESS}',
    f'TopCV, Nền tảng tuyển dụng. Có tại: https://www.topcv.vn/. {ACCESS}',
    f'Greenhouse Software, Applicant Tracking System. Có tại: https://www.greenhouse.com/. {ACCESS}',
    f'HireVue, Video Interviewing and Assessment. Có tại: https://www.hirevue.com/. {ACCESS}',
]
