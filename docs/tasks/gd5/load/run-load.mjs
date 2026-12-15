// Read-only load test against docker-compose.test.yml (API on localhost:55000). No AI endpoint is called.
// Seed first (README.md), then, from the repo root:
//   LOAD_PASSWORD=... node docs/tasks/gd5/load/run-load.mjs <label> [seconds=15] [connections=1,10,50] [name filter]
// It logs in once through the real /auth/login as the seeded recruiter, so the login rate limit applies as usual.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [label, seconds = '15', connections = '1,10,50', filter = ''] = process.argv.slice(2);
const password = process.env.LOAD_PASSWORD;
if (!label || !password) throw new Error('Usage: LOAD_PASSWORD=... run-load.mjs <label> [seconds] [connections] [filter]');
const API = 'http://127.0.0.1:55000/api';
const uid = (key) =>
  createHash('md5').update(`gd5-load:${key}`).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
const hot = uid('job1-1');

const login = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Connection: 'close' },
  body: JSON.stringify({ email: 'gd5-load-recruiter-1@ats.test', password }),
});
if (!login.ok) throw new Error(`login: HTTP ${login.status}`);
const token = (await login.json()).data.accessToken;

const SCENARIOS = [
  { name: 'jobs-first-page', path: '/job-postings?page=1&limit=20' },
  { name: 'jobs-search', path: '/job-postings?page=1&limit=20&search=backend' },
  { name: 'jobs-last-page', path: '/job-postings?page=100&limit=20' },
  { name: 'job-detail', path: `/job-postings/${hot}` },
  { name: 'applications-page', path: `/applications/job/${hot}?page=1&limit=50`, auth: true },
  { name: 'kanban-500', path: `/applications/board/${hot}`, auth: true },
  { name: 'copilot-500', path: `/applications/job/${hot}/copilot`, auth: true },
  { name: 'dashboard-30d', path: '/analytics/recruitment', auth: true },
  // What the interviews page loads to fill its "schedule an interview" picker.
  { name: 'schedulable-all', path: process.env.SCHEDULABLE_PATH ?? '/applications/board/all', auth: true },
].filter((s) => s.name.includes(filter));

const rows = [];
for (const s of SCENARIOS) {
  // spawnSync blocks the event loop, so a kept-alive socket could be reused after the server closed it.
  const headers = { Connection: 'close', ...(s.auth ? { Authorization: `Bearer ${token}` } : {}) };
  const probe = await fetch(API + s.path, { headers });
  const body = await probe.text();
  if (!probe.ok) throw new Error(`${s.name}: HTTP ${probe.status} ${body.slice(0, 200)}`);
  for (const c of connections.split(',')) {
    const args = ['-y', 'autocannon@8.0.0', '-j', '-c', c, '-d', seconds, '-t', '30'];
    if (s.auth) args.push('-H', `"Authorization=Bearer ${token}"`);
    const run = spawnSync('npx', [...args, `"${API + s.path}"`], { shell: true, encoding: 'utf8', maxBuffer: 1e8 });
    const r = JSON.parse(run.stdout.slice(run.stdout.indexOf('{')));
    const row = {
      scenario: s.name,
      connections: Number(c),
      kb: Math.round(Buffer.byteLength(body) / 102.4) / 10,
      requestsPerSecond: r.requests.average,
      p50: r.latency.p50,
      p97_5: r.latency.p97_5,
      p99: r.latency.p99,
      max: r.latency.max,
      ok: r['2xx'],
      non2xx: r.non2xx,
      errors: r.errors,
      timeouts: r.timeouts,
    };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
}
const out = fileURLToPath(new URL('./results/', import.meta.url));
mkdirSync(out, { recursive: true });
writeFileSync(
  `${out}${label}.json`,
  JSON.stringify({ label, seconds: Number(seconds), at: new Date().toISOString(), node: process.version, rows }, null, 2) + '\n',
);
