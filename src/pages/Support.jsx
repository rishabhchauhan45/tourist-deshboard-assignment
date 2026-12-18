import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, LifeBuoy, MessageSquare } from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import { useToast } from '../context/ToastContext';
import { DESTINATION_PHOTOS } from '../data/media';

const INITIAL_TICKETS = [
  {
    id: 'TKT-4401',
    vendorId: '902',
    vendorName: 'Sahyadri Ridge Trekkers',
    subject: 'NEFT Return R03 bank re-verification documents submitted by Saurabh Joshi',
    priority: 'High',
    status: 'Open',
  },
  {
    id: 'TKT-4398',
    vendorId: '103',
    vendorName: 'Zanskar Alpine Collective',
    subject: 'Requesting reactivation review post Markha Valley medical kit audit',
    priority: 'High',
    status: 'Open',
  },
  {
    id: 'TKT-4382',
    vendorId: '101',
    vendorName: 'Himalayan Crest Expeditions',
    subject: 'Pin Parvati High Pass itinerary approval follow-up',
    priority: 'Medium',
    status: 'Open',
  },
];

const STORAGE_TICKETS_KEY = 'aorbo_support_tickets_v1';

export default function Support() {
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TICKETS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_TICKETS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(tickets));
    } catch {
      // ignore
    }
  }, [tickets]);
  const { showToast } = useToast();

  const toggleResolve = (id) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus = t.status === 'Open' ? 'Resolved' : 'Open';
        showToast({
          title: `Ticket ${id} ${nextStatus}`,
          message: t.vendorName,
          type: nextStatus === 'Resolved' ? 'success' : 'info',
        });
        return { ...t, status: nextStatus };
      })
    );
  };

  return (
    <div className="space-y-6">
      <WelcomeBanner
        photo={DESTINATION_PHOTOS.valleyOfFlowers.src}
        title="Partner Support Queue"
        subtitle="Track partner escalations, KYC inquiries, and high-altitude safety compliance follow-ups."
      />

      <div className="space-y-3">
        {tickets.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436] sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3.5">
              <span className="rounded-lg bg-[#D9EEFC] p-2.5 text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]">
                <LifeBuoy className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#52657A] dark:text-[#9EC6E6]">
                    {t.id}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      t.priority === 'High'
                        ? 'bg-[#FDEEEF] text-[#B4232A]'
                        : 'bg-[#FEF6E8] text-[#945D0D]'
                    }`}
                  >
                    {t.priority}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      t.status === 'Open'
                        ? 'bg-[#D9EEFC] text-[#17466B]'
                        : 'bg-[#EBF7F3] text-[#177356]'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#263746] dark:text-white">
                  {t.subject}
                </p>
                <Link
                  to={`/vendors?id=${t.vendorId}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#17466B] hover:underline dark:text-[#D9EEFC]"
                >
                  {t.vendorName} <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleResolve(t.id)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#DCEAF4] px-3.5 py-2 text-xs font-semibold text-[#263746] transition hover:bg-[#EAF5FC] dark:border-[#1F496B] dark:text-[#EAF5FC] dark:hover:bg-[#17466B]/40"
            >
              {t.status === 'Open' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#177356]" /> Mark Resolved
                </>
              ) : (
                <>
                  <MessageSquare className="h-4 w-4 text-[#328BCB]" /> Reopen Ticket
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
