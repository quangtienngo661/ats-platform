// Draws the report's diagrams as PNG (SVG rendered by the repo's own Playwright).
// Usage: node docs/tasks/gd5/report/diagrams.mjs [name ...]
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { box, diamond, end, erd, lanes, line, sequence, start, svg, text, useCases } from './diagram-kit.mjs';

const OUT = new URL('./diagrams/', import.meta.url);
await mkdir(OUT, { recursive: true });
const BLUE = '#dbeafe';
const GREEN = '#dcfce7';
const YELLOW = '#fef3c7';
const PURPLE = '#fae8ff';
const D = {};

D['kien-truc'] = () => {
  let b = box(20, 20, 960, 90, 'Trình duyệt: Khách · Ứng viên · Nhà tuyển dụng · Quản trị tổ chức · Quản trị hệ thống', { bg: '#f1f5f9', bold: true });
  b += box(20, 170, 300, 80, 'Next.js 16 (apps/web)\nSSR, Server Actions', { bg: BLUE });
  b += box(20, 320, 620, 330, 'NestJS 11 API (apps/api), modular monolith', { bg: '#f8fafc', top: true, bold: true });
  b += box(40, 358, 280, 62, 'REST controller\nguard, kiểm tổ chức', { bg: BLUE, size: 14 });
  b += box(340, 358, 280, 62, 'Socket.IO gateway\nroom theo người dùng, theo tin', { bg: BLUE, size: 14 });
  b += box(40, 436, 280, 62, 'Service nghiệp vụ\n(hơn 20 module)', { size: 14 });
  b += box(340, 436, 280, 62, 'BullMQ worker: CV, chấm điểm,\nembedding, email, nhắc lịch', { size: 14 });
  b += box(40, 514, 280, 62, 'VectorSearchService\n(raw SQL pgvector)', { bg: GREEN, size: 14 });
  b += box(340, 514, 280, 62, 'LlmService · EmbeddingService\n(chọn nhà cung cấp, ghi token)', { bg: GREEN, size: 14 });
  b += box(40, 592, 580, 42, 'Prisma 7 (libs/backend/database) · kiểu dùng chung (libs/shared/types)', { size: 14 });
  b += box(20, 710, 300, 70, 'PostgreSQL 18 + pgvector', { bg: YELLOW });
  b += box(340, 710, 300, 70, 'Redis 8\nqueue, rate limit', { bg: YELLOW });
  b += box(720, 170, 260, 80, 'LiveKit server\nvideo, âm thanh, chia sẻ màn hình', { bg: GREEN, size: 14 });
  b += box(720, 358, 260, 62, 'SMTP\n(Mailpit khi kiểm thử)', { size: 14 });
  b += box(720, 514, 260, 62, 'Nhà cung cấp AI\nOpenAI hoặc Gemini', { bg: PURPLE, size: 14 });
  b += line([[170, 110], [170, 170]], { label: 'HTTP', at: [205, 140], both: true });
  b += line([[170, 250], [170, 320]], { label: 'REST + JWT', at: [225, 285], both: true });
  b += line([[480, 110], [480, 320]], { label: 'Socket.IO', at: [525, 215], both: true });
  b += line([[850, 110], [850, 170]], { label: 'WebRTC', at: [890, 140], both: true });
  b += line([[640, 389], [720, 389]]) + line([[640, 545], [720, 545]]);
  b += line([[170, 650], [170, 710]], { both: true }) + line([[490, 650], [490, 710]], { both: true });
  b += text(850, 292, 'API chỉ ký token vào phòng,\nvideo không đi qua API', { size: 13, italic: true });
  return svg(1000, 800, b);
};

