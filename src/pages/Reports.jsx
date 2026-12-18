import { useState } from 'react';
import { Download, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import { fetchFilteredVendorsForExport } from '../services/vendorService';
import { exportVendorsToCsvAsync } from '../utils/csvExport';
import { useToast } from '../context/ToastContext';
import { DESTINATION_PHOTOS } from '../data/media';

const REPORT_TEMPLATES = [
  {
    id: 'all-vendors',
    title: 'Active Himalayan & Regional Partners',
    description: 'Export all active trek organisers with trek counts, booking totals, and INR sales.',
    filter: { status: 'active' },
    filename: 'aorbo-active-vendors.csv',
  },
  {
    id: 'payout-alerts',
    title: 'Payout Exception & Hold Report',
    description: 'Partners with paused payouts, failed NEFT settlements, or KYC re-verification holds.',
    filter: { status: 'problems' },
    filename: 'aorbo-payout-problems.csv',
  },
  {
    id: 'waiting-kyc',
    title: 'Onboarding & Waiting Approval Queue',
    description: 'New partner applications awaiting KYC and safety compliance verification.',
    filter: { status: 'waiting' },
    filename: 'aorbo-waiting-approval.csv',
  },
];

export default function Reports() {
  const [downloadingId, setDownloadingId] = useState(null);
  const [completedId, setCompletedId] = useState(null);
  const { showToast } = useToast();

  const handleGenerate = async (tpl) => {
    setDownloadingId(tpl.id);
    setCompletedId(null);
    try {
      const res = await fetchFilteredVendorsForExport(tpl.filter);
      if (res.success) {
        const count = await exportVendorsToCsvAsync(res.data, { filename: tpl.filename });
        setCompletedId(tpl.id);
        showToast({
          title: 'Report Downloaded',
          message: `Exported ${count} rows to ${tpl.filename}.`,
          type: 'success',
        });
      }
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <WelcomeBanner
        photo={DESTINATION_PHOTOS.kanchenjunga.src}
        title="Operational Reports"
        subtitle="Generate non-blocking CSV exports across filtered Indian marketplace datasets."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {REPORT_TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#D9EEFC] text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-base font-semibold text-[#263746] dark:text-white">
                {tpl.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52657A] dark:text-[#B5CDE0]">
                {tpl.description}
              </p>
            </div>

            <button
              type="button"
              disabled={downloadingId === tpl.id}
              onClick={() => handleGenerate(tpl)}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E6FA8] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#17466B] disabled:opacity-50"
            >
              {completedId === tpl.id ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Downloaded CSV
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {downloadingId === tpl.id ? 'Preparing CSV...' : 'Download CSV'}
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
