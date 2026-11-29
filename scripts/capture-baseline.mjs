// self-contest 기준선 캡처 — 홈(라이트/다크)·목록·아티클 상세.
// 실행: dev 서버를 띄운 뒤 `node scripts/capture-baseline.mjs`
// 결과: baseline/<날짜>-<이름>.png + baseline/<날짜>-meta.json
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASELINE_BASE_URL || 'http://localhost:3000';
const OUT = new URL('../baseline/', import.meta.url).pathname;
const DATE = new Date().toISOString().slice(0, 10);
const VIEWPORT = { width: 1440, height: 900 };
const DPR = 2;

const shots = [
  { name: 'home-light', path: '/', theme: 'light' },
  { name: 'home-dark', path: '/', theme: 'dark' },
  { name: 'blog-list-light', path: '/blog', theme: 'light' },
  {
    name: 'article-light',
    path: '/blog/Design-Token-Variables',
    theme: 'light',
  },
];

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  // Playwright 브라우저가 없으면 시스템 chromium을 쓴다.
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium-browser',
});

const captured = [];
for (const shot of shots) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DPR,
    colorScheme: shot.theme,
  });
  await context.addInitScript((theme) => {
    localStorage.setItem('theme', theme);
  }, shot.theme);
  const page = await context.newPage();
  await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const file = `${DATE}-${shot.name}.png`;
  await page.screenshot({ path: OUT + file, fullPage: true });
  const size = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    theme: document.documentElement.getAttribute('data-theme'),
  }));
  captured.push({
    file: `baseline/${file}`,
    route: shot.path,
    theme: shot.theme,
    css_size: [size.width, size.height],
    pixel_size: [size.width * DPR, size.height * DPR],
    rendered_theme: size.theme,
  });
  console.log(file, JSON.stringify(size));
  await context.close();
}
await browser.close();

await writeFile(
  `${OUT}${DATE}-meta.json`,
  JSON.stringify(
    {
      captured_at: DATE,
      base_url: BASE,
      viewport: VIEWPORT,
      device_scale_factor: DPR,
      full_page: true,
      theme_switch: 'localStorage.theme (next-themes, data-theme)',
      screenshots: captured,
    },
    null,
    2
  ) + '\n'
);
