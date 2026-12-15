// Shared helpers for the presentation videos. Runs against the stack that holds the demo data (demo/seed-demo.mjs).
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

export const WEB = process.env.RECORD_WEB_URL ?? 'http://localhost:3001';
export const MAILPIT = process.env.RECORD_MAILPIT_URL ?? 'http://localhost:59025';
export const ADMIN = { email: 'admin@ats.local', password: 'Admin@123' }; // docker-compose.test.yml
const VIDEO_DIR = new URL('./videos/', import.meta.url);
const SEGMENT_DIR = new URL('./videos/segments/', import.meta.url);
const SIZE = { width: 1280, height: 720 };
const require = createRequire(new URL('../../../../package.json', import.meta.url));

// Pace for an audience: every action waits SLOW_MO ms, typing shows each key, captions stay READ_MS.
const SLOW_MO = 350;
const TYPE_DELAY = 55;
const READ_MS = 3500;

/** Run SQL against the demo database (ats_test on the test stack's port). Used only to reset the live room's time. */
export async function sql(text, values = []) {
  const pg = require('pg');
  const client = new pg.Client({ connectionString: 'postgresql://ats_test:ats-local-test@localhost:55432/ats_test' });
  await client.connect();
  try {
    if ((await client.query('SELECT current_database() AS n')).rows[0].n !== 'ats_test') throw new Error('Not the test database');
    return (await client.query(text, values)).rows;
  } finally {
    await client.end();
  }
}

// A caption bar at the top of every page, kept in sessionStorage so it survives navigation.
function captionScript() {
  const show = () => {
    const text = sessionStorage.getItem('__cap');
    if (!text || !document.documentElement) return;
    let bar = document.getElementById('__cap');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = '__cap';
      Object.assign(bar.style, {
        position: 'fixed', left: '50%', top: '10px', transform: 'translateX(-50%)', zIndex: '2147483647',
        background: 'rgba(17,17,17,.9)', color: '#fff', font: '600 17px/1.45 system-ui, sans-serif',
        padding: '9px 18px', borderRadius: '8px', maxWidth: '88vw', textAlign: 'center', pointerEvents: 'none',
      });
      document.documentElement.appendChild(bar);
    }
    if (bar.textContent !== text) bar.textContent = text;
  };
  setInterval(show, 250);
}

export async function openBrowser() {
  return chromium.launch({
    slowMo: SLOW_MO,
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  });
}

/** Show `text` as the caption, then pause so the audience can read it. */
export async function step(page, text, pauseMs = READ_MS) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.evaluate((t) => sessionStorage.setItem('__cap', t), text);
      break;
    } catch {
      await page.waitForTimeout(300);
    }
  }
  console.log(`  · ${text}`);
  await page.waitForTimeout(pauseMs);
}

/** Announce what is about to happen (short pause), before a long action such as filling a form. */
export const say = (page, text) => step(page, text, 1500);

export const pause = (page, ms = 1800) => page.waitForTimeout(ms);

/** Type visibly, key by key, into a field that is cleared first. */
export async function type(locator, text) {
  await locator.click();
  await locator.fill('');
  await locator.pressSequentially(text, { delay: TYPE_DELAY });
}

/**
 * Login is limited to 5 per 60 s per IP (ThrottlerGuard's default tracker). Wait for the window *between*
 * recorded segments, so the video never shows the wait. Counters are never deleted.
 */
async function waitForLoginSlot() {
  const { default: Redis } = await import('ioredis');
  const redis = new Redis({ host: 'localhost', port: Number(process.env.RECORD_REDIS_PORT ?? 54379), maxRetriesPerRequest: 1 });
  try {
    let waitMs = 0;
    for (const key of await redis.keys('throttle:*')) {
      const ttl = await redis.pttl(key);
      if (key.startsWith('throttle:blocked:') || Number(await redis.get(key)) >= 4) waitMs = Math.max(waitMs, ttl);
    }
    if (waitMs > 0) {
      console.log(`  (chờ ${Math.ceil(waitMs / 1000)} giây giữa hai đoạn: giới hạn đăng nhập)`);
      await new Promise((resolve) => setTimeout(resolve, waitMs + 300));
    }
  } finally {
    redis.disconnect();
  }
}

/**
 * Records one video as a series of segments, one per signed-in session. The pauses for the login limit fall
 * between segments; finish() plays the segments back to back and records that as the final video.
 */