D['uc-tong-quat'] = () => useCases('ATS Platform', [
  { actor: 'Khách', items: ['Tìm và xem tin tuyển dụng', 'Đăng ký, xác thực email'] },
  { actor: 'Ứng viên', items: ['Quản lý CV, nộp đơn', '*Theo dõi tiến trình và lịch', '*Phỏng vấn thử với AI', '*Phỏng vấn trực tuyến'] },
  { actor: 'Nhà tuyển dụng', items: ['Quản lý tin, bảng Kanban', '*Sàng lọc AI và duyệt điểm', '*Đánh giá, so sánh ứng viên', '*Xem thống kê, dùng co-pilot'] },
  { actor: 'Quản trị tổ chức', items: ['*Quản lý phòng ban, nhân sự', '*Cấu hình tiêu chí AI của tổ chức'] },
  { actor: 'Quản trị hệ thống', items: ['*Quản lý tổ chức, người dùng', '*Ngân hàng câu hỏi, giá model AI'] },
]);
D['uc-ung-vien'] = () => useCases('Nghiệp vụ ứng viên', [
  { actor: 'Ứng viên', items: ['Tải CV lên', 'Xác nhận dữ liệu bóc tách', 'Nộp đơn ứng tuyển', 'Rút đơn', '*Lọc việc theo lương, kỹ năng', '*Xem tiến trình đơn', '*Nhận email theo từng mốc', '*Xem lịch phỏng vấn', '*Vào phòng chờ', '*Gọi video, chia sẻ màn hình', 'Chọn chủ đề phỏng vấn thử', '*Trả lời câu hỏi từ ngân hàng'] },
]);
D['uc-nha-tuyen-dung'] = () => useCases('Nghiệp vụ nhà tuyển dụng', [
  { actor: 'Nhà tuyển dụng', items: ['Tạo tin từ JD', 'Đăng, đóng tin', 'Chuyển vòng trên Kanban', '*Áp dụng hoặc bỏ qua gợi ý', 'Chấm một CV bằng AI', '*Chấm hàng loạt, xuất CSV', '*Duyệt, sửa điểm AI', '*So sánh 2–4 ứng viên', '*Đặt, đổi lịch phỏng vấn', '*Cho ứng viên vào phòng', '*Nộp phiếu đánh giá', '*Viết ghi chú nội bộ', '*Xem phễu tuyển dụng', '*Nhờ AI giải thích gợi ý'] },
]);
D['uc-quan-tri'] = () => useCases('Quản trị', [
  { actor: 'Quản trị tổ chức', items: ['*Quản lý phòng ban', '*Tạo tài khoản nhà tuyển dụng', '*Cấu hình trọng số và ngưỡng', '*Xem chi phí AI của tổ chức'] },
  { actor: 'Quản trị hệ thống', items: ['*Quản lý tổ chức', 'Quản lý người dùng', 'Danh mục ngành, kỹ năng', 'Chủ đề phỏng vấn', '*Ngân hàng câu hỏi', '*Nhập giá model AI', 'Xem nhật ký AI', '*Nạp lại embedding còn thiếu'] },
]);

D['ac-tuyen-dung'] = () => {
  const W = 1000;
  const H = 960;
  const [A, S, R] = [173, 500, 827];
  const r = (cx, y, s, o) => box(cx - 125, y, 250, 52, s, { size: 14, rx: 22, ...o });
  let b = lanes(['Ứng viên', 'Hệ thống', 'Nhà tuyển dụng'], W, H);
  b += start(A, 66) + line([[A, 76], [A, 96]]) + r(A, 96, 'Chọn CV đã xác nhận,\nnộp đơn');
  b += line([[A + 125, 122], [S - 125, 122]]) + r(S, 96, 'Tạo đơn "applied",\ngửi email xác nhận');
  b += line([[S + 125, 122], [R - 125, 122]]) + r(R, 96, 'Chuyển đơn sang "screening"');
  b += line([[R, 148], [R, 206], [S + 125, 206]]) + r(S, 180, 'Chấm CV trong queue\n(khớp kỹ năng + LLM)', { bg: GREEN });
  b += line([[S, 232], [S, 290], [R - 125, 290]]) + r(R, 264, 'Xem gợi ý, duyệt\nhoặc sửa điểm', { bg: GREEN });
  b += line([[R, 316], [R, 350]]) + diamond(R, 390, 'Mời\nphỏng vấn?');
  b += line([[R, 430], [R, 480]], { label: 'Có', at: [R + 22, 452] }) + r(R, 480, 'Đặt lịch online\nhoặc trực tiếp');
  b += line([[R - 125, 506], [S + 125, 506]]) + r(S, 480, 'Gửi email có giờ,\nhẹn nhắc lịch');
  b += line([[S - 125, 506], [A + 125, 506]]) + r(A, 480, 'Xem lịch,\nvào phòng phỏng vấn');
  b += line([[A, 532], [A, 596], [R - 125, 596]]) + r(R, 570, 'Phỏng vấn,\nnộp phiếu đánh giá', { bg: GREEN });
  b += line([[R, 622], [R, 656]]) + diamond(R, 696, 'Gửi offer?');
  b += line([[R, 736], [R, 786]], { label: 'Có', at: [R + 22, 758] }) + r(R, 786, 'Chuyển "offer",\nrồi "hired"');
  b += line([[R - 110, 390], [S - 145, 390], [S - 145, 706], [S - 125, 706]], { label: 'Không', at: [660, 380] });
  b += line([[R - 110, 696], [S + 125, 696]], { label: 'Không', at: [670, 686] });
  b += r(S, 680, 'Ghi "rejected", hủy lịch\nsắp tới, gửi email');
  b += line([[R - 125, 812], [S + 125, 812]]) + r(S, 786, 'Ghi lịch sử,\ngửi email kết quả') + line([[S, 732], [S, 786]]);
  b += line([[S - 125, 812], [A + 125, 812]]) + r(A, 786, 'Nhận kết quả,\nxem tiến trình đơn') + line([[A, 838], [A, 890]]) + end(A, 904);
  return svg(W, H, b);
};

