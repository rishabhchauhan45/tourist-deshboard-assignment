/**
 * Parse a monetary input (string or number) into integer paisa accurately,
 * avoiding IEEE-754 floating point drift.
 * Examples:
 *  "1234.56" -> 123456
 *  "-450.5"  -> -45050
 *  "₹1,23,456.00" -> 12345600
 *  null / "" / invalid -> 0
 */
export function parseToPaisa(value) {
  if (value === null || value === undefined || value === '') return 0;

  let str = typeof value === 'number' ? value.toString() : String(value);
  str = str.replace(/[₹,\s]/g, '').trim();
  if (!str) return 0;

  const match = str.match(/^([+-])?(\d*)(?:\.(\d*))?$/);
  if (!match) return 0;

  const [, signSymbol, wholePartRaw = '', fracPartRaw = ''] = match;
  if (!wholePartRaw && !fracPartRaw) return 0;

  const sign = signSymbol === '-' ? -1 : 1;
  const whole = wholePartRaw ? parseInt(wholePartRaw, 10) : 0;

  // Pad to at least 3 fractional digits to round half-up accurately to 2 decimals (paisa)
  const paddedFrac = `${fracPartRaw}000`;
  let paisa = parseInt(paddedFrac.slice(0, 2), 10);
  const thirdDigit = parseInt(paddedFrac[2], 10);

  let totalPaisa = whole * 100 + paisa;
  if (thirdDigit >= 5) {
    totalPaisa += 1;
  }

  return totalPaisa === 0 ? 0 : sign * totalPaisa;
}

/**
 * Sum an array of monetary values (strings, numbers, or already-paisa integers).
 */
export function sumPaisa(values, { alreadyPaisa = false } = {}) {
  if (!Array.isArray(values)) return 0;
  return values.reduce((acc, item) => {
    const p = alreadyPaisa ? (Number.isInteger(item) ? item : Math.round(Number(item) || 0)) : parseToPaisa(item);
    return acc + p;
  }, 0);
}

/**
 * Format an amount in Indian Rupees (e.g. ₹1,23,456 or -₹1,234.50).
 * Accepts either integer paisa (default when isPaisa=true) or rupee value.
 */
export function formatINR(amount, { isPaisa = true, showZeroPaisa = false } = {}) {
  const paisa = isPaisa ? (Number.isFinite(amount) ? Math.round(amount) : 0) : parseToPaisa(amount);
  const isNegative = paisa < 0;
  const absPaisa = Math.abs(paisa);
  const wholeRupees = Math.floor(absPaisa / 100);
  const remPaisa = absPaisa % 100;

  const formattedWhole = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(wholeRupees);

  const shouldShowDecimals = showZeroPaisa || remPaisa !== 0;
  const decimalSuffix = shouldShowDecimals ? `.${String(remPaisa).padStart(2, '0')}` : '';

  return `${isNegative ? '-' : ''}₹${formattedWhole}${decimalSuffix}`;
}
