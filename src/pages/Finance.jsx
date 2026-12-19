import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import { useAuth } from '../context/AuthContext';
import { fetchMarketplaceFinance } from '../services/vendorService';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { formatINR } from '../utils/currency';
import { formatDateTimeIST } from '../utils/date';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState, NoAccessState } from '../components/ui/States';
import { DESTINATION_PHOTOS } from '../data/media';

export default function Finance() {
  const { role } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusCode, setStatusCode] = useState(null);
  const { startRequest, isCurrent } = useLatestRequest();

  const loadFinance = useCallback(async () => {
    const { requestId, signal } = startRequest();
    setLoading(true);
    setError('');
    setStatusCode(null);
    try {
      const res = await fetchMarketplaceFinance(role, signal);
      if (!isCurrent(requestId)) return;
      if (res.success) {
        setData(res.data);
      } else {
        setError(res.message);
        setStatusCode(res.statusCode || 500);
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (isCurrent(requestId)) setError('Failed to load finance console.');
    } finally {
      if (isCurrent(requestId)) setLoading(false);
    }
  }, [role, startRequest, isCurrent]);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  return (
    <div className="space-y-5">
      <WelcomeBanner
        compact
        photo={DESTINATION_PHOTOS.spiti.src}
        title="Finance & IST Settlements"
        subtitle="Consolidated Asia/Kolkata Monday–Sunday payout ledger, TDS deductions, and failed disbursement recovery."
      />

      {statusCode === 403 ? (
        <NoAccessState
          title="403 Forbidden — Finance Console Restricted"
          message="Support role cannot access settlement ledgers. Switch to Finance or Admin in Settings."
          action={
            <Link
              to="/settings"
              className="btn-alpine-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
            >
              <ShieldAlert className="h-4 w-4" /> Go to Role Settings
            </Link>
          }
        />
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load finance console" message={error} onRetry={loadFinance} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Consolidated Gross', val: data.totals.grossPaisa },
              { label: 'Marketplace Commission', val: data.totals.commissionPaisa },
              { label: 'Total TDS', val: data.totals.tdsPaisa },
              { label: 'Net Settlements', val: data.totals.netPaisa, highlight: true },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]"
              >
                <span className="text-xs font-semibold text-[#52627A] dark:text-[#94A3B8]">
                  {card.label}
                </span>
                <div
                  className={`mt-2 font-mono text-xl font-bold tabular-nums ${
                    card.val < 0
                      ? 'text-[#B4232A] dark:text-rose-400'
                      : card.highlight
                      ? 'text-[#177356] dark:text-emerald-300'
                      : 'text-[#0F172A] dark:text-white'
                  }`}
                >
                  {formatINR(card.val, { isPaisa: true })}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {data.weeks.map((week) => (
              <div
                key={week.weekStartKey}
                className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECF5] px-5 py-3.5 dark:border-[#1E2B45]">
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                      {week.rangeLabel} (IST)
                    </h2>
                    <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                      {week.items.length} settlement lines
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#52627A] dark:text-[#94A3B8]">Weekly Net: </span>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        week.netPaisa < 0 ? 'text-[#B4232A] dark:text-rose-400' : 'text-[#177356] dark:text-emerald-300'
                      }`}
                    >
                      {formatINR(week.netPaisa, { isPaisa: true })}
                    </span>
                  </div>
                </div>
                <div tabIndex={0} role="region" aria-label={`Finance week ${week.rangeLabel}`} className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-left text-xs">
                    <thead className="bg-[#F3F5FA] text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:bg-[#0B1220] dark:text-[#94A3B8]">
                      <tr>
                        <th scope="col" className="py-2.5 pl-5 pr-3">Partner</th>
                        <th scope="col" className="px-3 py-2.5">Trek / Reference</th>
                        <th scope="col" className="px-3 py-2.5">IST Timestamp</th>
                        <th scope="col" className="px-3 py-2.5 text-right">Net</th>
                        <th scope="col" className="py-2.5 pl-3 pr-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6ECF5] dark:divide-[#1E2B45]">
                      {week.items.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F3F5FA]/70 dark:hover:bg-[#1E2B45]/40">
                          <td className="py-2.5 pl-5 pr-3">
                            <Link
                              to={`/vendors?id=${item.vendorId}&tab=money&week=${week.weekStartKey}`}
                              className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] hover:underline dark:text-[#C7D2FE]"
                            >
                              {item.vendorName} <ExternalLink className="h-3 w-3" />
                            </Link>
                          </td>
                          <td className="px-3 py-2.5 text-[#0F172A] dark:text-[#EAF0FA]">
                            {item.trekName}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-[#52627A] dark:text-[#94A3B8]">
                            {formatDateTimeIST(item.tripDate)}
                          </td>
                          <td
                            className={`whitespace-nowrap px-3 py-2.5 text-right font-mono font-bold tabular-nums ${
                              item.netPaisa < 0
                                ? 'text-[#B4232A] dark:text-rose-400'
                                : 'text-[#0F172A] dark:text-white'
                            }`}
                          >
                            {formatINR(item.netPaisa, { isPaisa: true })}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pl-3 pr-5">
                            <StatusBadge status={item.payoutStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