D['ac-sang-loc'] = () => {
  const C = 330;
  const r = (cx, y, s, o = {}) => box(cx - (o.w ?? 320) / 2, y, o.w ?? 320, 54, s, { size: 14, rx: 22, ...o });
  let b = start(C, 25) + line([[C, 35], [C, 55]]) + r(C, 55, 'Nhận job từ queue cv-screening');
  b += line([[C, 109], [C, 135]]) + diamond(C, 175, 'Embedding\ndùng được?');
  b += line([[C + 110, 175], [640, 175]], { label: 'Không', at: [505, 165] }) + r(770, 148, 'Chế độ "none":\nchấm như trước khi có RAG', { w: 260 });
  b += line([[C, 215], [C, 255]], { label: 'Có', at: [C + 22, 232] }) + r(C, 255, 'Khớp kỹ năng: so alias trước,\nso vector sau (ngưỡng 0,85)', { bg: GREEN });
  b += line([[C, 309], [C, 335]]) + diamond(C, 375, 'Tin có từ 3 CV\nđã duyệt?');
  b += line([[C + 110, 375], [640, 375]], { label: 'Không', at: [505, 365] }) + r(770, 348, 'Chế độ "skills"', { w: 260, bg: GREEN });
  b += line([[C, 415], [C, 455]], { label: 'Có', at: [C + 22, 432] }) + r(C, 455, 'Chế độ "skills_anchors": lấy 3 CV\nđã duyệt gần nhất làm mốc', { bg: GREEN });
  b += line([[C, 509], [C, 545]]) + r(C, 545, 'LLM chấm kỹ năng,\nkinh nghiệm, học vấn');
  b += line([[900, 175], [960, 175], [960, 582], [C + 160, 582]]) + line([[770, 402], [770, 560], [C + 160, 560]]);
  b += line([[C, 599], [C, 630]]) + r(C, 630, 'Code tính điểm tổng theo trọng số,\nso với ngưỡng của tổ chức');
  b += line([[C, 684], [C, 715]]) + r(C, 715, 'Lưu kết quả, báo qua Socket.IO;\ntrạng thái đơn giữ nguyên');
  b += line([[C, 769], [C, 800]]) + r(C, 800, 'Nhà tuyển dụng duyệt hoặc sửa điểm,\nghi lý do khi sửa', { bg: GREEN });
  b += line([[C, 854], [C, 880]]) + end(C, 894);
  return svg(1000, 920, b);
};

D['trang-thai-don'] = () => {
  let b = line([[20, 90], [60, 90]]) + start(16, 90);
  [['applied', 'Ứng tuyển'], ['screening', 'Sàng lọc'], ['interview', 'Phỏng vấn'], ['offer', 'Offer'], ['hired', 'Đã tuyển']].forEach(([k, v], i) => {
    const x = 60 + i * 190;
    b += box(x, 60, 130, 60, `${v}\n(${k})`, { rx: 20, size: 14, bg: i === 4 ? GREEN : BLUE });
    if (i < 4) b += line([[x + 130, 90], [x + 190, 90]]) + line([[x + 65, 120], [x + 65, 190]]);
  });
  b += box(60, 190, 700, 54, 'Từ chối (rejected): hủy mọi lịch phỏng vấn sắp tới, gửi một email', { rx: 20, size: 14, bg: '#fee2e2' });
  b += text(500, 285, 'Ứng viên rút đơn thì đơn chuyển sang "cancelled". Nhà tuyển dụng hoàn tác được, chỉ về trạng thái đơn đã từng giữ.', { size: 13, italic: true });
  return svg(1000, 310, b);
};

