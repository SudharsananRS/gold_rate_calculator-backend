import mongoose from "mongoose";

const exchangeRateSchema = new mongoose.Schema(
  {
    base: { type: String, required: true, default: "INR" },
    rates: { type: Map, of: Number, required: true },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

exchangeRateSchema.index({ base: 1 });

export default mongoose.model("ExchangeRate", exchangeRateSchema);
