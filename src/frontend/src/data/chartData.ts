export type PricePoint = {
  date: string;
  price: number;
  open: number;
  high: number;
  low: number;
  volume: number;
};

export function generatePriceHistory(
  basePrice: number,
  days = 90,
): PricePoint[] {
  const data: PricePoint[] = [];
  let price = basePrice * 0.85;
  const now = Date.now();
  for (let i = days; i >= 0; i--) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000);
    price = price * (1 + (Math.random() - 0.48) * 0.03);
    data.push({
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      price: Number.parseFloat(price.toFixed(2)),
      open: Number.parseFloat((price * (1 - Math.random() * 0.01)).toFixed(2)),
      high: Number.parseFloat((price * (1 + Math.random() * 0.015)).toFixed(2)),
      low: Number.parseFloat((price * (1 - Math.random() * 0.015)).toFixed(2)),
      volume: Math.floor(Math.random() * 50000000 + 10000000),
    });
  }
  return data;
}
