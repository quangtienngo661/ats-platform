// RAG in GĐ3 with real AI: skill matching by vector (a fitting and a non-fitting JD), reviewed screenings as
// scoring anchors, and the question bank in a mock interview. Needs the stack on real OpenAI keys, the RAG prep
// (job "Backend Engineer (Node.js/NestJS)", candidate tien.ngo@mail.demo, two reviewed Senior Backend screenings)
// and the two CVs at RAG_CV_DIR. Usage: node docs/tasks/manual-testing-gd1-gd4/record/record.mjs rag
import { LAM_SON, PASSWORD, appId, demoId } from '../demo/data.mjs';
import { Recorder, pause, say, sql, step } from './lib.mjs';

const CV_DIR = process.env.RAG_CV_DIR ?? 'C:/Users/Tien Ngo/Downloads';
const CV = { backend: 'NgoQuangTien_Backend_Resume_1', fullstack: 'NgoQuangTien_FullStack_Resume_1' };
const TIEN = { email: 'tien.ngo@mail.demo', name: 'Ngô Quang Tiến' };
const JOB = { node: demoId('job:nodeBackend'), ml: demoId('job:mlEngineer'), backend: demoId('job:backend') };

const card = (page) => page.locator('div.group').filter({ hasText: TIEN.name }).last();

async function screeningOf(jobId) {
  const rows = await sql(`SELECT s.status, s.rag_mode, s.overall_score, s.ai_recommendation, s.anchor_screening_ids
    FROM cv_screenings s JOIN applications a USING (application_id) JOIN candidates c USING (candidate_id)
    JOIN users u USING (user_id) WHERE u.email = $1 AND a.job_id = $2`, [TIEN.email, jobId]);
  return rows[0];
}

/** Wait (on screen) until the AI has scored the application, polling the database. */
async function waitForScreening(page, jobId) {
  for (let i = 0; i < 40; i++) {
    const s = await screeningOf(jobId);
    if (s?.status === 'completed' || s?.status === 'failed') return s;
    await page.waitForTimeout(3000);
  }
  throw new Error(`Screening for ${jobId} did not finish`);
}

/** Co-pilot on the Kanban card: move the application to Sàng lọc, then run the AI screening. */
async function screenWithCopilot(page, jobId) {
  await page.goto(`/jobs/${jobId}/kanban`);
  await card(page).waitFor({ timeout: 60_000 });
  await card(page).getByRole('button', { name: /Gợi ý/ }).click();
  await step(page, 'Co-pilot gợi ý chuyển đơn mới sang vòng Sàng lọc', 3000);
  await page.getByRole('dialog').getByRole('button', { name: 'Áp dụng', exact: true }).click();
  await pause(page, 2500);
  await card(page).getByRole('button', { name: /Gợi ý/ }).click();
  await step(page, 'Gợi ý tiếp theo: chạy sàng lọc AI', 3000);
  await page.getByRole('dialog').getByRole('button', { name: 'Chạy sàng lọc', exact: true }).click();
  await say(page, 'AI đang chấm CV: đối chiếu kỹ năng bằng vector rồi chấm điểm (khoảng 20 giây)');
  await waitForScreening(page, jobId);
}

async function openDetail(page, jobId) {
  await page.goto(`/jobs/${jobId}/candidates`);
  await page.getByRole('row').filter({ hasText: TIEN.name }).getByRole('link').first().click();
  await page.getByText('Gợi ý AI').first().waitFor({ timeout: 60_000 });
}

/** A plain evidence page: what the database recorded for this step (the UI does not show the RAG mode). */
async function evidence(page, title, headers, rows, note) {
  const cell = (v) => `<td>${v ?? '—'}</td>`;
  await page.setContent(`<!doctype html><meta charset="utf-8"><body style="font:16px/1.5 system-ui;margin:0;padding:70px 60px;background:#fafafa">
    <div style="position:fixed;left:50%;top:10px;transform:translateX(-50%);background:rgba(17,17,17,.9);color:#fff;font-weight:600;padding:9px 18px;border-radius:8px">${title}</div>
    <h2 style="margin:0 0 16px">Kết quả ghi trong database</h2>
    <table style="border-collapse:collapse;background:#fff;width:100%" border="1" cellpadding="10">
      <tr style="background:#f0f0f0">${headers.map((h) => `<th align="left">${h}</th>`).join('')}</tr>
      ${rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}
    </table><p style="margin-top:18px;color:#444">${note}</p></body>`);
  await page.waitForTimeout(7000);
}

