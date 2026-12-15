// GĐ4 — online interview room (two browsers side by side), AI co-pilot, dashboard and AI cost. CHECKLIST.md 4.1–4.18.
import { CANDIDATES, LAM_SON, PASSWORD, demoId } from '../demo/data.mjs';
import { ADMIN, Recorder, WEB, pause, say, sql, step, type } from './lib.mjs';
import { sideBySide } from './side-by-side.mjs';

const R = LAM_SON.recruiters;
const ROOM = demoId('interview:tungRoom');
const both = (a, b, text, ms) => Promise.all([step(a, text, ms), step(b, text, ms)]);

async function recordRoom(browser) {
  // The room opens 15 minutes before and closes 30 minutes after the interview: start it 5 minutes ago.
  await sql(`UPDATE interview_schedules SET start_at = (now() AT TIME ZONE 'UTC') - interval '5 minutes', status = 'scheduled',
             candidate_waiting_at = NULL, candidate_admitted_at = NULL, online_meeting_link = $2 WHERE interview_id = $1`,
  [ROOM, `${WEB}/interview-room/${ROOM}`]);
  const left = new Recorder(browser, 'gd4-phong-nguoi-phong-van');
  const right = new Recorder(browser, 'gd4-phong-ung-vien');
  const [r, c] = await Promise.all([
    left.staff('recruiter', R.thu.email, PASSWORD),
    right.candidate(CANDIDATES.tung.email, PASSWORD),
  ]);
  await r.waitForURL(/\/dashboard$/);
  await both(r, c, 'Giai đoạn 4 — Phỏng vấn trực tuyến ngay trong hệ thống (trái: người phỏng vấn · phải: ứng viên)', 4500);

  await r.goto(`/interview-room/${ROOM}`);
  await step(r, 'Chị Minh Thư vào phòng: kiểm tra camera, micro; góc phải ghi giờ phòng đóng');
  await r.getByRole('button', { name: 'Vào phòng', exact: true }).click();
  await r.getByText(R.thu.name).first().waitFor({ timeout: 30_000 });
  await step(r, 'Người phỏng vấn đã vào phòng');

  await c.goto('/my-interviews');
  await say(c, 'Anh Bùi Văn Tùng mở lịch phỏng vấn và bấm vào phòng');
  await c.getByRole('link', { name: 'Vào phòng phỏng vấn' }).click();
  await c.getByRole('heading', { name: 'Đang chờ người phỏng vấn cho vào' }).waitFor();
  await step(c, 'Ứng viên ở phòng chờ — chưa vào được phòng họp khi chưa được cho phép', 4000);

  await r.getByText(`${CANDIDATES.tung.name} đang chờ từ`).waitFor({ timeout: 25_000 });
  await step(r, 'Người phỏng vấn thấy ngay ứng viên đang chờ', 3500);
  await r.getByRole('button', { name: 'Cho vào', exact: true }).click();
  await step(r, 'Bấm "Cho vào"');

  await c.getByRole('button', { name: 'Vào phòng', exact: true }).waitFor({ timeout: 25_000 });
  await step(c, 'Màn hình ứng viên tự chuyển sang bước kiểm tra thiết bị');
  await c.getByRole('button', { name: 'Vào phòng', exact: true }).click();
  await Promise.all([
    c.getByText(R.thu.name).first().waitFor({ timeout: 30_000 }),
    r.getByText(CANDIDATES.tung.name).first().waitFor({ timeout: 30_000 }),
  ]);
  await both(r, c, 'Hai bên thấy hình và tên nhau (bản demo dùng camera giả của trình duyệt)', 5000);

  await r.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await c.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await type(r.getByRole('textbox', { name: 'Tin nhắn' }), 'Chào anh Tùng, anh nghe rõ không ạ?');
  await r.getByRole('button', { name: 'Gửi', exact: true }).click();
  await c.getByText('Chào anh Tùng, anh nghe rõ không ạ?').waitFor({ timeout: 15_000 });
  await type(c.getByRole('textbox', { name: 'Tin nhắn' }), 'Em nghe rõ ạ, em sẵn sàng rồi.');
  await c.getByRole('button', { name: 'Gửi', exact: true }).click();
  await r.getByText('Em nghe rõ ạ, em sẵn sàng rồi.').waitFor({ timeout: 15_000 });
  await both(r, c, 'Trò chuyện trong phòng, mọi nút điều khiển bằng tiếng Việt', 4500);

  await c.getByRole('button', { name: 'Rời phòng', exact: true }).click();
  await c.waitForURL(/\/my-interviews$/, { timeout: 15_000 });
  await step(c, 'Kết thúc: ứng viên rời phòng, quay về lịch phỏng vấn của mình');
  await r.getByRole('button', { name: 'Rời phòng', exact: true }).click();
  await r.waitForURL(/\/interviews$/, { timeout: 15_000 });
  await step(r, 'Người phỏng vấn quay về lịch phỏng vấn', 3000);

  const [a, b] = await Promise.all([left.finish(), right.finish()]);
  return sideBySide(a, b, 'gd4-phong-phong-van');
}

