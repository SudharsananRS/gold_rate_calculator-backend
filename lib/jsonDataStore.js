import { readFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { convertAcrossRates } from "./convertCurrency.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");

const TROY_OZ_GRAMS = 31.1034768;

let _exchange = null;
/** @type {{ date: Date; price: number; currency: string }[] | null} */
let _goldInrPerGram = null;

function parseRowDate(row) {
  const d = row?.date;
  if (d && typeof d === "object" && d.$date != null) {
    return new Date(d.$date);
  }
  if (typeof d === "string") {
    return new Date(d.includes("T") ? d : `${d}T12:00:00.000Z`);
  }
  return new Date(d);
}

function loadJson(path) {
  if (!existsSync(path)) {
    throw new Error(`Missing data file: ${path}`);
  }
  return JSON.parse(readFileSync(path, "utf8"));
}

function normalizeGoldRows(raw, ratesObj, base) {
  const out = [];
  for (const row of raw) {
    if (!row || row.price == null) continue;
    const date = parseRowDate(row);
    if (Number.isNaN(date.getTime())) continue;

    const cur = String(row.currency || "INR").toUpperCase();
    let priceInrPerGram;
    let outCurrency = "INR";

    if (cur === "INR") {
      priceInrPerGram = Number(row.price);
    } else if (cur === "USD" && row.symbol === "XAU") {
      const inrPerOz = convertAcrossRates(
        Number(row.price),
        "USD",
        "INR",
        ratesObj,
        base
      );
      if (inrPerOz == null) continue;
      priceInrPerGram = inrPerOz / TROY_OZ_GRAMS;
    } else {
      continue;
    }

    out.push({
      date,
      price: Math.round(priceInrPerGram * 1e4) / 1e4,
      currency: outCurrency,
    });
  }

  out.sort((a, b) => a.date - b.date);
  return out;
}

export function initJsonDataStore() {
  const exchangePath = join(DATA_DIR, "exchange-rates-seed.json");
  const goldPath = join(DATA_DIR, "gold-prices-seed.json");

  const ex = loadJson(exchangePath);
  const base = String(ex.base || "INR").toUpperCase();
  const ratesObj =
    ex.rates && typeof ex.rates === "object"
      ? Object.fromEntries(
          Object.entries(ex.rates).map(([k, v]) => [String(k).toUpperCase(), Number(v)])
        )
      : {};

  const rawGold = loadJson(goldPath);
  if (!Array.isArray(rawGold)) {
    throw new Error("gold-prices-seed.json must be a JSON array");
  }

  _exchange = { base, rates: ratesObj };
  _goldInrPerGram = normalizeGoldRows(rawGold, ratesObj, base);

  if (_goldInrPerGram.length === 0) {
    throw new Error("No usable gold price rows after loading data/*.json");
  }

  return {
    goldCount: _goldInrPerGram.length,
    base: _exchange.base,
  };
}

export function getExchangeSnapshot() {
  if (!_exchange) initJsonDataStore();
  return _exchange;
}

export function queryGoldPrices(currency, start, end) {
  if (!_goldInrPerGram) initJsonDataStore();
  const cur = String(currency || "INR").toUpperCase();

  const rows = _goldInrPerGram.filter(
    (r) =>
      r.currency === cur &&
      r.date >= start &&
      r.date <= end
  );

  let latest = null;
  for (let i = _goldInrPerGram.length - 1; i >= 0; i--) {
    const r = _goldInrPerGram[i];
    if (r.currency === cur) {
      latest = r;
      break;
    }
  }

  return { rows, latest };
}
