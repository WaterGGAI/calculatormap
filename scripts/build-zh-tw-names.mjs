#!/usr/bin/env node
// Build the Traditional Chinese calculator name table from the data sources
// used by src/lib/data.ts:
//   - The hand-written `calculator({ ... })` blocks in src/lib/data.ts
//   - The src/lib/expanded-calculators.ts `expandedCalculators` array
//
// We never overwrite translations that a human already wrote.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const dataPath = resolve(root, "src/lib/data.ts");
const expandedPath = resolve(root, "src/lib/expanded-calculators.ts");
const locPath = resolve(root, "src/lib/localized-content.ts");

const dictionary = [
  ["Body Mass Index Calculator", "BMI 身體質量指數計算器"],
  ["BMI Calculator", "BMI 計算器"],
  ["Body Fat Percentage Calculator", "體脂率計算器"],
  ["Body Fat Calculator", "體脂率計算器"],
  ["Body Surface Area Calculator", "體表面積計算器"],
  ["Calorie Burn Calculator", "卡路里消耗計算器"],
  ["Calorie Deficit Calculator", "熱量赤字計算器"],
  ["Calorie Intake Calculator", "熱量攝取計算器"],
  ["Calorie Calculator", "熱量計算器"],
  ["BMR Calculator", "基礎代謝率計算器"],
  ["TDEE Calculator", "每日消耗熱量計算器"],
  ["Ideal Weight Calculator", "理想體重計算器"],
  ["Healthy Weight Calculator", "健康體重計算器"],
  ["Weight Loss Calculator", "減重計算器"],
  ["Pregnancy Due Date Calculator", "預產期計算器"],
  ["Pregnancy Calculator", "懷孕週數計算器"],
  ["Premature Baby Corrected Age Calculator", "早產兒校正年齡計算器"],
  ["Pregnancy Weight Calculator", "孕期體重計算器"],
  ["Body Shape Calculator", "體型計算器"],
  ["Baby Formula Temperature Calculator", "配方奶溫度計算器"],
  ["Insurance Age Calculator", "保險年齡計算器"],
  ["Height Match Calculator", "身高配對計算器"],
  ["Target Heart Rate Calculator", "目標心率計算器"],
  ["Heart Rate Calculator", "心率計算器"],
  ["Ovulation Calculator", "排卵期計算器"],
  ["Running Pace Calculator", "跑步配速計算器"],
  ["Walking Pace Calculator", "步行配速計算器"],
  ["Sleep Calculator", "睡眠計算器"],
  ["Water Intake Calculator", "每日飲水量計算器"],
  ["Steps to Calories Calculator", "步數熱量計算器"],
  ["Steps to Miles Calculator", "步數換算英里計算器"],
  ["Waist to Hip Ratio Calculator", "腰臀比計算器"],
  ["Waist-To-Hip Ratio Calculator", "腰臀比計算器"],
  ["Lean Body Mass Calculator", "瘦體重計算器"],
  ["Protein Intake Calculator", "蛋白質攝取計算器"],
  ["Carb Calculator", "碳水化合物計算器"],
  ["Macro Calculator", "營養素計算器"],
  ["Loan Payment Calculator", "貸款還款計算器"],
  ["Mortgage Calculator", "房貸計算器"],
  ["Mortgage Payoff Calculator", "房貸提前還款計算器"],
  ["Mortgage Refinance Calculator", "房貸再融資計算器"],
  ["Mortgage Grace Period Calculator", "房貸寬限期計算器"],
  ["Auto Loan Calculator", "車貸計算器"],
  ["Student Loan Calculator", "學貸計算器"],
  ["Personal Loan Calculator", "個人信貸計算器"],
  ["Compound Interest Calculator", "複利計算器"],
  ["Simple Interest Calculator", "單利計算器"],
  ["Savings Goal Calculator", "儲蓄目標計算器"],
  ["365 Savings Plan Calculator", "365 存錢計畫計算器"],
  ["Emergency Fund Calculator", "緊急預備金計算器"],
  ["Retirement Calculator", "退休儲蓄計算器"],
  ["Rent vs Buy Calculator", "租屋與買房比較計算器"],
  ["Buy vs Rent Calculator", "買房 vs 租屋比較計算器"],
  ["Inflation Calculator", "通膨計算器"],
  ["Debt Payoff Calculator", "還債計畫計算器"],
  ["Debt Consolidation Calculator", "債務整合計算器"],
  ["Credit Card Payoff Calculator", "信用卡還款計算器"],
  ["Credit Card Debt Calculator", "信用卡債務計算器"],
  ["Salary Calculator", "薪資計算器"],
  ["Hourly to Salary Calculator", "時薪換算年薪計算器"],
  ["Hourly To Salary Calculator", "時薪換算年薪計算器"],
  ["Salary to Hourly Calculator", "年薪換算時薪計算器"],
  ["Overtime Calculator", "加班費計算器"],
  ["Payroll Calculator", "薪資單計算器"],
  ["Commission Calculator", "佣金計算器"],
  ["Tip Split Calculator", "小費分攤計算器"],
  ["Profit Margin Calculator", "利潤率計算器"],
  ["Shopify Profit Calculator", "Shopify 利潤計算器"],
  ["Etsy Fee Calculator", "Etsy 手續費計算器"],
  ["Markup Calculator", "加成率計算器"],
  ["Markup Vs Margin Calculator", "加成率 vs 利潤率比較計算器"],
  ["Markup vs Margin Calculator", "加成率 vs 利潤率比較計算器"],
  ["Break Even Calculator", "損益兩平計算器"],
  ["Break-Even Calculator", "損益兩平計算器"],
  ["ROI Calculator", "投資報酬率計算器"],
  ["ROAS Calculator", "廣告投資報酬率計算器"],
  ["CPM Calculator", "千次曝光成本計算器"],
  ["CPC Calculator", "單次點擊成本計算器"],
  ["CPA Calculator", "單次行動成本計算器"],
  ["Revenue Calculator", "營收計算器"],
  ["Discount Calculator", "折扣計算器"],
  ["Real Promotion Discount Calculator", "實際折扣計算器"],
  ["Hidden Cash Calculator", "隱藏成本計算器"],
  ["Sales Tax Calculator", "銷售稅計算器"],
  ["Tax-Inclusive Price Calculator", "含稅價格計算器"],
  ["Tax Refund Calculator", "退稅試算計算器"],
  ["Income Tax Calculator", "所得稅計算器"],
  ["Take Home Pay Calculator", "實領薪水計算器"],
  ["Take-Home Pay Calculator", "實領薪水計算器"],
  ["Effective Annual Rate Calculator", "有效年利率計算器"],
  ["Currency Converter", "匯率換算計算器"],
  ["Travel Exchange Rate Calculator", "旅遊匯率計算器"],
  ["Stock Profit Calculator", "股票獲利計算器"],
  ["Stock Profit Loss Calculator", "股票損益計算器"],
  ["Stock Profit/Loss Calculator", "股票損益計算器"],
  ["Stock Ex-Dividend Calculator", "股票除息計算器"],
  ["Stock Limit-Up/Limit-Down Calculator", "股票漲跌停計算器"],
  ["Crypto Profit Calculator", "加密貨幣獲利計算器"],
  ["Dividend Yield Calculator", "股息殖利率計算器"],
  ["Percentage Calculator", "百分比計算器"],
  ["Percentage Change Calculator", "百分比變化計算器"],
  ["Percentage Difference Calculator", "百分比差計算器"],
  ["Percentage Increase Calculator", "百分比增加計算器"],
  ["Percentage Decrease Calculator", "百分比減少計算器"],
  ["Tip Calculator", "小費計算器"],
  ["Discount Percentage Calculator", "折扣百分比計算器"],
  ["Tax Percentage Calculator", "稅率計算器"],
  ["Average Calculator", "平均數計算器"],
  ["Ratio Calculator", "比率計算器"],
  ["Golden Ratio Calculator", "黃金比例計算器"],
  ["Fraction Calculator", "分數計算器"],
  ["Square Root Calculator", "平方根計算器"],
  ["Exponent Calculator", "指數計算器"],
  ["Logarithm Calculator", "對數計算器"],
  ["GCD Calculator", "最大公因數計算器"],
  ["LCM Calculator", "最小公倍數計算器"],
  ["Permutation Calculator", "排列計算器"],
  ["Combination Calculator", "組合計算器"],
  ["Probability Calculator", "機率計算器"],
  ["Unit Price Calculator", "單價計算器"],
  ["Pricing Calculator", "定價計算器"],
  ["Length Conversion Calculator", "長度換算計算器"],
  ["Length Converter", "長度換算計算器"],
  ["Weight Conversion Calculator", "重量換算計算器"],
  ["Weight Converter", "重量換算計算器"],
  ["Temperature Conversion Calculator", "溫度換算計算器"],
  ["Temperature Converter", "溫度換算計算器"],
  ["Area Conversion Calculator", "面積換算計算器"],
  ["Tile Area Calculator", "磁磚面積計算器"],
  ["Square Footage Calculator", "平方英尺面積計算器"],
  ["Volume Conversion Calculator", "體積換算計算器"],
  ["Cup Volume Calculator", "杯量換算計算器"],
  ["PPM Concentration Converter", "PPM 濃度換算計算器"],
  ["Speed Conversion Calculator", "速度換算計算器"],
  ["Time Conversion Calculator", "時間換算計算器"],
  ["Time Speed Distance Calculator", "時間速度距離計算器"],
  ["Pressure Conversion Calculator", "壓力換算計算器"],
  ["Energy Conversion Calculator", "能量換算計算器"],
  ["Number Base Converter", "進位制換算計算器"],
  ["Base Conversion Calculator", "進位制換算計算器"],
  ["Age Calculator", "年齡計算器"],
  ["Date Difference Calculator", "日期差計算器"],
  ["Date Add Calculator", "日期加法計算器"],
  ["Date Subtract Calculator", "日期減法計算器"],
  ["Time Duration Calculator", "時長計算器"],
  ["Time Card Calculator", "打卡工時計算器"],
  ["Workday Calculator", "工作日計算器"],
  ["Countdown Calculator", "倒數計算器"],
  ["Time Zone Calculator", "時區轉換計算器"],
  ["Pace Calculator", "配速計算器"],
  ["Expression Calculator", "運算式計算器"],
  ["Math Expression Calculator", "數學運算式計算器"],
  ["Basic Calculator", "基礎計算器"],
  ["One-Line Expression Calculator", "單行運算式計算器"],
  ["Engineering Calculator", "工程計算器"],
  ["Scientific Calculator With History", "科學計算器（含紀錄）"],
  ["Calculation Notebook", "計算筆記本"],
  ["Text Statistics Calculator", "文字統計計算器"],
  ["Word Count Calculator", "字數計算計算器"],
  ["Character Count Calculator", "字元計算計算器"],
  ["Number List Statistics Calculator", "數字清單統計計算器"],
  ["List Picker Calculator", "清單抽籤計算器"],
  ["Random Number Calculator", "隨機數計算器"],
  ["Tally Counter", "計數器"],
  ["Reaction Test Score Calculator", "反應測試評分計算器"],
  ["Microwave Heating Time Calculator", "微波加熱時間計算器"],
  ["Power Bank Wh Calculator", "行動電源瓦時計算器"],
  ["Fuel Cost Calculator", "油費計算器"],
  ["Fuel Price Change Calculator", "油價變化計算器"],
  ["Gas Mileage Calculator", "油耗計算器"],
  ["MPG Calculator", "MPG 油耗計算器"],
  ["Taxi Fare Calculator", "計程車車資計算器"],
  ["Taiwan Taxi Fare Calculator", "台灣計程車車資計算器"],
  ["Hong Kong Taxi Fare Calculator", "香港的士車資計算器"],
  ["Driving Cost Calculator", "行車成本計算器"],
  ["Trip Cost Calculator", "旅遊成本計算器"],
  ["Distance Calculator", "距離計算器"],
  ["Map Distance Calculator", "地圖距離計算器"],
  ["Speed Calculator", "速度計算器"],
  ["Bike Cost Calculator", "自行車成本計算器"],
  ["Bicycle Gear Calculator", "自行車齒比計算器"],
  ["Gear Ratio RPM Calculator", "齒比 RPM 計算器"],
  ["Tire Size Upgrade Calculator", "輪胎升級計算器"],
  ["Electric Vehicle Charging Cost Calculator", "電動車充電成本計算器"],
  ["Parking Fee Calculator", "停車費計算器"],
  ["Concrete Calculator", "混凝土計算器"],
  ["Paint Calculator", "油漆計算器"],
  ["Tile Calculator", "磁磚計算器"],
  ["Wallpaper Calculator", "壁紙計算器"],
  ["Flooring Calculator", "地板計算器"],
  ["Roofing Calculator", "屋頂計算器"],
  ["Garden Calculator", "花園計算器"],
  ["Mulch Calculator", "覆蓋物計算器"],
  ["Gravel Calculator", "碎石計算器"],
  ["Sod Calculator", "草皮計算器"],
  ["Pool Volume Calculator", "泳池水量計算器"],
  ["BTU Calculator", "BTU 冷暖計算器"],
  ["Air Conditioner BTU Calculator", "冷氣 BTU 計算器"],
  ["Air Conditioner Electricity Cost Calculator", "冷氣電費計算器"],
  ["Room Area Calculator", "房間面積計算器"],
  ["Fence Calculator", "圍欄計算器"],
  ["Camera Distance Calculator", "相機距離計算器"],
  ["Depth Of Field Calculator", "景深計算器"],
  ["TV Viewing Distance Calculator", "電視觀看距離計算器"],
  ["Screen PPI Calculator", "螢幕 PPI 計算器"],
  ["Recipe Scaling Calculator", "食譜份量計算器"],
  ["Birthday Calculator", "生日計算器"],
  ["Anniversary Calculator", "紀念日計算器"],
  ["Split Bill Calculator", "帳單分攤計算器"],
  ["Party Drink Calculator", "派對飲品計算器"],
  ["Party Food Calculator", "派對食物計算器"],
  ["Reading Time Calculator", "閱讀時間計算器"],
  ["Speaking Time Calculator", "演講時間計算器"],
  ["Case Converter", "大小寫轉換計算器"],
  ["Shoe Size Converter", "鞋碼換算計算器"],
  ["Hex Calculator", "十六進位計算器"],
  ["Binary Calculator", "二進位計算器"],
  ["Octal Calculator", "八進位計算器"],
  ["Subnet Calculator", "子網路遮罩計算器"],
  ["Bandwidth Calculator", "頻寬計算器"],
  ["Blood Alcohol Calculator", "血中酒精濃度計算器"],
  ["Smoking Cost Calculator", "吸菸成本計算器"],
  ["Alcohol Spending Calculator", "酒精花費計算器"],
  ["Sleep Cycle Calculator", "睡眠週期計算器"],
  ["Sunrise/Sunset Daylight Calculator", "日出日落計算器"],
  ["Child Height Prediction Calculator", "兒童身高預測計算器"],
  ["Dog Age Calculator", "狗狗年齡計算器"],
  ["Rotating Savings Bid Calculator", "標會計算器"],
  ["Baseball Batting Average Calculator", "棒球打擊率計算器"],
  ["Baseball ERA Calculator", "棒球防禦率計算器"],
  ["Running Calories Calculator", "跑步熱量消耗計算器"],
  ["Exercise Calories Calculator", "運動熱量消耗計算器"],
  ["Freelance Rate Calculator", "自由工作者報價計算器"],
  ["Weekly Savings Challenge Calculator", "週存錢挑戰計算器"],
  ["Car Purchase Budget Calculator", "購車預算計算器"],
  ["Electricity Bill Calculator", "電費計算器"],
  ["Text Tools", "文字工具"],
  ["Aquarium Volume Calculator", "魚缸水量計算器"],
  ["Buy Vs. Rent Calculator", "買房 vs 租屋比較計算器"],
  ["Cat Age Calculator", "貓咪年齡計算器"],
  ["Shipping Cost Comparison Calculator", "運費比較計算器"],
  ["Concrete Cost Calculator", "混凝土成本計算器"],
  ["Kids Timer", "兒童計時器"],
  ["Interval Timer", "間歇計時器"],
  ["Stopwatch Session Calculator", "碼錶分段計算器"],
  ["Millisecond Stopwatch Planner", "毫秒碼錶計算器"],
  ["Countdown Alarm Planner", "倒數鬧鐘計算器"],
  ["Visual Countdown Alarm Planner", "視覺倒數鬧鐘計算器"],
  ["Cuckoo Clock Planner", "布穀鳥鐘計算器"],
  ["Pomodoro Timer", "番茄鐘計算器"],
  ["Calculator", "計算器"]
];