async function recordCopilotAndDashboard(browser) {
  const rec = new Recorder(browser, 'gd4-copilot-dashboard');
  const ml = demoId('job:mlEngineer');
  const card = (page, name) => page.locator('div.group').filter({ hasText: name }).last();

  let page = await rec.candidate(CANDIDATES.huong.email, PASSWORD);
  await step(page, 'Giai đoạn 4 — AI co-pilot, thống kê tuyển dụng và chi phí AI', 4500);
  await page.goto(`/interview-room/${ROOM}`);
  await step(page, 'Người không thuộc buổi phỏng vấn mở đường dẫn phòng → bị từ chối', 4500);

  page = await rec.staff('recruiter', R.nam.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto(`/jobs/${ml}/kanban`);
  await step(page, 'Tin Machine Learning Engineer: hai hồ sơ đạt 73 điểm, vượt ngưỡng 60 → co-pilot gợi ý "Mời phỏng vấn"', 5000);
  await card(page, CANDIDATES.khoa.name).getByRole('button', { name: /Gợi ý/ }).click();
  await step(page, 'Co-pilot nêu lý do và nhắc: người tuyển dụng quyết định, gợi ý không tự thực hiện', 4500);
  await page.getByRole('button', { name: 'AI giải thích', exact: true }).click();
  await page.getByRole('dialog').getByRole('alert').or(page.getByRole('dialog').getByLabel('Giải thích của AI')).first()
    .waitFor({ timeout: 20_000 });
  await step(page, 'Bản demo không kết nối AI thật nên hệ thống báo chưa tạo được giải thích', 4000);
  await page.getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await pause(page, 2500);
  await step(page, `${CANDIDATES.khoa.name} chuyển sang Phỏng vấn; gợi ý tiếp theo: "Đặt lịch phỏng vấn"`, 4500);
  await card(page, CANDIDATES.thao.name).getByRole('button', { name: /Gợi ý/ }).click();
  await page.getByRole('button', { name: 'Bỏ qua', exact: true }).click();
  await pause(page, 1500);
  await page.reload();
  await step(page, 'Gợi ý đã bỏ qua không hiện lại sau khi tải lại trang', 4000);

  await page.goto(`/jobs/${demoId('job:backend')}/kanban`);
  await step(page, 'Anh Nam (Khối Dữ liệu & AI) mở Kanban của Khối Kỹ thuật → không có quyền, trang không tồn tại', 4500);

  page = await rec.staff('recruiter', R.thu.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  const jobFilter = page.locator('main select').filter({ has: page.locator('option', { hasText: 'Senior Backend' }) });
  await jobFilter.selectOption(await jobFilter.locator('option', { hasText: 'Senior Backend' }).getAttribute('value'));
  await pause(page, 2500);
  await step(page, 'Bảng điều khiển của chị Minh Thư, lọc theo tin Senior Backend Engineer', 4000);
  await page.getByText('Phễu tuyển dụng').scrollIntoViewIfNeeded();
  await step(page, 'Phễu tuyển dụng: số hồ sơ qua từng vòng và tỉ lệ chuyển đổi; thời gian trung bình ở mỗi vòng', 5000);

  page = await rec.staff('org_admin', LAM_SON.orgAdmin.email, PASSWORD);
  await page.waitForURL(/\/department-management$/);
  await page.goto('/dashboard');
  await page.getByText('Chi phí AI').first().scrollIntoViewIfNeeded();
  await step(page, 'Anh Quốc Bảo (quản trị Lam Sơn) xem chi phí AI theo tác vụ; model embedding chưa có giá nên chưa tính được tổng', 5500);

  page = await rec.staff('admin', ADMIN.email, ADMIN.password);
  await page.waitForURL(/\/dashboard$/);
  await page.goto('/ai-usage-logs');
  const model = 'text-embedding-3-small';
  const inputs = page.locator(`input[form="price-${model}"]`);
  const saveButton = page.locator(`form#price-${model} button`);
  await inputs.first().scrollIntoViewIfNeeded();
  await say(page, 'Quản trị hệ thống nhập giá cho model embedding (USD / 1 triệu token)');
  await type(inputs.nth(0), '-0.02');
  await type(inputs.nth(1), '0');
  await saveButton.click();
  await step(page, 'Giá âm bị từ chối; các ô giữ nguyên giá vừa nhập để sửa', 4500);
  await type(inputs.nth(0), '0.02');
  await saveButton.click();
  await step(page, 'Lưu giá thành công', 3500);

  page = await rec.staff('org_admin', LAM_SON.orgAdmin.email, PASSWORD);
  await page.waitForURL(/\/department-management$/);
  await page.goto('/dashboard');
  await page.getByText('Chi phí AI').first().scrollIntoViewIfNeeded();
  await step(page, 'Chi phí AI tháng này đã tính được đầy đủ cho từng tác vụ', 5500);

  return rec.finish();
}

export async function recordGd4(browser) {
  return [await recordRoom(browser), await recordCopilotAndDashboard(browser)];
}
