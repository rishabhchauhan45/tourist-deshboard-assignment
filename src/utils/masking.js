/**
 * Mask a PAN number (e.g., ABCDE1234F -> ••••••234F).
 */
export function maskPAN(pan) {
  if (!pan || typeof pan !== 'string') return '—';
  const cleaned = pan.trim().toUpperCase();
  if (cleaned.length <= 4) return '•'.repeat(cleaned.length);
  return `${'•'.repeat(cleaned.length - 4)}${cleaned.slice(-4)}`;
}

/**
 * Mask an Aadhaar number (e.g., 123456789012 -> XXXX XXXX 9012).
 */
export function maskAadhaar(aadhaar) {
  if (!aadhaar || typeof aadhaar !== 'string') return '—';
  const digits = aadhaar.replace(/\D/g, '');
  if (digits.length < 4) return '•'.repeat(digits.length || 4);
  return `XXXX XXXX ${digits.slice(-4)}`;
}

/**
 * Mask a bank account number (e.g., 91827364551234 -> ••••••••••1234).
 */
export function maskBankAccount(accountNumber) {
  if (!accountNumber || typeof accountNumber !== 'string') return '—';
  const cleaned = accountNumber.replace(/\s+/g, '');
  if (cleaned.length <= 4) return '•'.repeat(cleaned.length);
  return `${'•'.repeat(cleaned.length - 4)}${cleaned.slice(-4)}`;
}

/**
 * Mask any embedded PAN or Aadhaar tokens inside free-form text.
 */
export function maskInlineSensitivePatterns(text) {
  if (typeof text !== 'string') return text;
  // Mask PAN pattern (5 letters + 4 digits + 1 letter)
  let safe = text.replace(/\b([A-Z]{5}[0-9]{4}[A-Z])\b/g, (match) => maskPAN(match));
  // Mask Aadhaar pattern (12 digits grouped or ungrouped)
  safe = safe.replace(/\b(\d{4}[\s-]?\d{4}[\s-]?\d{4})\b/g, (match) => maskAadhaar(match));
  return safe;
}

/**
 * Mask a value based on its field key name or pattern.
 */
export function maskSensitiveValue(key, value) {
  if (value === null || value === undefined || value === '') return '—';
  const lowerKey = String(key || '').toLowerCase();

  if (lowerKey.includes('pan')) {
    return maskPAN(String(value));
  }
  if (lowerKey.includes('aadhaar') || lowerKey.includes('aadhar')) {
    return maskAadhaar(String(value));
  }
  if (
    lowerKey.includes('account_number') ||
    lowerKey.includes('accountnumber') ||
    lowerKey.includes('bank_account') ||
    lowerKey.includes('acct_no') ||
    lowerKey === 'accountno'
  ) {
    return maskBankAccount(String(value));
  }

  if (typeof value === 'string') {
    return maskInlineSensitivePatterns(value);
  }
  return value;
}

/**
 * Deeply sanitize an object before any diagnostic logging so secrets never reach console.
 */
export function redactForLogging(input) {
  if (input === null || input === undefined) return input;
  if (typeof input === 'string') return maskInlineSensitivePatterns(input);
  if (typeof input !== 'object') return input;
  if (Array.isArray(input)) return input.map(redactForLogging);

  const out = {};
  for (const [k, v] of Object.entries(input)) {
    if (typeof v === 'object' && v !== null) {
      out[k] = redactForLogging(v);
    } else {
      out[k] = maskSensitiveValue(k, v);
    }
  }
  return out;
}
