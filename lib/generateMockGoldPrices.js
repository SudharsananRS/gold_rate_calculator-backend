/** Mock daily INR gold prices (24K, per gram) for India — last `years` calendar days from `endDate`. */

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addDays(d, n) {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

export function generateMockGoldPrices(years = 10, endDate = new Date()) {
  const end = new Date(endDate);
  const start = new Date(end);
  start.setUTCFullYear(start.getUTCFullYear() - years);

  const rnd = mulberry32(0x474f4c44);
  const rows = [];
  let price = 2850;

  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    const drift = 0.00012 + rnd() * 0.00008;
    const noise = (rnd() - 0.5) * 45;
    price = Math.max(2100, price * (1 + drift) + noise * 0.02);
    rows.push({
      date: d.toISOString().slice(0, 10),
      price: Math.round(price * 100) / 100,
      currency: "INR",
    });
  }

  return rows;
}
