/** Reads a typed points amount. Returns null unless it is above 0 with at most 2 decimals. */
export function parsePoints(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(clean)) return null;
  const value = Number(clean);
  return value > 0 ? value : null;
}
