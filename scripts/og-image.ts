/**
 * Takes the picture that social networks show: the rooftop at night.
 * Run `npm run build && npm start` first, then `npm run og` in another terminal.
 */
import { chromium } from '@playwright/test';

const address = process.argv[2] ?? 'http://localhost:3000';
const file = 'src/app/opengraph-image.png';

const browser = await chromium.launch();
const page = await browser.newPage({
	viewport: { width: 1200, height: 630 },
	reducedMotion: 'reduce'
});
await page.addInitScript(() => localStorage.setItem('linktry-theme', 'dark'));
await page.goto(address, { waitUntil: 'networkidle' });
await page.addStyleTag({
	content: 'nav { display: none !important; }'
});
// The picture always wears the same colors, not the ones this visit was dealt.
await page.evaluate(() => document.documentElement.removeAttribute('style'));
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: file });
await browser.close();
console.log(`Saved ${file}`);