export async function recordRag(browser) {
  const rec = new Recorder(browser, 'gd3-rag');

  // 1. The candidate uploads two CVs, confirms them, applies to a fitting and a non-fitting JD.
  let page = await rec.candidate(TIEN.email, PASSWORD);
  await step(page, 'RAG trong sàng lọc CV — chạy với AI thật (OpenAI), dùng CV thật của Ngô Quang Tiến', 4500);
  await page.goto('/my-cvs');
  for (const file of [CV.backend, CV.fullstack]) {
    await page.getByRole('button', { name: 'Tải CV lên' }).first().click();
    await page.getByLabel('Chọn tệp CV').setInputFiles(`${CV_DIR}/${file}.pdf`);
    await step(page, `Tải lên ${file}.pdf`, 2000);
    await page.getByRole('dialog').getByRole('button', { name: 'Tải lên', exact: true }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 30_000 });
  }
  await say(page, 'AI đọc CV, tách kỹ năng, kinh nghiệm, dự án; mỗi CV có thêm một vector embedding');
  for (let i = 0; i < 30; i++) {
    const rows = await sql(`SELECT count(*)::int n FROM cvs c JOIN candidates USING (candidate_id) JOIN users u USING (user_id)
      WHERE u.email=$1 AND c.parsing_status='completed'`, [TIEN.email]);
    if (rows[0].n >= 2) break;
    await page.waitForTimeout(3000);
  }
  await page.reload();
  await page.getByRole('button', { name: CV.backend, exact: true }).waitFor({ timeout: 60_000 });
  await step(page, 'Hai CV đã phân tích xong', 3000);
  for (const file of [CV.backend, CV.fullstack]) {
    await page.getByRole('button', { name: file, exact: true }).click();
    await page.getByRole('dialog').waitFor();
    await step(page, 'Ứng viên xem lại kết quả AI đọc CV rồi xác nhận', 3500);
    await page.getByRole('dialog').getByRole('button', { name: 'Xác nhận CV', exact: true }).click();
    await pause(page, 2000);
    await page.keyboard.press('Escape');
    await pause(page, 800);
  }
  const apply = async (jobId, file, caption) => {
    await page.goto(`/job-postings/${jobId}`);
    await step(page, caption, 4000);
    await page.getByRole('button', { name: 'Ứng tuyển ngay' }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio').first().waitFor({ timeout: 30_000 });
    await dialog.locator('label').filter({ hasText: file }).click();
    await pause(page, 1200);
    await dialog.getByRole('button', { name: 'Nộp đơn ứng tuyển', exact: true }).click();
    await page.waitForURL(/\/my-applications/, { timeout: 30_000 });
  };
  await apply(JOB.node, CV.backend, 'JD phù hợp: Backend Engineer (Node.js/NestJS) — TypeScript, Node.js, NestJS, PostgreSQL, Redis, BullMQ');
  await apply(JOB.ml, CV.backend, 'JD không phù hợp: Machine Learning Engineer — Python, PyTorch, MLOps');
  await apply(JOB.backend, CV.fullstack, 'Thêm một đơn vào Senior Backend (Java/Spring Boot) bằng CV Full Stack — dùng cho phần anchors');
  await step(page, 'Đã nộp 3 đơn', 3000);

  // 2. Fitting JD.
  page = await rec.staff('recruiter', LAM_SON.recruiters.thu.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await step(page, 'Phần A — khớp kỹ năng bằng vector. JD phù hợp, chị Minh Thư phụ trách', 3500);
  await screenWithCopilot(page, JOB.node);
  await openDetail(page, JOB.node);
  await step(page, 'JD phù hợp: điểm cao, AI gợi ý mời phỏng vấn', 4500);
  await page.getByText('Kỹ năng đối chiếu').scrollIntoViewIfNeeded();
  await step(page, 'Cả 6 kỹ năng bắt buộc được khớp bằng độ giống nhau của vector (ngưỡng 0,8), không phải so chữ', 5000);
  await page.getByText('Lý do từ AI').scrollIntoViewIfNeeded();
  await step(page, 'Lý do AI viết dựa trên kỹ năng đã khớp và bằng chứng trong CV', 5000);

  // 3. Non-fitting JD.
  page = await rec.staff('recruiter', LAM_SON.recruiters.nam.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await step(page, 'JD không phù hợp (Machine Learning Engineer), anh Hoàng Nam phụ trách — cùng CV Backend', 3500);
  await screenWithCopilot(page, JOB.ml);
  await openDetail(page, JOB.ml);
  await step(page, 'Cùng CV nhưng JD không phù hợp: điểm thấp, AI gợi ý loại', 4500);
  await page.getByText('Kỹ năng đối chiếu').scrollIntoViewIfNeeded();
  await step(page, 'Python, PyTorch, MLOps không có kỹ năng nào trong CV đủ gần → thiếu', 5000);
  const a = [await screeningOf(JOB.node), await screeningOf(JOB.ml)];
  await evidence(page, 'Phần A — kết quả', ['JD', 'Chế độ RAG', 'Điểm', 'Đề xuất'],
    [['Backend Engineer (Node.js/NestJS)', a[0].rag_mode, a[0].overall_score, a[0].ai_recommendation],
     ['Machine Learning Engineer', a[1].rag_mode, a[1].overall_score, a[1].ai_recommendation]],
    'rag_mode = skills: kỹ năng được khớp bằng vector; JD này chưa có đủ 3 bài đã duyệt nên chưa dùng mẫu (anchors).');

  // 4. Anchors: a third reviewed screening on Senior Backend, then the Full Stack CV is scored with anchors.
  page = await rec.staff('recruiter', LAM_SON.recruiters.thu.email, PASSWORD);
  await page.waitForURL(/\/dashboard$/);
  await page.goto(`/jobs/${JOB.backend}/candidates`);
  await step(page, 'Phần B — mẫu chấm điểm (anchors). Senior Backend đã có 2 bài được con người duyệt điểm', 5000);
  await page.goto(`/jobs/${JOB.backend}/candidates/${appId('ducanh', 'backend')}`);
  await page.getByRole('button', { name: 'Duyệt điểm', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Duyệt điểm sàng lọc' });
  await step(page, 'Chị Thư duyệt bài thứ ba: giữ nguyên điểm AI và lưu', 3500);
  await dialog.getByRole('button', { name: 'Xác nhận điểm', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await step(page, 'Đủ 3 bài đã duyệt của cùng JD: từ giờ AI được xem 3 bài gần CV nhất làm mẫu chấm', 5000);
  await screenWithCopilot(page, JOB.backend);
  await openDetail(page, JOB.backend);
  await step(page, 'CV Full Stack vào JD Java/Spring Boot: AI chấm có tham chiếu 3 bài mẫu', 5000);
  const b = await screeningOf(JOB.backend);
  const anchorNames = b.anchor_screening_ids?.length
    ? (await sql(`SELECT u.full_name FROM cv_screenings s JOIN applications a USING (application_id) JOIN candidates c USING (candidate_id)
        JOIN users u USING (user_id) WHERE s.screening_id = ANY($1::text[])`, [b.anchor_screening_ids])).map((r) => r.full_name).join(', ')
    : null;
  await evidence(page, 'Phần B — kết quả', ['JD', 'Chế độ RAG', 'Điểm', 'Đề xuất', 'Bài mẫu (anchors)'],
    [['Senior Backend Engineer (Java/Spring Boot)', b.rag_mode, b.overall_score, b.ai_recommendation, anchorNames]],
    'rag_mode = skills_anchors: ngoài khớp kỹ năng, AI được xem điểm con người đã duyệt của 3 hồ sơ có CV gần nhất (tìm bằng vector).');

  // 5. Question bank in a mock interview.
  page = await rec.candidate(TIEN.email, PASSWORD);
  await page.goto('/mock-interview');
  await step(page, 'Phần C — ngân hàng câu hỏi. Ứng viên phỏng vấn thử chủ đề Data Engineering', 4000);
  await page.getByText('Data Engineering', { exact: true }).click();
  await page.getByText('Trung bình', { exact: true }).first().click();
  await pause(page, 1200);
  await page.getByRole('button', { name: 'Bắt đầu phỏng vấn' }).click();
  await say(page, 'Hệ thống tìm trong ngân hàng các câu gần chủ đề và hồ sơ nhất (vector), AI chọn và viết thêm cho đủ 10 câu');
  await page.waitForURL(/\/mock-interview\/[^/]+$/);
  const sessionId = page.url().split('/').pop();
  for (let i = 0; i < 40; i++) {
    const s = await sql('SELECT status FROM interview_sessions WHERE session_id=$1', [sessionId]);
    if (s[0]?.status !== 'generating') break;
    await page.waitForTimeout(3000);
  }
  await pause(page, 4000);
  await step(page, 'Phiên phỏng vấn đã sẵn sàng', 4000);
  const qnas = await sql(`SELECT q.order_index, q.source, left(q.question_text, 90) AS text FROM interview_qnas q
    WHERE q.session_id=$1 ORDER BY q.order_index`, [sessionId]);
  await evidence(page, 'Phần C — kết quả', ['#', 'Nguồn', 'Câu hỏi'], qnas.map((r) => [r.order_index, r.source, r.text]),
    `${qnas.filter((r) => r.source === 'bank').length}/${qnas.length} câu lấy từ ngân hàng câu hỏi (source = bank), phần còn lại AI viết mới.`);

  return rec.finish();
}