function translate(name) {
  if (!name) return null;
  for (const [en, zh] of dictionary) {
    if (name === en) return zh;
  }
  return null;
}

// Extract calculator id/name/slug from both formats:
//   1) Object literal: id: <num>, ..., name: "...", slug: "..."
//   2) Helper function: helper(<num>, "name", "slug", ...)
function extract(text) {
  const out = [];
  const slugSet = new Set();
  // pattern 1
  for (const m of text.matchAll(
    /id:\s*(\d+)[\s\S]{0,800}?name:\s*"([^"]+)"[\s\S]{0,400}?slug:\s*"([^"]+)"/g
  )) {
    const id_ = Number(m[1]);
    const name = m[2];
    const slug = m[3];
    if (!slugSet.has(slug)) {
      slugSet.add(slug);
      out.push({ id: id_, name, slug });
    }
  }
  // pattern 2: helper(id, "Name", "slug", ...)
  for (const m of text.matchAll(/\b\w+\(\s*(\d+)\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,/g)) {
    const id_ = Number(m[1]);
    const name = m[2];
    const slug = m[3];
    if (!slugSet.has(slug)) {
      slugSet.add(slug);
      out.push({ id: id_, name, slug });
    }
  }
  return out;
}

const dataText = readFileSync(dataPath, "utf8");
const expandedText = readFileSync(expandedPath, "utf8");

const categorySlugsList = new Set(["health", "finance", "math", "conversion", "date-time", "core-tools", "transit-mobility", "home-family", "lifestyle", "text", "tech", "sports", "time-tools", "media-tools"]);
const calculators = new Map();
for (const calc of [...extract(dataText), ...extract(expandedText)]) {
  if (!calculators.has(calc.slug)) {
    calculators.set(calc.slug, calc);
  }
}
const list = Array.from(calculators.values());

const locSource = readFileSync(locPath, "utf8");
const existingBlockMatch = locSource.match(
  /const calculatorTranslations:\s*Record<string,\s*CalculatorTranslation>\s*=\s*\{([\s\S]*?)\n\};/
);
const existing = {};
if (existingBlockMatch) {
  const body = existingBlockMatch[1];
  const entryRegex = /"([^"]+)":\s*\{([\s\S]*?)\n\s*\}/g;
  let m = entryRegex.exec(body);
  while (m !== null) {
    const slug = m[1];
    const entry = m[2];
    const name = entry.match(/name:\s*"([^"]*)"/)?.[1] ?? null;
    const shortDescription = entry.match(/shortDescription:\s*"([^"]*)"/)?.[1] ?? null;
    existing[slug] = { name, shortDescription };
    m = entryRegex.exec(body);
  }
}

