/**
 * Writes data/gold-prices-seed.json — mock daily INR gold (24K, per gram), last 10 years.
 * Run: node scripts/buildGoldPricesSeedJson.js
 */
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { generateMockGoldPrices } from "../lib/generateMockGoldPrices.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "data", "gold-prices-seed.json");

const rows = generateMockGoldPrices(10);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(rows, null, 0), "utf8");
console.log(`Wrote ${rows.length} rows to ${OUT}`);
