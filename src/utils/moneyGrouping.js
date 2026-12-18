import { parseToPaisa } from './currency';
import { getISTWeekStartKey, getISTWeekRange } from './date';

/**
 * Group trip-level money lines by Monday-Sunday weeks in Asia/Kolkata (IST),
 * calculating gross, commission, TDS, and net totals to exact integer paisa.
 */
export function groupMoneyByISTWeeks(records) {
  if (!Array.isArray(records) || records.length === 0) {
    return [];
  }

  const weekMap = new Map();

  for (const item of records) {
    const timestamp = item.tripDate || item.createdAt || item.settledAt;
    const weekStartKey = getISTWeekStartKey(timestamp);

    const grossPaisa = parseToPaisa(item.grossAmount);
    const commissionPaisa = parseToPaisa(item.commissionAmount);
    const tdsPaisa = parseToPaisa(item.tdsAmount);
    // Use supplied netAmount if provided, else compute gross - commission - tds
    const netPaisa =
      item.netAmount !== undefined && item.netAmount !== null && item.netAmount !== ''
        ? parseToPaisa(item.netAmount)
        : grossPaisa - commissionPaisa - tdsPaisa;

    if (!weekMap.has(weekStartKey)) {
      const { startLabel, endLabel, rangeLabel } = getISTWeekRange(weekStartKey);
      weekMap.set(weekStartKey, {
        weekStartKey,
        startLabel,
        endLabel,
        rangeLabel,
        items: [],
        grossPaisa: 0,
        commissionPaisa: 0,
        tdsPaisa: 0,
        netPaisa: 0,
        hasFailedPayout: false,
        hasNegativeRecovery: false,
      });
    }

    const bucket = weekMap.get(weekStartKey);
    const isFailed = String(item.payoutStatus || '').toUpperCase() === 'FAILED';
    const isNegativeRecovery = netPaisa < 0 || String(item.entryType || '').toLowerCase() === 'recovery';

    bucket.items.push({
      ...item,
      grossPaisa,
      commissionPaisa,
      tdsPaisa,
      netPaisa,
      isFailed,
      isNegativeRecovery,
    });

    bucket.grossPaisa += grossPaisa;
    bucket.commissionPaisa += commissionPaisa;
    bucket.tdsPaisa += tdsPaisa;
    bucket.netPaisa += netPaisa;
    if (isFailed) bucket.hasFailedPayout = true;
    if (isNegativeRecovery) bucket.hasNegativeRecovery = true;
  }

  // Sort weeks newest first, and items inside each week newest first
  const sortedWeeks = Array.from(weekMap.values()).sort((a, b) =>
    b.weekStartKey.localeCompare(a.weekStartKey)
  );

  for (const week of sortedWeeks) {
    week.items.sort((a, b) => {
      const ta = new Date(a.tripDate || a.createdAt || 0).getTime();
      const tb = new Date(b.tripDate || b.createdAt || 0).getTime();
      return tb - ta;
    });
  }

  return sortedWeeks;
}

/**
 * Compute aggregate totals across all money weeks in integer paisa.
 */
export function summarizeMoneyTotals(weeks) {
  if (!Array.isArray(weeks)) {
    return { grossPaisa: 0, commissionPaisa: 0, tdsPaisa: 0, netPaisa: 0, failedCount: 0, recoveryCount: 0 };
  }

  return weeks.reduce(
    (acc, w) => {
      acc.grossPaisa += w.grossPaisa || 0;
      acc.commissionPaisa += w.commissionPaisa || 0;
      acc.tdsPaisa += w.tdsPaisa || 0;
      acc.netPaisa += w.netPaisa || 0;
      for (const item of w.items || []) {
        if (item.isFailed) acc.failedCount += 1;
        if (item.isNegativeRecovery) acc.recoveryCount += 1;
      }
      return acc;
    },
    { grossPaisa: 0, commissionPaisa: 0, tdsPaisa: 0, netPaisa: 0, failedCount: 0, recoveryCount: 0 }
  );
}