export class Recorder {
  constructor(browser, name) {
    this.browser = browser;
    this.name = name;
    this.segments = [];
    this.current = null;
  }

  async #newSegment() {
    await this.#closeSegment();
    await mkdir(SEGMENT_DIR, { recursive: true });
    const context = await this.browser.newContext({
      baseURL: WEB,
      viewport: SIZE,
      recordVideo: { dir: fileURLToPath(SEGMENT_DIR), size: SIZE },
      permissions: ['camera', 'microphone'],
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
    });
    await context.addInitScript(captionScript);
    const page = await context.newPage();
    this.current = { context, page };
    return page;
  }

  async #closeSegment() {
    if (!this.current) return;
    const { context, page } = this.current;
    const video = page.video();
    await context.close();
    const path = await video.path();
    const target = new URL(`${this.name}-${String(this.segments.length + 1).padStart(2, '0')}.webm`, SEGMENT_DIR);
    await rename(path, target);
    this.segments.push(target);
    this.current = null;
  }

  /** A session with nobody signed in. */
  async guest(path = '/') {
    const page = await this.#newSegment();
    await page.goto(path);
    return page;
  }

  async staff(role, email, password) {
    await waitForLoginSlot();
    const page = await this.#newSegment();
    await page.goto('/sign-in/admin');
    const button = { admin: 'Admin', org_admin: 'Org', recruiter: 'Recruiter' }[role];
    await page.getByRole('button', { name: button, exact: true }).click();
    await type(page.getByRole('textbox', { name: 'Email', exact: true }), email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: `Đăng nhập với tư cách ${button}`, exact: true }).click();
    return page;
  }

  async candidate(email, password) {
    await waitForLoginSlot();
    const page = await this.#newSegment();
    await page.goto('/sign-in');
    await type(page.getByLabel('Email', { exact: true }), email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await page.waitForURL((url) => !url.pathname.startsWith('/sign-in'), { timeout: 40_000 });
    return page;
  }

  /** Close the last segment and join all segments into videos/<name>.webm. Returns its path. */
  async finish() {
    await this.#closeSegment();
    return concatVideos(this.segments, new URL(`${this.name}.webm`, VIDEO_DIR));
  }
}

/** Play `sources` one after another in a page and record that page as `target`. */
export async function concatVideos(sources, target) {
  await mkdir(VIDEO_DIR, { recursive: true });
  // One page per target: two Recorders may finish at the same time (the interview room's two sides).
  const page_ = new URL(`concat-${fileURLToPath(target).split(/[\\/]/).pop()}.html`, SEGMENT_DIR);
  const names = sources.map((s) => fileURLToPath(s).split(/[\\/]/).pop());
  await writeFile(page_, `<!doctype html><body style="margin:0;background:#000">
<video id="v" muted style="width:${SIZE.width}px;height:${SIZE.height}px;display:block"></video>
<script>window.__list = ${JSON.stringify(names)};</script></body>`);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: SIZE, recordVideo: { dir: fileURLToPath(SEGMENT_DIR), size: SIZE } });
  const page = await context.newPage();
  await page.goto(page_.href);
  await page.evaluate(async () => {
    const v = document.getElementById('v');
    for (const name of window.__list) {
      v.src = name;
      await new Promise((resolve) => v.addEventListener('canplay', resolve, { once: true }));
      await v.play();
      await new Promise((resolve) => v.addEventListener('ended', resolve, { once: true }));
    }
  });
  const video = page.video();
  await context.close();
  await browser.close();
  await rename(await video.path(), target);
  await rm(page_);
  return fileURLToPath(target);
}

/** Show the emails Mailpit received for one address, and open the newest one. */
export async function showMailbox(page, address, { open = false, caption } = {}) {
  await page.goto(`${MAILPIT}/search?q=${encodeURIComponent(`to:${address}`)}`);
  // Mailpit is another origin with its own sessionStorage: set this visit's caption at once, or the last one shows.
  await page.evaluate((t) => sessionStorage.setItem('__cap', t), caption ?? 'Hộp thư test (Mailpit) của ứng viên');
  await page.waitForTimeout(2000);
  if (open) {
    await page.locator('a[href*="/view/"]').first().click();
    await page.waitForTimeout(2500);
  }
}
