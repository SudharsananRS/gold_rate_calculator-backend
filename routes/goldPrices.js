import express from "express";
import { queryGoldPrices } from "../lib/jsonDataStore.js";

const router = express.Router();

const RANGE_MS = {
  "1D": 1 * 24 * 60 * 60 * 1000,
  "7D": 7 * 24 * 60 * 60 * 1000,
  "1M": 30 * 24 * 60 * 60 * 1000,
  "1Y": 365 * 24 * 60 * 60 * 1000,
  "3Y": 3 * 365 * 24 * 60 * 60 * 1000,
  "5Y": 5 * 365 * 24 * 60 * 60 * 1000,
  "10Y": 10 * 365 * 24 * 60 * 60 * 1000,
};

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** GET /api/gold-prices?range=1D|7D|...|10Y or ?from=&to= */
router.get("/", (req, res) => {
  try {
    const { range, from, to, currency = "INR" } = req.query;
    let start;
    let end = new Date();

    const fromD = parseDate(from);
    const toD = parseDate(to);

    if (fromD && toD) {
      start = fromD;
      end = toD;
    } else if (range && RANGE_MS[range]) {
      start = new Date(end.getTime() - RANGE_MS[range]);
    } else {
      start = new Date(end.getTime() - RANGE_MS["1D"]);
    }

    let { rows, latest } = queryGoldPrices(currency, start, end);

    if (
      rows.length === 0 &&
      latest?.date &&
      !(fromD && toD) &&
      latest.date < end
    ) {
      const anchor = latest.date;
      const span =
        range && RANGE_MS[range]
          ? RANGE_MS[range]
          : RANGE_MS["1D"];
      end = anchor;
      start = new Date(end.getTime() - span);
      ({ rows, latest } = queryGoldPrices(currency, start, end));
    }

    res.json({
      currency,
      range: range || (from && to ? "custom" : "1D"),
      start: start.toISOString(),
      end: end.toISOString(),
      count: rows.length,
      latestPrice: latest?.price ?? null,
      latestDate: latest?.date ?? null,
      prices: rows.map((r) => ({
        date: r.date,
        price: r.price,
        currency: r.currency,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load gold prices" });
  }
});

export default router;
