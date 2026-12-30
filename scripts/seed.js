import "dotenv/config";
import { readFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import GoldPrice from "../models/GoldPrice.js";
import ExchangeRate from "../models/ExchangeRate.js";
import { generateMockGoldPrices } from "../lib/generateMockGoldPrices.js";
import { mongooseConnectOptions } from "../lib/mongoOptions.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gold_rate_calculator";

function loadGoldRowsFromJson() {
  const jsonPath = join(__dirname, "..", "data", "gold-prices-seed.json");
  if (!existsSync(jsonPath)) return null;
  const raw = readFileSync(jsonPath, "utf8");
  return JSON.parse(raw);
}

async function seed() {
  await mongoose.connect(MONGODB_URI, mongooseConnectOptions(MONGODB_URI));
  const exchangePath = join(__dirname, "..", "data", "exchange-rates-seed.json");
  const exchange = JSON.parse(readFileSync(exchangePath, "utf8"));

  await ExchangeRate.deleteMany({});
  await ExchangeRate.create({
    base: exchange.base,
    rates: exchange.rates,
  });

  const fromFile = loadGoldRowsFromJson();
  const goldRows = fromFile ?? generateMockGoldPrices(10);
  if (!fromFile) {
    console.log("Using in-memory mock gold series (optional: node scripts/buildGoldPricesSeedJson.js).");
  }

  await GoldPrice.deleteMany({ currency: "INR" });
  const docs = goldRows.map((r) => ({
    date: new Date(r.date + "T12:00:00.000Z"),
    price: r.price,
    currency: r.currency || "INR",
  }));
  const chunk = 2000;
  for (let i = 0; i < docs.length; i += chunk) {
    await GoldPrice.insertMany(docs.slice(i, i + chunk), { ordered: false });
  }

  console.log(`Seeded ${docs.length} gold prices and exchange rates (${exchange.base}).`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
