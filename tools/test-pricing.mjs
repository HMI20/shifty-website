// Checks the price maths in assets/pricing.js (the same file the page's calculator uses).
// build.mjs runs it first, so a wrong formula fails the build. Run alone: node tools/test-pricing.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { pathToFileURL } from "node:url";

const ctx = {};
vm.runInNewContext(readFileSync(new URL("../assets/pricing.js", import.meta.url), "utf8"), ctx);
const priceFor = ctx.rosterzoPrice;

// [employees, monthly total, first-year total]: up to 10 employees is the flat €49.99
// (€34.99 a month in year one); from 11 it is €4 per employee (€2.80 in year one).
const CASES = [
  [10, 49.99, 419.88], // 34.99 × 12
  [20, 80, 672], // 2.80 × 20 × 12
  [60, 240, 2016], // 2.80 × 60 × 12
  [100, 400, 3360], // 2.80 × 100 × 12
];

export function testPricing() {
  const bad = [];
  for (const [n, month, year] of CASES) {
    const m = priceFor(n, false).total;
    const y = priceFor(n, true);
    if (m !== month) bad.push(`${n} employees, monthly: got ${m}, expected ${month}`);
    if (y.total !== year) bad.push(`${n} employees, year one: got ${y.total}, expected ${year}`);
    // The shown sum must add up: unit × units × months = total
    if (Math.round(y.unit * y.units * y.months * 100) / 100 !== y.total) bad.push(`${n} employees: sum ${y.unit} × ${y.units} × ${y.months} ≠ ${y.total}`);
  }
  if (bad.length) throw new Error("Pricing test failed:\n" + bad.join("\n"));
  return CASES.length;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`pricing ok: ${testPricing()} cases`);
