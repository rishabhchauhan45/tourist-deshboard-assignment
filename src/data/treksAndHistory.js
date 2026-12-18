import { DESTINATION_PHOTOS, getPhotoForLocation } from './media';

export const TREKS_BY_VENDOR = {
  '101': [
    {
      id: 'TRK-101-1',
      name: 'Hampta Pass Trek',
      location: 'Manali → Lahaul, Himachal Pradesh',
      image: DESTINATION_PHOTOS.hampta.src,
      pricePaisa: 1249900,
      approvalStatus: 'APPROVED',
      departureCount: 18,
      available: true,
      durationDays: 5,
      difficulty: 'Moderate',
      altitude: '14,100 ft',
    },
    {
      id: 'TRK-101-2',
      name: 'Bhrigu Lake Trek',
      location: 'Gulaba, Manali, Himachal Pradesh',
      image: DESTINATION_PHOTOS.valleyOfFlowers.src,
      pricePaisa: 899900,
      approvalStatus: 'APPROVED',
      departureCount: 14,
      available: true,
      durationDays: 4,
      difficulty: 'Easy-Moderate',
      altitude: '14,009 ft',
    },
    {
      id: 'TRK-101-3',
      name: 'Kedarkantha Winter Trek',
      location: 'Sankri, Uttarkashi, Uttarakhand',
      image: DESTINATION_PHOTOS.kedarkantha.src,
      pricePaisa: 799900,
      approvalStatus: 'APPROVED',
      departureCount: 12,
      available: true,
      durationDays: 5,
      difficulty: 'Easy-Moderate',
      altitude: '12,500 ft',
    },
    {
      id: 'TRK-101-4',
      name: 'Pin Parvati High Pass Expedition',
      location: 'Kullu → Spiti Valley, Himachal Pradesh',
      image: DESTINATION_PHOTOS.spiti.src,
      pricePaisa: 2850000,
      approvalStatus: 'PENDING_REVIEW',
      departureCount: 2,
      available: false,
      durationDays: 11,
      difficulty: 'Challenging',
      altitude: '17,457 ft',
    },
  ],
  '902': [
    {
      id: 'TRK-902-1',
      name: 'Harishchandragad Konkankada Night Trek',
      location: 'Ahmednagar, Maharashtra',
      image: DESTINATION_PHOTOS.rishikesh.src,
      pricePaisa: 185000,
      approvalStatus: 'APPROVED',
      departureCount: 24,
      available: true,
      durationDays: 2,
      difficulty: 'Moderate',
      altitude: '4,671 ft',
    },
    {
      id: 'TRK-902-2',
      name: 'Kalsubai Sunrise Summit',
      location: 'Bhandardara, Maharashtra',
      image: DESTINATION_PHOTOS.nainital.src,
      pricePaisa: 149900,
      approvalStatus: 'APPROVED',
      departureCount: 31,
      available: true,
      durationDays: 1,
      difficulty: 'Easy-Moderate',
      altitude: '5,400 ft',
    },
    {
      id: 'TRK-902-3',
      name: 'Sandan Valley Rappelling & Camp',
      location: 'Samrad, Maharashtra',
      image: DESTINATION_PHOTOS.shillong.src,
      pricePaisa: 279900,
      approvalStatus: 'CHANGES_REQUESTED',
      departureCount: 0,
      available: false,
      durationDays: 2,
      difficulty: 'Moderate-Hard',
      altitude: '3,200 ft',
    },
  ],
};

const REAL_TREK_CATALOG = [
  { name: 'Kedarkantha Winter Trek', altitude: '12,500 ft', durationDays: 5, difficulty: 'Easy-Moderate' },
  { name: 'Brahmatal Trek', altitude: '12,250 ft', durationDays: 6, difficulty: 'Easy-Moderate' },
  { name: 'Valley of Flowers Trek', altitude: '14,400 ft', durationDays: 6, difficulty: 'Moderate' },
  { name: 'Kuari Pass Trek', altitude: '12,516 ft', durationDays: 6, difficulty: 'Easy-Moderate' },
  { name: 'Dayara Bugyal Trek', altitude: '11,830 ft', durationDays: 5, difficulty: 'Easy' },
  { name: 'Markha Valley Trek', altitude: '17,260 ft', durationDays: 8, difficulty: 'Challenging' },
  { name: 'Goechala Trek', altitude: '16,207 ft', durationDays: 10, difficulty: 'Challenging' },
  { name: 'Har Ki Dun Trek', altitude: '11,700 ft', durationDays: 7, difficulty: 'Moderate' },
  { name: 'Nag Tibba Trek', altitude: '9,915 ft', durationDays: 2, difficulty: 'Easy' },
  { name: 'Tarsar Marsar Trek', altitude: '13,201 ft', durationDays: 6, difficulty: 'Moderate' },
];

