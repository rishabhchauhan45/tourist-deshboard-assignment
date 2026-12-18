// Trip-level money records with string monetary inputs to verify paisa-accurate parsing,
// Asia/Kolkata Monday-Sunday grouping, UTC midnight boundaries, failed payouts, and negative recoveries.

export const MONEY_RECORDS_BY_VENDOR = {
  // Vendor 101: Supports deep link ?id=101&tab=money&week=2026-10-26
  '101': [
    {
      id: 'PAY-101-01',
      bookingId: 'BK-88412',
      trekName: 'Hampta Pass & Chandratal Traverse',
      tripDate: '2026-10-26T04:30:00Z', // 26 Oct 2026 10:00 AM IST (Mon, week 2026-10-26)
      grossAmount: '48500.00',
      commissionAmount: '7275.00',
      tdsAmount: '485.00',
      netAmount: '40740.00',
      payoutStatus: 'PAID',
      utr: 'HDFCR52026102800419',
      entryType: 'settlement',
    },
    {
      id: 'PAY-101-02',
      bookingId: 'BK-88459',
      trekName: 'Bhrigu Lake Alpine Ridge',
      tripDate: '2026-10-29T09:00:00Z', // 29 Oct 2026 2:30 PM IST (Thu, week 2026-10-26)
      grossAmount: '32400.50',
      commissionAmount: '4860.08',
      tdsAmount: '324.01',
      netAmount: '27216.41',
      payoutStatus: 'PAID',
      utr: 'HDFCR52026110100891',
      entryType: 'settlement',
    },
    {
      id: 'PAY-101-03',
      bookingId: 'BK-88504',
      trekName: 'Beas Kund Summit Camp',
      tripDate: '2026-11-01T17:45:00Z', // 1 Nov 2026 11:15 PM IST (Sun, still week 2026-10-26!)
      grossAmount: '21000.00',
      commissionAmount: '3150.00',
      tdsAmount: '210.00',
      netAmount: '17640.00',
      payoutStatus: 'PAID',
      utr: 'HDFCR52026110200312',
      entryType: 'settlement',
    },
    {
      id: 'PAY-101-04',
      bookingId: 'BK-89102',
      trekName: 'Kedarkantha Winter Snowline',
      tripDate: '2026-11-18T06:15:00Z', // Week 2026-11-16
      grossAmount: '64200.00',
      commissionAmount: '9630.00',
      tdsAmount: '642.00',
      netAmount: '53928.00',
      payoutStatus: 'PAID',
      utr: 'HDFCR52026112400118',
      entryType: 'settlement',
    },
    {
      id: 'PAY-101-05',
      bookingId: 'BK-89941',
      trekName: 'Brahmatal Ridge Expedition',
      tripDate: '2026-12-08T08:00:00Z', // Week 2026-12-07
      grossAmount: '55000.00',
      commissionAmount: '8250.00',
      tdsAmount: '550.00',
      netAmount: '46200.00',
      payoutStatus: 'PROCESSING',
      utr: 'PENDING',
      entryType: 'settlement',
    },
  ],

  // Vendor 902: Exact assessment test cases — UTC midnight boundary, failed payout, negative recovery
  '902': [
    {
      id: 'PAY-902-01',
      bookingId: 'BK-90211',
      trekName: 'Harishchandragad Konkankada Night Trek',
      // Crucial UTC midnight boundary case:
      // 2026-10-25T19:00:00Z is Sunday Oct 25 in UTC,
      // but Monday 2026-10-26 00:30 AM in Asia/Kolkata (+05:30) -> belongs to week 2026-10-26!
      tripDate: '2026-10-25T19:00:00Z',
      grossAmount: '18450.50',
      commissionAmount: '2767.58',
      tdsAmount: '184.51',
      netAmount: '15498.41',
      payoutStatus: 'PAID',
      utr: 'ICICR52026110200902',
      entryType: 'settlement',
    },
    {
      id: 'PAY-902-02',
      bookingId: 'BK-90218',
      trekName: 'Kalsubai Sunrise Summit',
      tripDate: '2026-10-29T09:00:00Z', // 29 Oct 2026, 2:30 PM IST (week 2026-10-26)
      grossAmount: '24600.00',
      commissionAmount: '3690.00',
      tdsAmount: '246.00',
      netAmount: '20664.00',
      payoutStatus: 'FAILED',
      failureReason: 'NEFT Return R03: Beneficiary account mismatch / frozen by issuing bank',
      utr: 'RETRY-REQ',
      entryType: 'settlement',
    },
    {
      id: 'PAY-902-03',
      bookingId: 'BK-90184',
      trekName: 'Sandan Valley Rappelling Batch (Cancelled)',
      tripDate: '2026-10-30T11:30:00Z', // 30 Oct 2026, 5:00 PM IST (week 2026-10-26)
      grossAmount: '0.00',
      commissionAmount: '0.00',
      tdsAmount: '0.00',
      netAmount: '-4250.75',
      payoutStatus: 'RECOVERED',
      recoveryReason: 'Negative recovery: Full customer refund adjustment after batch cancellation',
      utr: 'ADJ-902-REC',
      entryType: 'recovery',
    },
    {
      id: 'PAY-902-04',
      bookingId: 'BK-90090',
      trekName: 'Rajmachi Monsoon Trail',
      tripDate: '2026-10-20T05:30:00Z', // Week 2026-10-19
      grossAmount: '15200.25',
      commissionAmount: '2280.04',
      tdsAmount: '152.00',
      netAmount: '12768.21',
      payoutStatus: 'PAID',
      utr: 'ICICR52026102600112',
      entryType: 'settlement',
    },
  ],

  '103': [
    {
      id: 'PAY-103-01',
      bookingId: 'BK-77102',
      trekName: 'Markha Valley Traverse',
      tripDate: '2026-10-28T06:00:00Z',
      grossAmount: '82000.00',
      commissionAmount: '12300.00',
      tdsAmount: '820.00',
      netAmount: '68880.00',
      payoutStatus: 'PAID',
      utr: 'SBINR52026110300771',
      entryType: 'settlement',
    },
  ],
};