D['sq-cham-cv'] = () => sequence(['Nhà tuyển dụng', 'API', 'Redis / BullMQ', 'Worker chấm CV', 'PostgreSQL\n+ pgvector', 'Nhà cung cấp\nAI'], [
  [0, 1, 'Yêu cầu chấm đơn'], [1, 4, 'Kiểm tổ chức, điều kiện chấm; ghi "pending"'], [1, 2, 'Thêm job'], [1, 0, 'Trả lời ngay', true],
  [2, 3, 'Giao job'], [3, 4, 'Đọc CV, tin,\ncấu hình'], [3, 5, 'Embed kỹ năng không trùng alias'], [5, 3, 'Vector', true],
  [3, 4, 'Tìm 3 CV đã\nduyệt gần nhất'], [4, 3, 'Mốc điểm', true],
  { over: [3, 5], note: 'Prompt: CV, JD, <skill_match>, <anchors>' }, [3, 5, 'Chấm CV'], [5, 3, 'Ba điểm thành phần, lý do', true],
  [3, 3, 'Tính điểm tổng, so ngưỡng'], [3, 4, 'Lưu kết quả, token'], [3, 0, 'Socket.IO: cv-screening:completed'],
  [0, 1, 'Duyệt hoặc\nsửa điểm'], [1, 4, 'Lưu điểm duyệt, người duyệt, lý do'],
]);
D['sq-phong-phong-van'] = () => sequence(['Ứng viên', 'Người phỏng vấn', 'API', 'PostgreSQL', 'LiveKit'], [
  [1, 2, 'POST /join'], [2, 3, 'Kiểm người tham gia,\nkhung giờ'], [2, 1, 'Token hết hạn\nlúc phòng đóng', true], [1, 4, 'Vào phòng bằng token'],
  [0, 2, 'POST /join'], [2, 3, 'Ghi giờ bắt đầu chờ'], [2, 0, 'Trạng thái "đang chờ", không có token', true], [2, 1, 'Socket.IO: ứng viên\nđang chờ'],
  [1, 2, 'Bấm "Cho vào"\n(POST /admit)'], [2, 3, 'Ghi giờ cho vào\n(chỉ lần đầu)'], [2, 0, 'Socket.IO: đã được cho vào'],
  { over: [0, 2], note: 'Ứng viên cũng tự hỏi lại mỗi 20 giây,\nphòng khi mất kết nối socket' },
  [0, 2, 'POST /join lần nữa'], [2, 0, 'Token', true], [0, 4, 'Vào phòng bằng token'], { over: [0, 4], note: 'Hai bên gọi video qua LiveKit (WebRTC)' },
]);
D['sq-copilot'] = () => sequence(['Nhà tuyển dụng', 'Web (Kanban)', 'API co-pilot', 'PostgreSQL', 'LLM'], [
  [0, 1, 'Mở bảng Kanban'], [1, 2, 'Lấy gợi ý của tin'], [2, 3, 'Đọc trạng thái, điểm,\nlịch, đánh giá'], [2, 2, 'Chạy bảng luật, tạo key'], [2, 1, 'Gợi ý, lý do, key', true],
  [0, 1, 'Bấm "AI giải thích"\n(tùy chọn)'], [1, 2, 'POST /explain'], [2, 4, 'Diễn đạt các dữ kiện luật đã chốt'], [4, 2, '2–4 câu', true], [2, 1, 'Lời giải thích', true],
  [0, 1, 'Bấm "Áp dụng"'], [1, 2, 'POST /apply kèm key'], [2, 3, 'Tính lại gợi ý'],
  { over: [1, 3], note: 'Key khác: trả 409, không đổi gì' }, [2, 3, 'Đổi trạng thái, ghi\ncopilot_decisions'], [2, 1, 'Thành công', true],
]);
D['sq-email'] = () => sequence(['Nhà tuyển dụng', 'API', 'PostgreSQL', 'BullMQ', 'Worker email', 'SMTP'], [
  [0, 1, 'Đổi trạng thái đơn'], [1, 2, 'Transaction: đổi\ntrạng thái, lịch sử,\nhủy lịch nếu từ chối'], [1, 2, 'Thêm dòng email\n"pending"'], [1, 3, 'Thêm job, jobId = id của dòng'], [1, 0, 'Thành công', true],
  [3, 4, 'Giao job'], [4, 2, 'Đọc dòng email'], { over: [2, 4], note: 'Dòng đã "sent" thì bỏ qua,\nnên chạy lại không gửi trùng' },
  [4, 5, 'Gửi email'], [5, 4, 'Kết quả', true], [4, 2, 'Ghi sent, hoặc failed sau 3 lần'],
]);
D['sq-phong-van-thu'] = () => sequence(['Ứng viên', 'API / Gateway', 'BullMQ worker', 'PostgreSQL\n+ pgvector', 'Nhà cung cấp AI'], [
  [0, 1, 'Chọn chủ đề, độ khó'], [1, 2, 'Job tạo câu hỏi'], [2, 4, 'Embed chủ đề và bối cảnh ứng viên'], [2, 3, '25 câu gần nhất, cùng\nchủ đề và độ khó'], [3, 2, 'Câu từ ngân hàng', true],
  [2, 4, 'Chọn 10 câu, viết thêm nếu thiếu'], [4, 2, 'Danh sách câu hỏi', true], [2, 2, 'Đối chiếu id với ngân hàng'], [2, 3, 'Lưu 10 câu và nguồn'], [2, 0, 'Socket.IO: câu 1'],
  { over: [0, 4], note: 'Lặp cho từng câu' }, [0, 1, 'Câu trả lời'], [1, 4, 'Có cần hỏi thêm không?'], [1, 2, 'Job chấm câu vừa\ntrả lời'], [1, 0, 'Câu hỏi thêm\nhoặc câu kế tiếp', true],
  [2, 4, 'Tổng hợp sau câu 10'], [2, 3, 'Lưu kết quả'], [2, 0, 'Socket.IO: session:completed'],
]);