export function getTreksForVendor(vendor) {
  if (!vendor) return [];
  if (TREKS_BY_VENDOR[vendor.id]) return TREKS_BY_VENDOR[vendor.id];
  if (vendor.totalTreks === 0) return [];

  const count = Math.min(vendor.totalTreks, 5);
  return Array.from({ length: count }, (_, i) => {
    const tpl = REAL_TREK_CATALOG[(Number(vendor.id) + i) % REAL_TREK_CATALOG.length];
    const photo = getPhotoForLocation(`${tpl.name} ${vendor.city} ${vendor.state}`, Number(vendor.id) + i);
    return {
      id: `TRK-${vendor.id}-${i + 1}`,
      name: tpl.name,
      location: `${vendor.city}, ${vendor.state}`,
      image: photo.src,
      pricePaisa: (4999 + i * 2400) * 100,
      approvalStatus: vendor.status === 'waiting' ? 'PENDING_REVIEW' : i === 3 ? 'PENDING_REVIEW' : 'APPROVED',
      departureCount: vendor.status === 'active' ? 6 + i * 3 : 0,
      available: vendor.status === 'active' && i < 3,
      durationDays: tpl.durationDays,
      difficulty: tpl.difficulty,
      altitude: tpl.altitude,
    };
  });
}

// Supplied / reference history records including vendor 902 with JSON before/after & sensitive values
export const INITIAL_HISTORY_BY_VENDOR = {
  '902': [
    {
      id: 'HIST-902-03',
      actorName: 'Ananya Singh (Finance Ops)',
      actorRole: 'FINANCE',
      action: 'Payout Hold & Bank Re-verification Triggered',
      changedAt: '2026-10-30T09:00:00Z',
      before: {
        payout_paused: false,
        kyc_status: 'VERIFIED',
        bank_account: '00390501841102',
        pan_number: 'AAQFS9024M',
      },
      after: {
        payout_paused: true,
        kyc_status: 'RE_VERIFICATION_REQUIRED',
        bank_account: '00390501849027',
        pan_number: 'AAQFS9024M',
        aadhaar_number: '739104829021',
      },
    },
    {
      id: 'HIST-902-02',
      actorName: 'Aarav Sharma (Admin)',
      actorRole: 'ADMIN',
      action: 'Commission Tier Updated',
      changedAt: '2026-08-14T11:15:00Z',
      before: { commissionRate: '18%', status: 'active' },
      after: { commissionRate: '15%', status: 'active' },
    },
    {
      id: 'HIST-902-01',
      actorName: 'System Onboarding',
      actorRole: 'ADMIN',
      action: 'Vendor KYC Approved',
      changedAt: '2025-01-24T08:00:00Z',
      before: { kyc_status: 'PENDING_REVIEW', status: 'waiting' },
      after: { kyc_status: 'VERIFIED', status: 'active' },
    },
  ],
  '101': [
    {
      id: 'HIST-101-02',
      actorName: 'Aarav Sharma (Admin)',
      actorRole: 'ADMIN',
      action: 'Verified Annual Safety & Permit Renewal',
      changedAt: '2026-10-12T06:45:00Z',
      before: { kyc_status: 'EXPIRING_SOON', pan_number: 'AABCH4821K' },
      after: { kyc_status: 'VERIFIED', pan_number: 'AABCH4821K' },
    },
    {
      id: 'HIST-101-01',
      actorName: 'Ananya Singh (Finance)',
      actorRole: 'FINANCE',
      action: 'Settlement Bank Account Updated',
      changedAt: '2025-06-03T10:20:00Z',
      before: { bank_account: '50200048190012', ifsc: 'HDFC0001842' },
      after: { bank_account: '50200048192741', ifsc: 'HDFC0001842' },
    },
  ],
  '103': [
    {
      id: 'HIST-103-01',
      actorName: 'Aarav Sharma (Admin)',
      actorRole: 'ADMIN',
      action: 'Vendor Account Suspended',
      changedAt: '2026-11-15T09:00:00Z',
      before: { status: 'active', suspensionEndDate: null },
      after: {
        status: 'suspended',
        suspensionReason: 'Incomplete high-altitude medical kit audit on Markha Valley route',
        suspensionEndDate: '2026-12-01',
      },
    },
  ],
};
