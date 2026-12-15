// GĐ3 — a person reviews the AI score, the interview question bank, the AI scoring rule. CHECKLIST.md 3.1–3.8.
import { CANDIDATES, LAM_SON, PASSWORD, appId, demoId } from '../demo/data.mjs';
import { ADMIN, Recorder, pause, say, step, type } from './lib.mjs';

export async function recordGd3(browser) {
  const rec = new Recorder(browser, 'gd3');
  const job = demoId('job:dataEngineer');
  const vinh = CANDIDATES.vinh;

  let page = await rec.staff('recruiter', LAM_SON.recruiters.nam.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await step(page, 'Giai đoạn 3 — AI chấm CV, con người duyệt lại điểm; ngân hàng câu hỏi phỏng vấn', 4500);
  await page.goto(`/jobs/${job}/candidates/${appId('vinh', 'dataEngineer')}`);
  await step(page, `Anh Hoàng Nam mở hồ sơ ${vinh.name} (Data Engineer): AI chấm 73 điểm — kỹ năng 80, kinh nghiệm 70, học vấn 60`, 5000);
  await page.getByRole('button', { name: 'Duyệt điểm', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Duyệt điểm sàng lọc' });
  await say(page, 'Sau buổi trao đổi kỹ thuật, anh Nam nâng điểm kỹ năng lên 90');
  await type(dialog.getByRole('spinbutton', { name: 'Điểm kỹ năng sau duyệt' }), '90');
  await dialog.getByRole('button', { name: 'Lưu điểm duyệt', exact: true }).click();
  await step(page, 'Sửa điểm thì bắt buộc ghi lý do', 4000);
  await type(dialog.getByRole('textbox', { name: /Lý do/ }), 'Bài test Spark và Airflow làm tốt hơn mức thể hiện trong CV.');
  await dialog.getByRole('button', { name: 'Lưu điểm duyệt', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await step(page, 'Điểm sau duyệt 78 (= 0,5×90 + 0,3×70 + 0,2×60), có nhãn "Đã duyệt" và giữ lại điểm AI gốc', 5000);

  await page.goto(`/jobs/${job}/kanban`);
  await step(page, `Kanban: thẻ ${vinh.name} hiện 78 và "Đã duyệt"; ứng viên khác giữ điểm AI`, 4500);

  page = await rec.candidate(vinh.email, PASSWORD);
  await page.goto('/my-applications');
  await step(page, 'Ứng viên thấy điểm đã duyệt, không thấy ai duyệt hay lý do nội bộ', 4500);

  page = await rec.staff('admin', ADMIN.email, ADMIN.password);
  await page.waitForURL(/\/dashboard$/);
  await page.goto('/interview-topic-management');
  await say(page, 'Quản trị hệ thống xây ngân hàng câu hỏi cho phỏng vấn thử bằng AI');
  await page.getByRole('button', { name: 'Thêm chủ đề', exact: true }).click();
  await type(page.getByRole('dialog').locator('input[name=name]'), 'Data Engineering');
  await page.getByRole('button', { name: 'Tạo chủ đề', exact: true }).click();
  await pause(page, 2000);
  await page.getByRole('row').filter({ hasText: 'Data Engineering' }).getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('menuitem', { name: 'Câu hỏi', exact: true }).click();
  const bank = page.getByRole('dialog');
  await bank.locator('select').selectOption({ label: 'Trung bình' });
  await type(bank.locator('textarea').nth(0), 'Khi nào nên dùng Spark thay cho xử lý bằng SQL trên kho dữ liệu?');
  await type(bank.locator('textarea').nth(1), 'Dữ liệu vượt bộ nhớ một máy\nBiến đổi phức tạp, nhiều bước\nCân nhắc chi phí cụm');
  await step(page, 'Câu hỏi có độ khó và các ý mong đợi để AI chấm câu trả lời');
  await bank.getByRole('button', { name: 'Thêm câu hỏi', exact: true }).click();
  await step(page, 'Câu hỏi đã vào ngân hàng; phiên phỏng vấn thử sẽ ưu tiên lấy câu từ đây', 4000);
  await bank.locator('button', { hasText: /^Ẩn$/ }).first().click();
  await step(page, 'Câu hỏi chưa dùng có thể ẩn đi và hiện lại sau', 4000);
  await page.keyboard.press('Escape');

  await page.goto('/ai-usage-logs');
  await step(page, 'Nhật ký AI ghi lại mọi lần gọi AI: phân tích CV, chấm điểm, embedding, co-pilot', 4500);

  await page.goto('/ai-configuration');
  await page.getByText(/Từ \d+ điểm: AI gợi ý mời phỏng vấn/).first().scrollIntoViewIfNeeded();
  await step(page, 'Ngưỡng điểm: từ 60 điểm AI gợi ý mời phỏng vấn, dưới 60 gợi ý loại — quyết định cuối vẫn là của con người', 5500);

  return rec.finish();
}
