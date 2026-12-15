// Put two recordings side by side in one video, by playing both in a page and recording that page
// (Playwright ships no other video compositor).
import { rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const dir = new URL('./videos/', import.meta.url);
const size = { width: 1600, height: 500 };

/** Returns the path of videos/<name>.webm, made from `leftPath` (Người phỏng vấn) and `rightPath` (Ứng viên). */
export async function sideBySide(leftPath, rightPath, name) {
  const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;color:#fff;font:600 16px system-ui">
<div style="display:flex">
  <figure style="margin:0;width:800px"><figcaption style="padding:8px 12px">Người phỏng vấn</figcaption>
    <video id="a" src="${pathToFileURL(leftPath).href}" muted style="width:800px;height:450px;display:block"></video></figure>
  <figure style="margin:0;width:800px"><figcaption style="padding:8px 12px">Ứng viên</figcaption>
    <video id="b" src="${pathToFileURL(rightPath).href}" muted style="width:800px;height:450px;display:block"></video></figure>
</div></body>`;
  const page_ = new URL('compose.html', dir);
  await writeFile(page_, html);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: size, recordVideo: { dir: fileURLToPath(dir), size } });
  const page = await context.newPage();
  await page.goto(page_.href);
  await page.evaluate(() => Promise.all(['a', 'b'].map((id) => new Promise((resolve) => {
    const v = document.getElementById(id);
    if (v.readyState >= 3) resolve(); else v.addEventListener('canplay', resolve, { once: true });
  }))));
  await page.evaluate(() => Promise.all(['a', 'b'].map((id) => document.getElementById(id).play())));
  await page.evaluate(() => Promise.all(['a', 'b'].map((id) => new Promise((resolve) => {
    const v = document.getElementById(id);
    if (v.ended) resolve(); else v.addEventListener('ended', resolve, { once: true });
  }))));
  await page.waitForTimeout(1000);
  const video = page.video();
  await context.close();
  await browser.close();
  const target = new URL(`${name}.webm`, dir);
  await rename(await video.path(), target);
  await rm(page_);
  return fileURLToPath(target);
}
