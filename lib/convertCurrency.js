/**
 * `rates[target]` = how many units of `target` equal 1 unit of `base`
 * (e.g. base INR, rates.USD = 0.0119 means 1 INR = 0.0119 USD).
 */
export function convertAcrossRates(amount, from, to, ratesObj, base) {
  if (!Number.isFinite(amount)) return null;
  const r = ratesObj;
  if (!r || typeof r !== "object") return null;

  const toBase = (currency, value) => {
    if (currency === base) return value;
    const rate = r[currency];
    if (rate == null || rate === 0) return null;
    return value / rate;
  };

  const fromBase = (currency, valueInBase) => {
    if (currency === base) return valueInBase;
    const rate = r[currency];
    if (rate == null) return null;
    return valueInBase * rate;
  };

  const inBase = toBase(from, amount);
  if (inBase == null) return null;
  return fromBase(to, inBase);
}
