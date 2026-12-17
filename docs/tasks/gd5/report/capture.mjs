// Screenshots for the report, from the demo dataset (docs/tasks/manual-testing-gd1-gd4/demo).
// Usage: RECORD_REDIS_PORT=26379 node docs/tasks/gd5/report/capture.mjs [group ...]   (web on localhost:3001)
// SHOTS=name,name limits which files are written; without it every shot of the chosen groups is retaken.
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import Redis from 'ioredis';
import { CANDIDATES, LAM_SON, PASSWORD, appId, demoId } from '../../manual-testing-gd1-gd4/demo/data.mjs';
import { ADMIN, WEB, openBrowser, sql } from '../../manual-testing-gd1-gd4/record/lib.mjs';

const OUT = new URL('./screenshots/', import.meta.url);
await mkdir(OUT, { recursive: true });
const only = process.argv.slice(2);
const names = process.env.SHOTS?.split(',');
const job = (k) => demoId(`job:${k}`);
const R = LAM_SON.recruiters;
const browser = await openBrowser();

// The API allows 5 logins a minute per IP: wait for the window, never clear it.
async function loginSlot() {
  const redis = new Redis({ host: '127.0.0.1', port: Number(process.env.RECORD_REDIS_PORT ?? 56379) });
  let wait = 0;
  for (const key of await redis.keys('throttle:*')) {
    if (key.startsWith('throttle:blocked:') || Number(await redis.get(key)) >= 4) wait = Math.max(wait, await redis.pttl(key));
  }
  redis.disconnect();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait + 300));
}
async function open(role, email, password = PASSWORD) {
  const context = await browser.newContext({
    baseURL: WEB, viewport: { width: 1440, height: 900 }, permissions: ['camera', 'microphone'],
    locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh',
  });
  await context.addInitScript(() => {
    const hide = () => { const s = document.createElement('style'); s.textContent = 'nextjs-portal{display:none!important}'; document.documentElement?.appendChild(s); };
    document.addEventListener('DOMContentLoaded', hide);
  });
  const page = await context.newPage();
  if (!role) return page;
  await loginSlot();
  if (role === 'candidate') {
    await page.goto('/sign-in', { timeout: 90_000 });
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  } else {
    const name = { admin: 'Admin', org_admin: 'Org', recruiter: 'Recruiter' }[role];
    await page.goto('/sign-in/admin', { timeout: 90_000 });
    await page.getByRole('button', { name, exact: true }).click();
    await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: `Đăng nhập với tư cách ${name}`, exact: true }).click();
  }
  await page.waitForURL((u) => !u.pathname.startsWith('/sign-in'), { timeout: 90_000 });
  return page;
}
async function save(page, name) {
  if (names && !names.includes(name)) return;
  await page.waitForTimeout(1500);
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, OUT)) });
  console.log(name, new URL(page.url()).pathname);
}
async function shot(page, name, path) {
  await page.goto(path, { timeout: 120_000 });
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined);
  await save(page, name);
}

