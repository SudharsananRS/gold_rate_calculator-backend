import mongoose from "mongoose";

const goldPriceSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, index: true },
    price: { type: Number, required: true },
    currency: { type: String, default: "INR" },
  },
  { timestamps: false }
);

goldPriceSchema.index({ date: 1, currency: 1 }, { unique: true });

export default mongoose.model("GoldPrice", goldPriceSchema);
