import { describe, it, expect } from 'vitest';
import { parseToPaisa, sumPaisa, formatINR } from '../utils/currency';
import { getISTWeekStartKey, getISTWeekRange, formatDateIST, formatTimeIST, hasSuspensionEnded } from '../utils/date';
import { groupMoneyByISTWeeks, summarizeMoneyTotals } from '../utils/moneyGrouping';
import { MONEY_RECORDS_BY_VENDOR } from '../data/money';

describe('Currency parsing & INR formatting (paisa accuracy)', () => {
  it('parses decimal monetary strings into exact integer paisa without float drift', () => {
    expect(parseToPaisa('18450.50')).toBe(1845050);
    expect(parseToPaisa('-4250.75')).toBe(-425075);
    expect(parseToPaisa('₹1,23,456.78')).toBe(12345678);
    expect(parseToPaisa('19.99') + parseToPaisa('0.01')).toBe(2000);
    expect(parseToPaisa('')).toBe(0);
    expect(parseToPaisa(null)).toBe(0);
  });

  it('sums paisa values accurately including negative recoveries', () => {
    const total = sumPaisa(['15498.41', '20664.00', '-4250.75']);
    expect(total).toBe(3191166); // ₹31,911.66
  });

  it('formats INR with Indian grouping and negative prefix', () => {
    expect(formatINR(12345600, { isPaisa: true })).toBe('₹1,23,456');
    expect(formatINR(1845050, { isPaisa: true })).toBe('₹18,450.50');
    expect(formatINR(-425075, { isPaisa: true })).toBe('-₹4,250.75');
    expect(formatINR(0, { isPaisa: true })).toBe('₹0');
  });
});

describe('Asia/Kolkata (IST) week grouping & UTC midnight boundary', () => {
  it('assigns 2026-10-25T19:00:00Z (Monday 00:30 IST) to Monday week 2026-10-26', () => {
    expect(getISTWeekStartKey('2026-10-25T19:00:00Z')).toBe('2026-10-26');
  });

  it('assigns 2026-10-25T18:29:59Z (Sunday 23:59:59 IST) to previous week 2026-10-19', () => {
    expect(getISTWeekStartKey('2026-10-25T18:29:59Z')).toBe('2026-10-19');
  });

  it('assigns Sunday late night IST 2026-11-01T17:45:00Z (23:15 IST) to week 2026-10-26', () => {
    expect(getISTWeekStartKey('2026-11-01T17:45:00Z')).toBe('2026-10-26');
  });

  it('formats week range, IST dates as 29 Oct 2026, and times as 2:30 PM', () => {
    expect(getISTWeekRange('2026-10-26').rangeLabel).toBe('26 Oct 2026 – 1 Nov 2026');
    expect(formatDateIST('2026-10-29T09:00:00Z')).toBe('29 Oct 2026');
    expect(formatTimeIST('2026-10-29T09:00:00Z')).toBe('2:30 PM');
  });

  it('detects expired suspension dates accurately in IST', () => {
    expect(hasSuspensionEnded('2026-12-01', new Date('2026-12-14T10:00:00Z'))).toBe(true);
    expect(hasSuspensionEnded('2026-12-28', new Date('2026-12-14T10:00:00Z'))).toBe(false);
  });

  it('groups Vendor 902 money records into exact IST weeks and calculates totals to the paisa', () => {
    const weeks = groupMoneyByISTWeeks(MONEY_RECORDS_BY_VENDOR['902']);
    expect(weeks.length).toBe(2);

    const oct26Week = weeks.find((w) => w.weekStartKey === '2026-10-26');
    expect(oct26Week).toBeDefined();
    // Includes UTC midnight boundary record (PAY-902-01), failed payout (PAY-902-02), and recovery (PAY-902-03)
    expect(oct26Week.items.length).toBe(3);
    expect(oct26Week.hasFailedPayout).toBe(true);
    expect(oct26Week.hasNegativeRecovery).toBe(true);
    expect(oct26Week.grossPaisa).toBe(4305050); // 18450.50 + 24600.00 + 0
    expect(oct26Week.netPaisa).toBe(3191166); // 15498.41 + 20664.00 - 4250.75

    const summary = summarizeMoneyTotals(weeks);
    expect(summary.failedCount).toBe(1);
    expect(summary.recoveryCount).toBe(1);
    expect(summary.netPaisa).toBe(3191166 + 1276821);
  });
});