D['rag'] = () => {
  const row = (y, items, bg) => items.map((s, i) => {
    const x = 20 + i * 198;
    return box(x, y, 168, 70, s, { size: 13, bg: bg[i] }) + (i < items.length - 1 ? line([[x + 168, y + 35], [x + 198, y + 35]]) : '');
  }).join('');
  let b = text(20, 24, 'Lúc lập chỉ mục (chạy ngầm, mỗi dòng một lần)', { anchor: 'start', bold: true });
  b += row(45, ['Kỹ năng, CV đã\nbóc tách, câu hỏi', 'Ghép thành\nđoạn văn bản', 'Queue embedding', 'text-embedding-3-small\n1.536 chiều', 'Cột vector(1536)\ntrong PostgreSQL'], ['#f1f5f9', '', YELLOW, PURPLE, GREEN]);
  b += text(20, 166, 'Lúc truy vấn (mỗi lần chấm CV hoặc tạo buổi phỏng vấn thử)', { anchor: 'start', bold: true });
  b += row(190, ['CV cần chấm, hoặc\nchủ đề phỏng vấn', 'Retrieval: lọc theo tin,\nchủ đề; sắp theo\ncosine', 'Augmented: dán\nkết quả vào prompt', 'Generation: LLM trả\nkết quả dạng JSON', 'Code kiểm lại,\ntính điểm, lưu'], ['#f1f5f9', GREEN, GREEN, PURPLE, '']);
  b += line([[896, 115], [896, 142], [560, 142], [560, 182], [320, 182], [320, 190]], { dash: true });
  return svg(1000, 280, b);
};

D['erd-tuyen-dung'] = () => erd(190, [
  ['organizations', 20, 20, ['PK organization_id', 'name', 'slug (UNIQUE)'], true],
  ['departments', 270, 20, ['PK department_id', 'FK organization_id', 'name'], false],
  ['recruiters', 520, 20, ['PK recruiter_id', 'FK user_id', 'FK department_id', 'FK organization_id'], false],
  ['users', 770, 20, ['PK user_id', 'email (UNIQUE)', 'role, status', 'FK organization_id'], false],
  ['job_posting_skills', 20, 220, ['PK id', 'FK job_id', 'FK skill_id', 'is_required'], false],
  ['job_postings', 270, 220, ['PK job_id', 'FK department_id', 'FK created_by', 'title, status', 'salary_min, salary_max'], false],
  ['applications', 520, 220, ['PK application_id', 'FK job_id', 'FK candidate_id', 'FK cv_id', 'status'], false],
  ['candidates', 770, 220, ['PK candidate_id', 'FK user_id'], false],
  ['skills', 20, 420, ['PK skill_id', 'name (UNIQUE)', 'synonyms', 'embedding vector(1536)'], false],
  ['application_history', 270, 420, ['PK history_id', 'FK application_id', 'from_status, to_status', 'changed_at'], false],
  ['cv_screenings', 520, 420, ['PK screening_id', 'FK application_id', 'FK config_id', 'điểm AI, điểm duyệt', 'rag_mode'], false],
  ['cvs', 770, 420, ['PK cv_id', 'FK candidate_id', 'parsing_status'], false],
  ['ai_configs', 520, 620, ['PK config_id', 'FK organization_id', 'trọng số, ngưỡng'], false],
  ['cv_parsed_data', 770, 620, ['PK parsed_id', 'FK cv_id', 'skills, experience', 'embedding vector(1536)'], false],
], [
  ['organizations', 'r', 'departments', 'l'], ['departments', 'r', 'recruiters', 'l'], ['users', 'l', 'recruiters', 'r', undefined, 0, 0, '1'],
  ['departments', 'b', 'job_postings', 't'], ['job_postings', 'l', 'job_posting_skills', 'r'], ['skills', 't', 'job_posting_skills', 'b'],
  ['job_postings', 'r', 'applications', 'l'], ['candidates', 'l', 'applications', 'r'], ['users', 'b', 'candidates', 't', undefined, 0, 0, '1'],
  ['applications', 'l', 'application_history', 't', [[490, 310], [490, 390], [365, 390]], 28], ['applications', 'b', 'cv_screenings', 't', undefined, 0, 0, '1'],
  ['candidates', 'b', 'cvs', 't'], ['cvs', 'b', 'cv_parsed_data', 't', undefined, 0, 0, '1'], ['ai_configs', 't', 'cv_screenings', 'b'],
], 980, 745);

