import { Building2, CreditCard, Lock, Mail, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { Skeleton } from '../ui/Skeleton';
import { ErrorState } from '../ui/States';

export function BusinessTab({ data, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-[#E6ECF5] bg-white p-5 dark:border-[#1E2B45] dark:bg-[#121B2E]">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2.5 h-4 w-3/4" />
            <Skeleton className="mt-2.5 h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Unable to load business & KYC details" message={error} onRetry={onRetry} />;
  }

  if (!data) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-[#EEF2FF] p-2 text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]">
              <Building2 className="h-4 w-4" />
            </span>
            <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
              Registered Business & Owner
            </h3>
          </div>
          <StatusBadge status={data.kycStatus} />
        </div>

        <dl className="space-y-3.5 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">Business Name</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-white">{data.businessName}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">
              <MapPin className="h-3.5 w-3.5" /> Registered Address
            </dt>
            <dd className="mt-0.5 text-[#0F172A] dark:text-[#EAF0FA]">{data.businessAddress}</dd>
          </div>
          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">
                <User className="h-3.5 w-3.5" /> Owner / Primary Contact
              </dt>
              <dd className="mt-0.5 font-medium text-[#0F172A] dark:text-white">{data.contactPerson}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">
                <Phone className="h-3.5 w-3.5" /> Phone
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-[#0F172A] dark:text-[#EAF0FA]">{data.phone}</dd>
            </div>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">
              <Mail className="h-3.5 w-3.5" /> Email Address
            </dt>
            <dd className="mt-0.5 text-[#0F172A] dark:text-[#EAF0FA]">{data.email}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-[#EEF2FF] p-2 text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
              KYC & Settlement Bank Details
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3B5BDB] dark:border-[#3B5BDB]/50 dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]">
            <Lock className="h-3 w-3" /> PII Masked
          </span>
        </div>

        <dl className="space-y-3.5 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3 dark:border-[#1E2B45] dark:bg-[#0B1220]">
              <dt className="text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">PAN Number</dt>
              <dd className="mt-1 font-mono text-sm font-semibold tracking-wider text-[#0F172A] dark:text-white">
                {data.panMasked}
              </dd>
            </div>
            <div className="rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3 dark:border-[#1E2B45] dark:bg-[#0B1220]">
              <dt className="text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">Aadhaar Number</dt>
              <dd className="mt-1 font-mono text-sm font-semibold tracking-wider text-[#0F172A] dark:text-white">
                {data.aadhaarMasked}
              </dd>
            </div>
          </div>

          <div className="rounded-xl border border-[#E6ECF5] p-3.5 dark:border-[#1E2B45]">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
              <CreditCard className="h-3.5 w-3.5 text-[#3B5BDB]" />
              Beneficiary Bank Account
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#52627A] dark:text-[#94A3B8]">Account Holder</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A] dark:text-white">
                  {data.bankDetails.accountHolder}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#52627A] dark:text-[#94A3B8]">Bank Name</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A] dark:text-white">
                  {data.bankDetails.bankName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#52627A] dark:text-[#94A3B8]">Account Number</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] dark:text-white">
                  {data.bankDetails.accountNumberMasked}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#52627A] dark:text-[#94A3B8]">IFSC Code</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] dark:text-white">
                  {data.bankDetails.ifsc}
                </dd>
              </div>
            </div>
          </div>
        </dl>
      </div>
    </div>
  );
}
