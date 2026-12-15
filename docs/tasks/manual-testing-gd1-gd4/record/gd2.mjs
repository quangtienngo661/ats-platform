// GĐ2 — the recruitment flow, the candidate's side and the automatic emails. CHECKLIST.md 2.1–2.22.
import { CANDIDATES, JOBS, LAM_SON, PASSWORD, appId, demoId } from '../demo/data.mjs';
import { Recorder, pause, say, showMailbox, step, type } from './lib.mjs';

const R = LAM_SON.recruiters;
const card = (page, name) => page.locator('div.group').filter({ hasText: name }).last();
const rowOf = (page, name) => page.getByRole('row').filter({ hasText: name });

async function dragCardToColumn(page, name, column) {
  const from = await card(page, name).boundingBox();
  const to = await page.getByRole('region', { name: column }).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + 24);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + 34, { steps: 6 });
  await page.mouse.move(to.x + to.width / 2, to.y + 160, { steps: 30 });
  await page.mouse.up();
}

/** Tomorrow in Vietnam time, as the date input wants it. */
function tomorrowVn() {
  const d = new Date(Date.now() + 7 * 3_600_000 + 86_400_000);
  return d.toISOString().slice(0, 10);
}

export async function recordGd2(browser) {
  const rec = new Recorder(browser, 'gd2');
  const backend = demoId('job:backend');
  const frontend = demoId('job:frontend');
  const qa = demoId('job:qa');

  // Public job search
  let page = await rec.guest('/job-postings');
  await step(page, 'Giai đoạn 2 — Quy trình tuyển dụng, phía ứng viên và email tự động', 4500);
  await step(page, 'Trang tìm việc công khai: 5 tin đang tuyển; tin nháp "DevOps Engineer" không hiện');
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await type(page.getByPlaceholder('Từ'), '36.000.000');
  await page.getByPlaceholder('Từ').press('Enter');
  await step(page, 'Lọc lương từ 36 triệu: còn Senior Backend, Data Engineer, Machine Learning Engineer', 4000);
  await type(page.getByPlaceholder('Từ'), '50.000.000');
  await type(page.getByPlaceholder('Đến'), '30.000.000');
  await page.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await step(page, 'Nhập mức tối thiểu lớn hơn tối đa → báo lỗi ngay, danh sách giữ nguyên');
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await pause(page);
  const python = page.getByRole('button', { name: 'Python', exact: true });
  if (!(await python.isVisible())) await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await python.click();
  await step(page, 'Lọc theo kỹ năng Python: Data Engineer và Machine Learning Engineer', 4000);
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await pause(page);

  // Interview schedule
  page = await rec.staff('recruiter', R.thu.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto('/interviews');
  await say(page, 'Chị Minh Thư đặt lịch phỏng vấn trực tuyến cho anh Phạm Đức Anh');
  await page.getByRole('button', { name: 'Đặt phỏng vấn', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const who = dialog.locator('select').first();
  await who.selectOption(await who.locator('option', { hasText: CANDIDATES.ducanh.name }).getAttribute('value'));
  await dialog.locator('input[type=date]').fill(tomorrowVn());
  await dialog.locator('input[type=time]').fill('09:00');
  await dialog.locator('input[type=number]').fill('60');
  await dialog.locator('input[type=radio][value=online]').check({ force: true });
  await step(page, 'Để trống đường dẫn họp → hệ thống dùng phòng phỏng vấn trực tuyến có sẵn');
  await dialog.getByRole('button', { name: 'Đặt lịch', exact: true }).click();
  await step(page, 'Đặt lịch thành công, lịch hiện trên tuần làm việc');
  const invite = 'Ứng viên nhận email: giờ Việt Nam, hình thức trực tuyến, đường dẫn vào phòng';
  await showMailbox(page, CANDIDATES.ducanh.email, { open: true, caption: invite });
  await step(page, invite, 4500);

  page = await rec.candidate(CANDIDATES.ducanh.email, PASSWORD);
  await page.goto('/my-interviews');
  await step(page, 'Phía ứng viên: lịch 09:00, phòng mở trước 15 phút, chỉ hiện tên người phỏng vấn', 4000);
  await page.goto('/my-applications');
  await step(page, 'Đơn của tôi: trạng thái từng đơn và điểm AI');
  await page.getByRole('link', { name: 'Xem tiến trình' }).first().click()
    .catch(() => page.getByRole('button', { name: 'Xem tiến trình' }).first().click());
  await step(page, 'Tiến trình đơn: Đã nộp → Sàng lọc → Phỏng vấn', 4000);

  // Evaluation (SP1)
  page = await rec.staff('recruiter', R.thu.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto(`/jobs/${backend}/candidates/${appId('lan', 'backend')}?tab=evaluation`);
  await say(page, 'Sau buổi phỏng vấn hôm qua, chị Minh Thư nhập đánh giá cho chị Hoàng Thị Lan');
  await page.getByRole('button', { name: 'Nộp đánh giá', exact: true }).click();
  const submit = page.getByRole('button', { name: 'Nộp đánh giá', exact: true }).last();
  await submit.scrollIntoViewIfNeeded();
  await step(page, 'Chưa chấm đủ các tiêu chí thì chưa nộp được');
  const radios = page.locator('main input[type=radio]');
  for (const i of [4, 8, 14, 18]) await radios.nth(i).check({ force: true });
  await page.locator('main select').last().selectOption({ index: 4 });
  await type(page.locator('main textarea'), 'Nắm chắc Spring Boot và Kafka, thiết kế hệ thống thanh toán rõ ràng. Đề xuất vào vòng offer.');
  await step(page, 'Chấm 4 tiêu chí, chọn khuyến nghị và ghi nhận xét');
  await submit.click();
  await step(page, 'Đánh giá đã lưu; chỉ người nhập mới có nút sửa', 4000);

  page = await rec.staff('recruiter', R.huy.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto(`/jobs/${backend}/candidates/${appId('lan', 'backend')}?tab=evaluation`);
  await step(page, 'Anh Gia Huy cùng khối xem được đánh giá ở chế độ chỉ đọc', 4000);
  await page.goto(`/jobs/${backend}/candidates`);
  for (const name of [CANDIDATES.lan.name, CANDIDATES.ducanh.name, CANDIDATES.tung.name]) {
    await rowOf(page, name).locator('input[type=checkbox]').check();
  }
  await say(page, 'So sánh ba ứng viên đang ở vòng phỏng vấn');
  await page.getByRole('button', { name: 'So sánh', exact: true }).click();
  await step(page, 'Bảng so sánh: điểm AI từng tiêu chí, kỹ năng khớp/thiếu và điểm đánh giá phỏng vấn', 5000);

  // Bulk screening (SP2)
  page = await rec.staff('recruiter', R.thu.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto(`/jobs/${frontend}/candidates`);
  await step(page, `Tin "${JOBS.frontend.title}": đếm đơn theo từng vòng, ở dạng danh sách`, 4000);
  for (const name of [CANDIDATES.vy.name, CANDIDATES.giabao.name, CANDIDATES.tam.name]) {
    await rowOf(page, name).locator('input[type=checkbox]').check();
  }
  await say(page, 'Chọn 3 hồ sơ chưa chấm và chấm CV hàng loạt bằng AI');
  await page.locator('main button').filter({ hasText: /^Chấm AI/ }).first().click();
  await pause(page);
  await page.getByRole('button', { name: 'Bắt đầu chấm', exact: true }).click();
  await step(page, 'Ba hồ sơ đã vào hàng đợi chấm; kết quả trả về khi AI xử lý xong', 4000);
  await page.keyboard.press('Escape');
  await page.goto(`/jobs/${frontend}/kanban`);
  await step(page, 'Cùng dữ liệu ở dạng Kanban theo vòng tuyển dụng', 4000);

  // Emails (SP3)
  page = await rec.candidate(CANDIDATES.huong.email, PASSWORD);
  await page.goto(`/job-postings/${qa}`);
  await say(page, 'Chị Ngô Thanh Hương ứng tuyển vị trí QA Automation Engineer');
  await page.getByRole('button', { name: 'Ứng tuyển ngay' }).first().click();
  await page.getByRole('dialog').getByRole('radio').first().check().catch(() => {});
  await pause(page);
  await page.getByRole('button', { name: 'Nộp đơn ứng tuyển', exact: true }).click();
  await page.waitForURL(/\/my-applications/);
  await step(page, 'Nộp đơn thành công');
  const received = 'Email xác nhận đã nhận đơn gửi tới ứng viên';
  await showMailbox(page, CANDIDATES.huong.email, { open: true, caption: received });
  await step(page, received, 4000);

  page = await rec.staff('recruiter', R.maianh.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto(`/jobs/${qa}/kanban`);
  await card(page, CANDIDATES.huong.name).getByRole('button', { name: /Gợi ý/ }).click();
  await step(page, 'Chị Mai Anh chuyển hồ sơ mới sang vòng Sàng lọc theo gợi ý của co-pilot');
  await page.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await pause(page, 2500);
  await say(page, 'Kéo thẻ sang cột Phỏng vấn');
  await dragCardToColumn(page, CANDIDATES.huong.name, 'Phỏng vấn');
  await pause(page, 2500);
  const moved = 'Sang Sàng lọc không gửi email; sang Phỏng vấn gửi thư mời phỏng vấn';
  await showMailbox(page, CANDIDATES.huong.email, { caption: moved });
  await step(page, moved, 4500);

  await page.goto(`/jobs/${qa}/kanban`);
  await say(page, 'Hồ sơ anh Phùng Minh Quân có điểm AI 52, dưới ngưỡng 60 → từ chối');
  await card(page, CANDIDATES.quan.name).getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('menuitem', { name: 'Chuyển sang vòng…' }).click();
  await page.getByRole('menuitem', { name: 'Từ chối', exact: true }).click();
  const reject = page.getByRole('dialog', { name: `Từ chối ${CANDIDATES.quan.name}?` });
  await step(page, 'Hệ thống hỏi xác nhận vì ứng viên sẽ nhận email ngay', 4000);
  await type(reject.getByRole('textbox', { name: 'Ghi chú nội bộ' }), 'Chưa có kinh nghiệm Playwright, có thể liên hệ lại sau 6 tháng.');
  await step(page, 'Ghi chú nội bộ chỉ đội tuyển dụng thấy, ứng viên không thấy');
  await reject.getByRole('button', { name: 'Từ chối', exact: true }).click();
  await pause(page, 2500);
  const result = 'Email kết quả gửi ứng viên: lời lẽ trung tính, không nêu lý do';
  await showMailbox(page, CANDIDATES.quan.email, { open: true, caption: result });
  await step(page, result, 5000);

  return rec.finish();
}
