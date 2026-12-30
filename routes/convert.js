import express from "express";
import { getExchangeSnapshot } from "../lib/jsonDataStore.js";
import { convertAcrossRates } from "../lib/convertCurrency.js";

const router = express.Router();

/** GET /api/convert?from=INR&to=USD&amount=100 */
router.get("/", (req, res) => {
  try {
    const from = String(req.query.from || "INR").toUpperCase();
    const to = String(req.query.to || "USD").toUpperCase();
    const amount = Number(req.query.amount);

    if (!Number.isFinite(amount)) {
      return res.status(400).json({ error: "Invalid or missing amount" });
    }

    const { base, rates } = getExchangeSnapshot();
    const baseUpper = String(base || "INR").toUpperCase();
    const ratesObj = rates || {};

    if (from === to) {
      return res.json({ from, to, amount, rate: 1, result: amount, base: baseUpper });
    }

    const result = convertAcrossRates(amount, from, to, ratesObj, baseUpper);
    if (result == null) {
      return res
        .status(400)
        .json({ error: `Unknown currency or missing rate for ${from}/${to}` });
    }

    const impliedRate = amount !== 0 ? result / amount : 0;

    res.json({
      from,
      to,
      amount,
      rate: Math.round(impliedRate * 1e8) / 1e8,
      result: Math.round(result * 1e6) / 1e6,
      base: baseUpper,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Conversion failed" });
  }
});

export default router;
