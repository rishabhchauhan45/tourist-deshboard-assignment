import { describe, it, expect, beforeEach } from 'vitest';
import { maskPAN, maskAadhaar, maskBankAccount, redactForLogging } from '../utils/masking';
import { formatHistoryDiff } from '../utils/historyFormatter';
import { INITIAL_HISTORY_BY_VENDOR } from '../data/treksAndHistory';
import {
  fetchVendorBusiness,
  fetchVendorById,
  fetchVendorHistory,
  fetchVendorMoney,
  resetDemoData,
  updateVendorStatus,
} from '../services/vendorService';
import { setApiConfig } from '../services/api';
import { ROLES } from '../utils/permissions';

describe('Sensitive data masking & History formatting', () => {
  it('masks PAN, Aadhaar, and bank account numbers consistently', () => {
    expect(maskPAN('AAQFS9024M')).toBe('••••••024M');
    expect(maskAadhaar('739104829021')).toBe('XXXX XXXX 9021');
    expect(maskBankAccount('00390501849027')).toBe('••••••••••9027');
  });

  it('redacts sensitive fields in objects before any logging', () => {
    const safe = redactForLogging({
      pan: 'AABCH4821K',
      aadhaar: '482910384712',
      bank_account: '50200048192741',
      note: 'Updated PAN AABCH4821K for vendor',
    });
    expect(safe.pan).not.toContain('AABCH');
    expect(safe.aadhaar).toBe('XXXX XXXX 4712');
    expect(safe.bank_account).toBe('••••••••••2741');
    expect(safe.note).not.toContain('AABCH4821K');
  });

  it('formats vendor 902 JSON history before/after values into readable masked lines', () => {
    const entry902 = INITIAL_HISTORY_BY_VENDOR['902'][0];
    const lines = formatHistoryDiff(entry902.before, entry902.after);

    const bankLine = lines.find((l) => l.key === 'bank_account');
    expect(bankLine).toBeDefined();
    expect(bankLine.beforeDisplay).toBe('••••••••••1102');
    expect(bankLine.afterDisplay).toBe('••••••••••9027');

    const aadhaarLine = lines.find((l) => l.key === 'aadhaar_number');
    expect(aadhaarLine).toBeDefined();
    expect(aadhaarLine.afterDisplay).toBe('XXXX XXXX 9021');

    const kycLine = lines.find((l) => l.key === 'kyc_status');
    expect(kycLine.text).toBe('KYC Status: VERIFIED → RE_VERIFICATION_REQUIRED');
  });
});

describe('API RBAC 403 enforcement & PII protection', () => {
  beforeEach(() => {
    setApiConfig({ minDelayMs: 5, maxDelayMs: 10, failureRate: 0 });
  });

  it('returns masked PAN, Aadhaar, and bank account from fetchVendorBusiness', async () => {
    const res = await fetchVendorBusiness('902');
    expect(res.success).toBe(true);
    expect(res.data.panMasked).toBe('••••••024M');
    expect(res.data.aadhaarMasked).toBe('XXXX XXXX 9021');
    expect(res.data.bankDetails.accountNumberMasked).toBe('••••••••••9027');
  });

  it('returns 403 Forbidden when SUPPORT tries to access Money endpoint', async () => {
    const res = await fetchVendorMoney('902', ROLES.SUPPORT);
    expect(res.success).toBe(false);
    expect(res.statusCode).toBe(403);
  });

  it('allows FINANCE to read Money endpoint but blocks status mutation with 403', async () => {
    const moneyRes = await fetchVendorMoney('902', ROLES.FINANCE);
    expect(moneyRes.success).toBe(true);

    const statusRes = await updateVendorStatus(
      '101',
      { action: 'suspend', reason: 'Audit', endDate: '2026-12-30' },
      { role: ROLES.FINANCE }
    );
    expect(statusRes.success).toBe(false);
    expect(statusRes.statusCode).toBe(403);
  });

  it('persists ADMIN status mutations and audit history in localStorage and supports resetDemoData()', async () => {
    resetDemoData();
    const res = await updateVendorStatus(
      '101',
      { action: 'suspend', reason: 'Winter permit audit', endDate: '2026-12-29' },
      { role: ROLES.ADMIN, actorName: 'Aarav Sharma (ADMIN)' }
    );
    expect(res.success).toBe(true);
    expect(res.data.status).toBe('suspended');

    const storedVendors = JSON.parse(window.localStorage.getItem('aorbo_vendors_store_v1'));
    const v101 = storedVendors.find((v) => v.id === '101');
    expect(v101.status).toBe('suspended');
    expect(v101.suspensionReason).toBe('Winter permit audit');

    const histRes = await fetchVendorHistory('101');
    expect(histRes.success).toBe(true);
    expect(histRes.data[0].action).toBe('Vendor Account Suspended');

    resetDemoData();
    const afterReset = await fetchVendorById('101');
    expect(afterReset.success).toBe(true);
    expect(afterReset.data.status).toBe('active');
  });
});
