/** Groups digits the Indian way: 1234567 → "12,34,567". */
const groupIndian = (n: number) => {
  const s = String(n);
  if (s.length <= 3) {
    return s;
  }
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${last3}`;
};

/**
 * Formats paise as rupees: 1111200 → "₹11,112", 334860 → "₹3,348.60".
 * Paise are shown only when non-zero.
 */
export function formatINR(paise: number) {
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(Math.round(paise));
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  return `${sign}₹${groupIndian(rupees)}${
    rem ? `.${String(rem).padStart(2, '0')}` : ''
  }`;
}

export const rupeesToPaise = (rupees: number) => Math.round(rupees * 100);

/** "₹" amount typed by a user → paise, or null if not a positive amount. */
export function parseRupees(input: string): number | null {
  const cleaned = input.replace(/[₹,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  const paise = rupeesToPaise(Number(cleaned));
  return paise > 0 ? paise : null;
}

/** "1.5%" style percentage with at most one decimal. */
export const formatPercent = (ratio: number) =>
  `${Math.round(ratio * 1000) / 10}%`;