D['erd-phong-van-ai'] = () => erd(200, [
  ['applications', 20, 220, ['PK application_id', 'status'], false],
  ['interview_schedules', 270, 20, ['PK interview_id', 'FK application_id', 'FK interviewer_id', 'start_at, duration_minutes', 'candidate_waiting_at', 'candidate_admitted_at'], false],
  ['interview_scorecards', 530, 20, ['PK id', 'FK interview_id (UNIQUE)', 'FK author_id', 'bốn điểm 1–5', 'recommendation'], true],
  ['application_notes', 270, 220, ['PK id', 'FK application_id', 'FK author_id', 'body'], true],
  ['email_notifications', 530, 220, ['PK id', 'FK application_id', 'FK recipient_user_id', 'type, status', 'payload'], true],
  ['copilot_decisions', 780, 220, ['PK id', 'FK application_id', 'rule_id, suggestion_key', 'decision'], true],
  ['interview_topics', 20, 440, ['PK topic_id', 'name'], false],
  ['interview_questions', 270, 440, ['PK question_id', 'FK topic_id', 'difficulty, question_text', 'expected_points', 'embedding vector(1536)'], true],
  ['interview_sessions', 270, 610, ['PK session_id', 'FK candidate_id', 'FK topic_id', 'status'], false],
  ['interview_qnas', 530, 440, ['PK qna_id', 'FK session_id', 'FK bank_question_id', 'source', 'correctness_score'], false],
  ['interview_results', 530, 610, ['PK result_id', 'FK session_id (UNIQUE)', 'overall_score'], false],
  ['ai_usage_logs', 780, 440, ['PK log_id', 'FK organization_id', 'model_name', 'prompt_tokens', 'completion_tokens'], false],
  ['ai_model_prices', 780, 610, ['PK model_name', 'input_usd_per_million', 'output_usd_per_million'], true],
], [
  ['applications', 't', 'interview_schedules', 'l'], ['interview_schedules', 'r', 'interview_scorecards', 'l', undefined, 0, 0, '1'], ['applications', 'r', 'application_notes', 'l'],
  ['applications', 'b', 'email_notifications', 'b', [[120, 375], [630, 375]]], ['applications', 'b', 'copilot_decisions', 'b', [[150, 395], [880, 395]], 30],
  ['interview_topics', 'r', 'interview_questions', 'l'], ['interview_topics', 'b', 'interview_sessions', 'l'], ['interview_questions', 'r', 'interview_qnas', 'l'],
  ['interview_sessions', 'r', 'interview_qnas', 'l', [[500, 653], [500, 527]], -10, 25], ['interview_sessions', 'r', 'interview_results', 'l', undefined, 15, 0, '1'],
], 1000, 740);

const only = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const [name, draw] of Object.entries(D)) {
  if (only.length && !only.includes(name)) continue;
  const s = draw();
  const [, w, h] = s.match(/width="([\d.]+)" height="([\d.]+)"/);
  await page.setViewportSize({ width: +w, height: Math.ceil(+h) });
  await page.setContent(`<body style="margin:0">${s}</body>`);
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, OUT)) });
  console.log(name, w, h);
}
await browser.close();
