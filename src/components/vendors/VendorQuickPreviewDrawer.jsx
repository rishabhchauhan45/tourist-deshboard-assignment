import { AlertTriangle, ArrowUpRight, Calendar, Mail, MapPin, Phone, User, Wallet } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { StatusBadge } from '../ui/StatusBadge';
import { formatINR } from '../../utils/currency';
import { formatDateIST } from '../../utils/date';
import { HERO_MEDIA } from '../../data/media';
import { canAccessMoneyTab } from '../../utils/permissions';
import { useAuth } from '../../context/AuthContext';

export function VendorQuickPreviewDrawer({ vendor, onClose, onOpenProfile }) {
  const { role } = useAuth();
  const allowMoney = canAccessMoneyTab(role);

  return (
    <Drawer
      open={Boolean(vendor)}
      onClose={onClose}
      title={vendor?.businessName || 'Partner Preview'}
      subtitle={vendor ? `${vendor.vin} · ${vendor.city}, ${vendor.state}` : ''}
    >
      {vendor && (
        <div className="space-y-5">
          <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-[#E6ECF5] dark:border-[#1E2B45]">
            <img
              src={vendor.coverPhoto || HERO_MEDIA.dashboardPoster}
              alt={`${vendor.city} landscape`}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2.5">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/40 text-xs font-bold text-white"
                style={{ backgroundColor: vendor.logoColor }}
              >
                {vendor.logoInitials}
              </span>
              <div>
                <StatusBadge status={vendor.status} />
              </div>
            </div>
          </div>

          {(vendor.payoutPaused || vendor.status === 'suspended' || vendor.status === 'banned') && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F5C7C9] bg-[#FDEEEF] p-3 text-xs text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/35 dark:text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                {vendor.payoutPaused
                  ? vendor.payoutPauseReason || 'Payout hold active'
                  : vendor.suspensionReason || vendor.banReason || 'Account restricted'}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3 dark:border-[#1E2B45] dark:bg-[#0B1220]">
              <span className="block text-[10px] font-semibold uppercase text-[#52627A] dark:text-[#94A3B8]">
                Treks
              </span>
              <span className="mt-1 block font-mono text-base font-bold tabular-nums text-[#0F172A] dark:text-white">
                {vendor.totalTreks}
              </span>
            </div>
            <div className="rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3 dark:border-[#1E2B45] dark:bg-[#0B1220]">
              <span className="block text-[10px] font-semibold uppercase text-[#52627A] dark:text-[#94A3B8]">
                Bookings
              </span>
              <span className="mt-1 block font-mono text-base font-bold tabular-nums text-[#0F172A] dark:text-white">
                {vendor.bookingsCount}
              </span>
            </div>
            <div className="rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3 dark:border-[#1E2B45] dark:bg-[#0B1220]">
              <span className="block text-[10px] font-semibold uppercase text-[#52627A] dark:text-[#94A3B8]">
                Sales
              </span>
              <span className="mt-1 block font-mono text-xs font-bold tabular-nums text-[#3B5BDB] dark:text-[#C7D2FE]">
                {formatINR(vendor.salesPaisa, { isPaisa: true })}
              </span>
            </div>
          </div>

          <dl className="space-y-2.5 rounded-2xl border border-[#E6ECF5] p-3.5 text-xs dark:border-[#1E2B45]">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <User className="h-3.5 w-3.5" /> Owner
              </dt>
              <dd className="font-semibold text-[#0F172A] dark:text-white">
                {vendor.contactPerson || 'Partner Lead'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <MapPin className="h-3.5 w-3.5" /> Location
              </dt>
              <dd className="font-medium text-[#0F172A] dark:text-[#EAF0FA]">
                {vendor.city}, {vendor.state}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Phone className="h-3.5 w-3.5" /> Phone
              </dt>
              <dd className="font-mono text-[#0F172A] dark:text-[#EAF0FA]">{vendor.phone}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Mail className="h-3.5 w-3.5" /> Email
              </dt>
              <dd className="truncate text-[#0F172A] dark:text-[#EAF0FA]">{vendor.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Calendar className="h-3.5 w-3.5" /> Joined
              </dt>
              <dd className="tabular-nums text-[#0F172A] dark:text-[#EAF0FA]">{formatDateIST(vendor.joinedAt)}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenProfile(vendor.id)}
              className="btn-alpine-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition"
            >
              Open Full Partner Profile
              <ArrowUpRight className="h-4 w-4" />
            </button>
            {allowMoney && (
              <button
                type="button"
                onClick={() => onOpenProfile(vendor.id, 'money')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-2 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#DBE4FF] dark:border-[#3B5BDB]/40 dark:bg-[#3B5BDB]/20 dark:text-[#C7D2FE]"
              >
                <Wallet className="h-3.5 w-3.5" />
                Inspect Weekly IST Payouts
              </button>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
