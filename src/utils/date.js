export const ASIA_KOLKATA_TZ = 'Asia/Kolkata';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Extract calendar & clock parts strictly in Asia/Kolkata regardless of host OS timezone.
 */
export function getISTParts(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: ASIA_KOLKATA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value;
    }
  }

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour === '24' ? '0' : parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: parts.weekday,
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
  };
}

/**
 * Return the Monday YYYY-MM-DD key in Asia/Kolkata for any timestamp.
 * Monday-Sunday week boundary strictly calculated in IST.
 */
export function getISTWeekStartKey(dateInput) {
  const parts = getISTParts(dateInput);
  if (!parts) return 'unknown';

  const utcCalendar = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const dayOfWeek = utcCalendar.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  utcCalendar.setUTCDate(utcCalendar.getUTCDate() - diffToMonday);

  const y = utcCalendar.getUTCFullYear();
  const m = String(utcCalendar.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utcCalendar.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Given a Monday YYYY-MM-DD key, return { startLabel, endLabel, rangeLabel } e.g. "26 Oct 2026 – 1 Nov 2026".
 */
export function getISTWeekRange(weekStartKey) {
  const match = String(weekStartKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { startLabel: 'Unknown', endLabel: 'Unknown', rangeLabel: 'Unknown Week' };
  }

  const start = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const end = new Date(start.getTime());
  end.setUTCDate(end.getUTCDate() + 6);

  const fmt = (d) => `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const startLabel = fmt(start);
  const endLabel = fmt(end);
  return {
    startLabel,
    endLabel,
    rangeLabel: `${startLabel} – ${endLabel}`,
  };
}

/**
 * Format date as "29 Oct 2026" in Asia/Kolkata.
 */
export function formatDateIST(dateInput) {
  if (!dateInput) return '—';
  // Handle pure YYYY-MM-DD directly as IST calendar date
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [y, m, d] = dateInput.trim().split('-').map(Number);
    return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
  }
  const parts = getISTParts(dateInput);
  if (!parts) return '—';
  return `${parts.day} ${MONTHS_SHORT[parts.month - 1]} ${parts.year}`;
}

/**
 * Format time as "2:30 PM" in Asia/Kolkata.
 */
export function formatTimeIST(dateInput) {
  if (!dateInput) return '—';
  const parts = getISTParts(dateInput);
  if (!parts) return '—';
  const period = parts.hour >= 12 ? 'PM' : 'AM';
  const hour12 = parts.hour % 12 || 12;
  const min = String(parts.minute).padStart(2, '0');
  return `${hour12}:${min} ${period}`;
}

/**
 * Format date and time as "29 Oct 2026, 2:30 PM" in Asia/Kolkata.
 */
export function formatDateTimeIST(dateInput) {
  if (!dateInput) return '—';
  const d = formatDateIST(dateInput);
  const t = formatTimeIST(dateInput);
  if (d === '—') return '—';
  return `${d}, ${t}`;
}

/**
 * Determine whether a suspension end date has passed in Asia/Kolkata.
 */
export function hasSuspensionEnded(endDateInput, referenceDate = new Date()) {
  if (!endDateInput) return false;
  if (typeof endDateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(endDateInput.trim())) {
    const nowParts = getISTParts(referenceDate);
    if (!nowParts) return false;
    return nowParts.dateKey > endDateInput.trim();
  }
  const end = new Date(endDateInput);
  if (Number.isNaN(end.getTime())) return false;
  return referenceDate.getTime() > end.getTime();
}
