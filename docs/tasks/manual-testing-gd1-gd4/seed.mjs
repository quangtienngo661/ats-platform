// Seed sample data for MANUAL testing of GĐ1–GĐ4 on the isolated test stack (docker-compose.test.yml).
// Usage (repo root on dev, test stack up, `node apps/web/e2e/support/prepare-local.mjs` already run):
//   node docs/tasks/manual-testing-gd1-gd4/seed.mjs all            # every phase
//   node docs/tasks/manual-testing-gd1-gd4/seed.mjs gd1 gd3        # only some
// Keys: gd1, gd2-sched, gd2-filter, gd2-eval, gd2-bulk, gd2-email, gd3, gd4-room, gd4-dash.
// It reuses the E2E fixture creators and does NOT clean up, so the data stays for you to click through.
// Test-only accounts in the isolated ats_test database. Output: the terminal and accounts.local.json
// next to this file. Do not commit accounts.local.json; delete it when done.
import { writeFile } from 'node:fs/promises';

const API = 'http://localhost:55000/api';
const WEB = 'http://localhost:3001';
const root = new URL('../../../', import.meta.url);
const load = (file) => import(new URL(`apps/web/e2e/support/${file}`, root).href);

const phases = {
  gd1: async () => (await load('gd1-fixtures.mjs')).createGd1Fixtures(API),
  'gd2-sched': async () => (await load('gd2-fixtures.mjs')).createGd2ScheduleFixtures(API),
  'gd2-filter': async () => (await load('gd2-fixtures.mjs')).createGd2JobFilterFixtures(API),
  'gd2-eval': async () => (await load('gd2-fixtures.mjs')).createGd2EvaluationFixtures(API),
  'gd2-bulk': async () => (await load('gd2-bulk-fixtures.mjs')).createGd2BulkFixtures(API),
  'gd2-email': async () => (await load('gd2-email-fixtures.mjs')).createGd2EmailFixtures(API),
  gd3: async () => (await load('gd3-review-fixtures.mjs')).createGd3ReviewFixtures(API),
  'gd4-room': async () => (await load('gd4-room-fixtures.mjs')).createGd4RoomFixtures(API, WEB),
  'gd4-dash': async () => (await load('gd4-analytics-fixtures.mjs')).createGd4AnalyticsFixtures(API),
};

const wanted = process.argv.slice(2);
const keys = wanted.includes('all') ? Object.keys(phases) : wanted;
if (!keys.length || keys.some((k) => !phases[k])) {
  throw new Error(`Usage: node seed.mjs <all|${Object.keys(phases).join('|')}>...`);
}

// Logins are limited to 5/minute per account; fixtures that log in wait for the window themselves.
const out = {};
for (const key of keys) {
  const fixture = await phases[key]();
  const accounts = [];
  const titles = [];
  const walk = (value, path) => {
    if (!value || typeof value !== 'object') return;
    if (typeof value.email === 'string') accounts.push({ who: path, email: value.email, name: value.name });
    if (typeof value.title === 'string') titles.push({ where: path, title: value.title, id: value.id });
    for (const [k, child] of Object.entries(value)) walk(child, path ? `${path}.${k}` : k);
  };
  walk(fixture, '');
  out[key] = {
    organizations: [fixture.org?.name, fixture.orgA?.name, fixture.orgB?.name].filter(Boolean),
    password: fixture.password,
    accounts,
    titles,
  };
  console.log(`\n== ${key} ==`);
  console.log('Organization:', out[key].organizations.join(' | '));
  console.table(accounts);
  if (titles.length) console.table(titles);
}

await writeFile(new URL('accounts.local.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');

// The same data as a readable table for the person testing by hand.
let md = `# Tài khoản test (local, không commit)\n\nSeed ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}, DB \`ats_test\`. `;
md += 'Admin hệ thống: `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `docker-compose.test.yml`.\n\n';
for (const [key, group] of Object.entries(out)) {
  md += `## ${key}\n\nTổ chức: ${group.organizations.join(' · ')} · Mật khẩu: \`${group.password ?? '(không cần đăng nhập)'}\`\n\n`;
  md += '| Vai trò | Email | Tên |\n|---|---|---|\n';
  for (const a of group.accounts) md += `| ${a.who} | \`${a.email}\` | ${a.name ?? ''} |\n`;
  if (group.titles.length) {
    md += '\n| Tin | Mã tin |\n|---|---|\n';
    for (const t of group.titles) md += `| ${t.title.replace(/</g, '&lt;')} | ${t.id ? `\`${t.id}\`` : '(tạo trên giao diện)'} |\n`;
  }
  md += '\n';
}
await writeFile(new URL('accounts.local.md', import.meta.url), md);
console.log('\nSaved to docs/tasks/manual-testing-gd1-gd4/accounts.local.md and .json (test data, do not commit).');
console.log(`Web: ${WEB}/sign-in (candidate) · ${WEB}/sign-in/admin (admin/org_admin/recruiter) · Mailpit: http://localhost:58025`);