const newEntries = {};
let translatedCount = 0;
let keptCount = 0;
let missingCount = 0;
const missing = [];

for (const calc of list) {
  if (categorySlugsList.has(calc.slug)) continue;
  const human = translate(calc.name);
  if (human) translatedCount += 1;
  else { missingCount += 1; missing.push(`${calc.slug} (${calc.name})`); }
  const previous = existing[calc.slug];
  const finalName = previous?.name ?? human ?? calc.name;
  if (previous?.name) keptCount += 1;
  newEntries[calc.slug] = {
    name: finalName,
    shortDescription: previous?.shortDescription ?? null
  };
}

const sortedEntries = Object.entries(newEntries)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([slug, entry]) => `    ${JSON.stringify(slug)}: ${JSON.stringify(entry.name)}`)
  .join(",\n");

const updated = locSource.replace(
  /const calculatorTranslations:\s*Record<string,\s*CalculatorTranslation>\s*=\s*\{[\s\S]*?\n\};/,
  "const calculatorTranslations: Record<string, CalculatorTranslation> = {\n" +
    sortedEntries +
    "\n};"
);

writeFileSync(locPath, updated, "utf8");

console.log(`已補齊 ${translatedCount} 個新翻譯，保留人工翻譯 ${keptCount} 個，缺少字典對照 ${missingCount} 個，共 ${list.length} 個計算器。`);
if (missing.length > 0) {
  console.log("缺少字典的 slug:");
  for (const m of missing.slice(0, 30)) console.log("  - " + m);
  if (missing.length > 30) console.log(`  ... 還有 ${missing.length - 30} 個`);
}
