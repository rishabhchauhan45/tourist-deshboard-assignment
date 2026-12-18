import { maskSensitiveValue } from './masking';
import { formatDateIST } from './date';

const FIELD_LABELS = {
  status: 'Account Status',
  kycStatus: 'KYC Status',
  kyc_status: 'KYC Status',
  pan: 'PAN Number',
  panNumber: 'PAN Number',
  pan_number: 'PAN Number',
  aadhaar: 'Aadhaar Number',
  aadhar: 'Aadhaar Number',
  aadhaarNumber: 'Aadhaar Number',
  aadhaar_number: 'Aadhaar Number',
  bankAccount: 'Bank Account',
  bank_account: 'Bank Account',
  accountNumber: 'Bank Account Number',
  account_number: 'Bank Account Number',
  ifsc: 'IFSC Code',
  bankName: 'Bank Name',
  payoutPaused: 'Payouts Paused',
  payout_paused: 'Payouts Paused',
  payoutPauseReason: 'Payout Pause Reason',
  suspensionReason: 'Suspension Reason',
  suspensionEndDate: 'Suspension End Date',
  banReason: 'Ban Reason',
  commissionRate: 'Commission Rate',
  email: 'Email',
  phone: 'Phone',
  city: 'City',
};

function parseJsonSafe(raw) {
  if (!raw) return {};
  if (typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

function formatReadableValue(key, val) {
  if (val === null || val === undefined || val === '') return 'None';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';

  const masked = maskSensitiveValue(key, val);
  if (masked !== val) return String(masked);

  const lower = key.toLowerCase();
  if (lower.includes('date') && typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
    return formatDateIST(val);
  }
  if (typeof val === 'object') {
    return Object.entries(val)
      .map(([k, v]) => `${humanizeKey(k)}: ${formatReadableValue(k, v)}`)
      .join(', ');
  }
  return String(val);
}

export function humanizeKey(key) {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  return String(key)
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Convert before/after JSON objects or strings into human-readable diff entries,
 * masking sensitive fields like PAN, Aadhaar, and bank account numbers.
 */
export function formatHistoryDiff(beforeRaw, afterRaw) {
  const beforeObj = parseJsonSafe(beforeRaw);
  const afterObj = parseJsonSafe(afterRaw);

  const allKeys = Array.from(new Set([...Object.keys(beforeObj), ...Object.keys(afterObj)]));
  const lines = [];

  for (const key of allKeys) {
    const prev = beforeObj[key];
    const next = afterObj[key];
    if (JSON.stringify(prev) === JSON.stringify(next)) continue;

    const label = humanizeKey(key);
    const beforeDisplay = formatReadableValue(key, prev);
    const afterDisplay = formatReadableValue(key, next);

    lines.push({
      key,
      label,
      beforeDisplay,
      afterDisplay,
      text: `${label}: ${beforeDisplay} → ${afterDisplay}`,
    });
  }

  return lines;
}
