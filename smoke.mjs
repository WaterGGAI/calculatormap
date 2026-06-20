import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const targets = [
  { url: "https://calculatormap.com/", name: "home" },
  { url: "https://calculatormap.com/calculators", name: "calculators" },
  { url: "https://calculatormap.com/category/finance", name: "category" },
  { url: "https://calculatormap.com/zh-TW/calculators", name: "zh-TW-calculators" }
];
for (const t of targets) {
  const errors = [];
  page.removeAllListeners("pageerror");
  page.on("pageerror", (err) => errors.push(err.message));
  const resp = await page.goto(t.url, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `/Users/gregg/Documents/ChatGPT/cal2/.tmp-screens/smoke-${t.name}.png`, fullPage: false });
  console.log(`${t.name} ${resp.status()} ${t.url} errors=${errors.length}`);
  for (const e of errors) console.log("  " + e);
}
await browser.close();