export function getMoneyRecordsForVendor(vendor) {
  if (!vendor) return [];
  if (MONEY_RECORDS_BY_VENDOR[vendor.id]) {
    return MONEY_RECORDS_BY_VENDOR[vendor.id];
  }
  if (vendor.bookingsCount === 0) return [];

  // Deterministic realistic money lines for other active/suspended vendors
  const baseGross = Math.max(12000, Math.round((vendor.salesPaisa / 100) * 0.14));
  const comm = (baseGross * 0.15).toFixed(2);
  const tds = (baseGross * 0.01).toFixed(2);
  const net = (baseGross - Number(comm) - Number(tds)).toFixed(2);

  const lines = [
    {
      id: `PAY-${vendor.id}-01`,
      bookingId: `BK-${vendor.id}01`,
      trekName: `${vendor.city} Signature Ridge Trek`,
      tripDate: '2026-10-28T07:30:00Z',
      grossAmount: baseGross.toFixed(2),
      commissionAmount: comm,
      tdsAmount: tds,
      netAmount: net,
      payoutStatus: vendor.hasPayoutProblem ? 'FAILED' : 'PAID',
      failureReason: vendor.hasPayoutProblem
        ? 'Pending GST invoice verification & bank penny-drop recheck'
        : undefined,
      utr: vendor.hasPayoutProblem ? 'ON-HOLD' : `UTR${vendor.id}20261102`,
      entryType: 'settlement',
    },
    {
      id: `PAY-${vendor.id}-02`,
      bookingId: `BK-${vendor.id}02`,
      trekName: `${vendor.city} Alpine Basecamp`,
      tripDate: '2026-11-19T08:00:00Z',
      grossAmount: (baseGross * 0.8).toFixed(2),
      commissionAmount: (baseGross * 0.8 * 0.15).toFixed(2),
      tdsAmount: (baseGross * 0.8 * 0.01).toFixed(2),
      netAmount: (baseGross * 0.8 * 0.84).toFixed(2),
      payoutStatus: 'PAID',
      utr: `UTR${vendor.id}20261124`,
      entryType: 'settlement',
    },
  ];

  return lines;
}
