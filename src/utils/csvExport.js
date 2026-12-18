import { formatINR } from './currency';
import { formatDateIST } from './date';

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  // Prevent CSV formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

/**
 * Export up to 5,000 vendor records into a CSV file without blocking the main UI thread.
 */
export async function exportVendorsToCsvAsync(vendors, { filename = 'aorbo-vendors-export.csv', onProgress } = {}) {
  const MAX_RECORDS = 5000;
  const CHUNK_SIZE = 250;
  const list = Array.isArray(vendors) ? vendors.slice(0, MAX_RECORDS) : [];

  const headers = [
    'Vendor ID (VIN)',
    'Business Name',
    'City',
    'State',
    'Status',
    'Total Treks',
    'Bookings',
    'Total Sales (INR)',
    'Joined Date (IST)',
    'Payout Issue',
    'Test Account',
  ];

  const rows = [headers.map(escapeCsvCell).join(',')];

  for (let i = 0; i < list.length; i += CHUNK_SIZE) {
    const chunk = list.slice(i, i + CHUNK_SIZE);
    for (const v of chunk) {
      const row = [
        v.vin,
        v.businessName,
        v.city,
        v.state || '',
        v.statusLabel || v.status,
        v.totalTreks,
        v.bookingsCount,
        formatINR(v.salesPaisa, { isPaisa: true }),
        formatDateIST(v.joinedAt),
        v.hasPayoutProblem ? 'Yes' : 'No',
        v.isTestAccount ? 'Yes' : 'No',
      ];
      rows.push(row.map(escapeCsvCell).join(','));
    }

    if (onProgress) {
      onProgress(Math.min(100, Math.round(((i + chunk.length) / Math.max(1, list.length)) * 100)));
    }

    // Yield to browser event loop between chunks so UI remains responsive
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const csvContent = '\uFEFF' + rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return list.length;
}
