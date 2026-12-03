/** Indian mobile numbers: 10 digits starting 6–9. */
export const isValidMobile = (digits: string) => /^[6-9]\d{9}$/.test(digits);

/** "9840122410" → "98401 22410" */
export const formatMobile = (digits: string) =>
  digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;

/** "9812345621" → "98XXXXXX21" (pending members on admin screens). */
export const maskMobile = (digits: string) =>
  digits.length === 10
    ? `${digits.slice(0, 2)}XXXXXX${digits.slice(8)}`
    : digits;
