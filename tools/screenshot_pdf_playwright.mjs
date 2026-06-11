import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const runtimeRequire = createRequire(
  "C:/Users/bocan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/",
);
const { chromium } = runtimeRequire("playwright");

const pdfPath = process.argv[2];
const outDir = process.argv[3];

if (!pdfPath || !outDir) {
  console.error("Usage: node screenshot_pdf_playwright.mjs input.pdf out_dir");
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 1650 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(pdfPath).href, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);

for (let i = 1; i <= 8; i += 1) {
  await page.screenshot({ path: path.join(outDir, `pdf-view-${String(i).padStart(2, "0")}.png`), fullPage: false });
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(650);
}

await browser.close();
console.log(JSON.stringify({ outDir }));