const groups = {
  async guest() {
    const p = await open();
    await shot(p, 'guest-home', '/');
    await shot(p, 'guest-jobs', '/job-postings');
    await shot(p, 'guest-register', '/register');
    await shot(p, 'guest-sign-in', '/sign-in');
  },
  async candidate() {
    // The API marks an old unfinished session as abandoned: make the sample one recent again.
    await sql(`UPDATE interview_sessions SET status = 'in_progress', started_at = (now() AT TIME ZONE 'UTC') - interval '20 minutes'
      WHERE session_id = $1`, [demoId('mock:live')]);
    const p = await open('candidate', CANDIDATES.ducanh.email);
    await shot(p, 'candidate-cvs', '/my-cvs');
    await shot(p, 'candidate-applications', '/my-applications');
    await shot(p, 'candidate-application-detail', `/my-applications/${appId('ducanh', 'backend')}`);
    await shot(p, 'candidate-profile', '/profile');
    await shot(p, 'candidate-mock-interview', '/mock-interview');
    await shot(p, 'mock-session', `/mock-interview/${demoId('mock:live')}`);
    await shot(p, 'mock-result', `/mock-interview/${demoId('mock:done')}/result`);
  },
  async recruiter() {
    const p = await open('recruiter', R.thu.email);
    await shot(p, 'recruiter-dashboard', '/dashboard');
    await shot(p, 'recruiter-jobs', '/jobs');
    await shot(p, 'recruiter-kanban', `/jobs/${job('frontend')}/kanban`);
    await shot(p, 'recruiter-candidates', `/jobs/${job('frontend')}/candidates`);
    const lan = `/jobs/${job('backend')}/candidates/${appId('lan', 'backend')}`;
    await shot(p, 'recruiter-candidate-detail', lan);
    await p.getByRole('button', { name: 'Duyệt điểm', exact: true }).click();
    await save(p, 'recruiter-score-review');
    await shot(p, 'recruiter-evaluation', `${lan}?tab=evaluation`);
    await shot(p, 'recruiter-compare', `/jobs/${job('backend')}/compare?ids=${appId('lan', 'backend')},${appId('ducanh', 'backend')},${appId('tung', 'backend')}`);
    await shot(p, 'recruiter-interviews', '/interviews');
  },
  async copilot() {
    const p = await open('recruiter', R.nam.email);
    await shot(p, 'copilot-kanban', `/jobs/${job('mlEngineer')}/kanban`);
    await p.locator('div.group').filter({ hasText: CANDIDATES.khoa.name }).last().getByRole('button', { name: /Gợi ý/ }).click();
    await save(p, 'copilot-dialog');
  },
  async org() {
    const p = await open('org_admin', LAM_SON.orgAdmin.email);
    await shot(p, 'org-dashboard', '/dashboard');
    await p.getByRole('heading', { name: /Chi phí AI/ }).scrollIntoViewIfNeeded();
    await p.mouse.move(800, 600);
    await p.mouse.wheel(0, 3000);
    await save(p, 'org-ai-cost');
    await shot(p, 'org-departments', '/department-management');
    await shot(p, 'org-recruiters', '/recruiter-management');
    await shot(p, 'org-ai-config', '/ai-configuration');
  },
  // Fills the company form for real, then shows what a guest sees of it on a job page.
  async company() {
    const p = await open('org_admin', LAM_SON.orgAdmin.email);
    await p.goto('/company-profile', { timeout: 120_000 });
    const fields = {
      'Mã số thuế': '0312345678',
      'Giới thiệu': 'Lam Sơn phát triển nền tảng thương mại điện tử và thanh toán cho doanh nghiệp vừa và nhỏ. Đội ngũ kỹ thuật làm việc theo mô hình hybrid tại TP. Hồ Chí Minh.',
      'Địa chỉ': 'Tầng 8, 12 Nguyễn Văn Mẫu, Quận 1, TP. Hồ Chí Minh',
      'Số điện thoại': '028 3812 3456',
      'Email': 'lienhe@lamson.demo',
      'Website': 'https://lamson.demo',
    };
    for (const [label, value] of Object.entries(fields)) await p.getByRole('textbox', { name: label, exact: true }).fill(value);
    await p.getByLabel('Lĩnh vực hoạt động', { exact: true }).selectOption({ index: 1 });
    await p.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click();
    await p.getByText(/^Đã lưu/).first().waitFor({ timeout: 30_000 });
    await shot(p, 'org-company', '/company-profile');
    const guest = await open();
    await shot(guest, 'guest-job-detail', `/job-postings/${job('backend')}`);
  },
  async admin() {
    const p = await open('admin', ADMIN.email, ADMIN.password);
    await shot(p, 'admin-users', '/user-management');
    await shot(p, 'admin-skills', '/skill-management');
    await shot(p, 'admin-topics', '/interview-topic-management');
    await shot(p, 'admin-ai-usage', '/ai-usage-logs');
  },
  async room() {
    const id = demoId('interview:tungRoom');
    await sql(`UPDATE interview_schedules SET start_at = (now() AT TIME ZONE 'UTC') - interval '5 minutes', status = 'scheduled',
      candidate_waiting_at = NULL, candidate_admitted_at = NULL, online_meeting_link = $2 WHERE interview_id = $1`, [id, `${WEB}/interview-room/${id}`]);
    const r = await open('recruiter', R.thu.email);
    const c = await open('candidate', CANDIDATES.tung.email);
    await shot(c, 'candidate-interviews', '/my-interviews');
    await r.goto(`/interview-room/${id}`, { timeout: 120_000 });
    await r.getByRole('button', { name: 'Vào phòng', exact: true }).click();
    await c.goto(`/interview-room/${id}`);
    await c.getByRole('heading', { name: 'Đang chờ người phỏng vấn cho vào' }).waitFor({ timeout: 30_000 });
    await save(c, 'room-waiting');
    await r.getByRole('button', { name: 'Cho vào', exact: true }).click({ timeout: 40_000 });
    await c.getByRole('button', { name: 'Vào phòng', exact: true }).click({ timeout: 40_000 });
    await r.getByText(CANDIDATES.tung.name).first().waitFor({ timeout: 30_000 });
    await r.waitForTimeout(4000);
    await save(r, 'room-live');
  },
};
let failed = 0;
for (const [name, run] of Object.entries(groups)) {
  if (only.length && !only.includes(name)) continue;
  try { await run(); } catch (e) { failed += 1; console.error(`${name}: ${e.message.split('\n')[0]}`); }
}
await browser.close();
process.exit(failed ? 1 : 0);
