import "dotenv/config";
import express from "express";
import cors from "cors";
import goldPricesRouter from "./routes/goldPrices.js";
import convertRouter from "./routes/convert.js";
import { initJsonDataStore } from "./lib/jsonDataStore.js";

const PORT = Number(process.env.PORT) || 5000;

try {
  const { goldCount, base } = initJsonDataStore();
  console.log(`Loaded ${goldCount} gold points, FX base ${base} (data/*.json)`);
} catch (e) {
  console.error("Failed to load JSON data:", e.message);
  process.exit(1);
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, dataSource: "json" });
});

app.use("/api/gold-prices", goldPricesRouter);
app.use("/api/convert", convertRouter);

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
