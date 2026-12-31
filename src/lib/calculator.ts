export type CostRow = { name: string; price: number; cycle: 'week' | 'month' | 'quarter' | 'year' };
/** How many times a price is paid in one year. */
const PER_YEAR = { week: 52, month: 12, quarter: 4, year: 1 } as const;
export function estimateCosts(rows: CostRow[]) {
  const monthly = rows.reduce((sum, r) => sum + (Number.isFinite(r.price) && r.price > 0 ? (r.price * PER_YEAR[r.cycle]) / 12 : 0), 0);
  return { monthly, annual: monthly * 12, fiveYear: monthly * 60 };
}
/** Accepts "9.99", "9,99" and "1.234,50"; anything else is null. */
export function parsePrice(text: string): number | null {
  const t = text.trim().replace(/[€\s]/g, '');
  if (!t) return null;
  const decimal = Math.max(t.lastIndexOf(','), t.lastIndexOf('.'));
  const digits = decimal >= 0 && t.length - decimal <= 3 ? `${t.slice(0, decimal).replace(/[.,]/g, '')}.${t.slice(decimal + 1)}` : t.replace(/[.,]/g, '');
  return /^\d*\.?\d*$/.test(digits) && /\d/.test(digits) ? Number(digits) : null;
}
