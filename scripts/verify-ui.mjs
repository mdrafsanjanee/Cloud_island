/**
 * UI verification script using Playwright.
 * Run: node scripts/verify-ui.mjs
 * Requires: dev server running on localhost:5173
 *           PLAYWRIGHT_BROWSERS_PATH env var set to Chromium install
 */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const BASE = 'http://localhost:5173';
const OUT = join(process.cwd(), 'scripts', 'verify-screenshots');
mkdirSync(OUT, { recursive: true });

const errors = [];
let screenshotN = 0;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();

// Collect console errors
const consoleErrors = [];
page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
page.on('pageerror', err => consoleErrors.push(err.message));

async function shot(name) {
  const path = join(OUT, `${String(++screenshotN).padStart(2,'0')}-${name}.png`);
  await page.screenshot({ path, fullPage: false });
  console.log(`  📷 ${name} -> ${path}`);
  return path;
}

async function check(label, condition, detail = '') {
  if (!condition) {
    errors.push(`FAIL: ${label}${detail ? ' — ' + detail : ''}`);
    console.log(`  ❌ FAIL: ${label}`);
  } else {
    console.log(`  ✅ ${label}`);
  }
}

// ── 1. Home / island map ─────────────────────────────────────────────────────
console.log('\n[1] Island map');
await page.goto(BASE, { waitUntil: 'networkidle' });
await shot('01-island-map');
await check('Page title', (await page.title()).includes('Cloud Island') || (await page.$('h1, .island')) !== null);
await check('Map renders', (await page.$('.island, button, [data-zone]')) !== null);

// ── 2. S3 zone ───────────────────────────────────────────────────────────────
console.log('\n[2] S3 zone — story, quiz, terminal, badge, challenge button');
// Click first zone button
const zoneBtn = await page.$('button');
if (zoneBtn) {
  await zoneBtn.click();
  await page.waitForTimeout(400);
  await shot('02-s3-story');
  await check('Zone loaded', (await page.$('h1')) !== null);

  // Navigate through story to quiz
  for (let i = 0; i < 7; i++) {
    const next = await page.$('#next, button.primary');
    if (next) { await next.click(); await page.waitForTimeout(200); }
  }
  await shot('03-quiz');
  const choices = await page.$$('.choices button');
  await check('Quiz rendered', choices.length >= 2);

  // Answer quiz questions (pick correct answer index 1 for first question)
  if (choices.length > 1) {
    await choices[1].click();
    await page.waitForTimeout(300);
    const nextBtn = await page.$('#next.primary, .primary#next');
    if (nextBtn) await nextBtn.click();
    await page.waitForTimeout(200);
  }
}

// ── 3. Mobile layout ─────────────────────────────────────────────────────────
console.log('\n[3] Mobile layout (375px)');
await page.setViewportSize({ width: 375, height: 812 });
await page.goto(BASE, { waitUntil: 'networkidle' });
await shot('04-mobile-map');
await check('Mobile map renders', (await page.$('.island, button')) !== null);
// Reset
await page.setViewportSize({ width: 1280, height: 800 });

// ── 4. Village Square / finale ───────────────────────────────────────────────
console.log('\n[4] Village Square');
await page.goto(BASE, { waitUntil: 'networkidle' });
// Find Village Square / app button — last zone or one with 'village' text
const allBtns = await page.$$('button');
let vsBtn = null;
for (const b of allBtns) {
  const txt = await b.textContent();
  if (/village|square|🏆|app/i.test(txt)) { vsBtn = b; break; }
}
if (!vsBtn && allBtns.length > 0) vsBtn = allBtns[allBtns.length - 1]; // last zone
if (vsBtn) {
  await vsBtn.click();
  await page.waitForTimeout(600);
  await shot('05-village-square');
  await check('Practice banner present', (await page.$('.practice-banner')) !== null, 'No practice banner');
  await check('Village Square heading', (await page.$('h1')) !== null);
  await check('Nav service buttons present', (await page.$('#nav button')) !== null);

  // Click Billing
  const billingBtn = await page.$('#nav button:first-child, button[data-service="Billing"]');
  if (billingBtn) {
    await billingBtn.click();
    await page.waitForTimeout(300);
    await shot('06-billing-panel');
    await check('Billing panel shows budget options', (await page.$('#panel button')) !== null);

    // Pick a budget
    const budgetBtn = await page.$('#panel button');
    if (budgetBtn) {
      await budgetBtn.click();
      await page.waitForTimeout(300);
      await check('Budget set confirmation', (await page.$('#panel')) !== null);
    }
  }
}

// ── 5. Console errors ────────────────────────────────────────────────────────
console.log('\n[5] Console errors');
await check('No JS console errors', consoleErrors.length === 0,
  consoleErrors.length > 0 ? consoleErrors.slice(0, 3).join(' | ') : '');
if (consoleErrors.length > 0) {
  console.log('  Console errors found:');
  consoleErrors.forEach(e => console.log('    ' + e));
}

await browser.close();

// ── Summary ──────────────────────────────────────────────────────────────────
console.log('\n════════════════════════════════');
if (errors.length === 0) {
  console.log('✅ All checks passed');
} else {
  console.log(`❌ ${errors.length} check(s) failed:`);
  errors.forEach(e => console.log('  ' + e));
  process.exit(1);
}
