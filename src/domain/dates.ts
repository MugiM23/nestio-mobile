import type { ISODate, MonthKey } from './types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad = (n: number) => String(n).padStart(2, '0');

export const toISODate = (d: Date): ISODate =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayISO = (): ISODate => toISODate(new Date());

export const monthOf = (date: ISODate): MonthKey => date.slice(0, 7);

const parts = (month: MonthKey) => {
  const [y, m] = month.split('-').map(Number);
  return { y, m };
};

export const daysInMonth = (month: MonthKey) => {
  const { y, m } = parts(month);
  return new Date(y, m, 0).getDate();
};

export const monthStart = (month: MonthKey): ISODate => `${month}-01`;
export const monthEnd = (month: MonthKey): ISODate =>
  `${month}-${pad(daysInMonth(month))}`;

export const addMonths = (month: MonthKey, delta: number): MonthKey => {
  const { y, m } = parts(month);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
};

/** "November 2026" */
export const monthLabel = (month: MonthKey) => {
  const { y, m } = parts(month);
  return `${MONTHS[m - 1]} ${y}`;
};

/** "Nov" */
export const monthShort = (month: MonthKey) =>
  MONTHS[parts(month).m - 1].slice(0, 3);

/** "28 Nov" */
export const shortDate = (date: ISODate) =>
  `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1].slice(
    0,
    3,
  )}`;

/** "02 Dec 2026" */
export const longDate = (date: ISODate) =>
  `${date.slice(8, 10)} ${MONTHS[Number(date.slice(5, 7)) - 1].slice(
    0,
    3,
  )} ${date.slice(0, 4)}`;

/** "1–15 Oct" when both dates share a month, else "28 Oct – 3 Nov". */
export const rangeLabel = (from: ISODate, to: ISODate) =>
  monthOf(from) === monthOf(to)
    ? `${Number(from.slice(8, 10))}–${shortDate(to)}`
    : `${shortDate(from)} – ${shortDate(to)}`;

/** ISO dates compare correctly as strings. */
export const maxDate = (a: ISODate, b: ISODate) => (a > b ? a : b);
export const minDate = (a: ISODate, b: ISODate) => (a < b ? a : b);
