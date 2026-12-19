import { Calendar, IndianRupee, MapPin, Phone, User, Users } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { StatusBadge } from '../ui/StatusBadge';
import { formatINR } from '../../utils/currency';
import { formatDateTimeIST } from '../../utils/date';
import { getPhotoForLocation } from '../../data/media';

export function BookingDetailDrawer({ booking, onClose }) {
  const photo = booking ? getPhotoForLocation(booking.trekName) : null;

  return (
    <Drawer
      open={Boolean(booking)}
      onClose={onClose}
      title={booking ? `Booking ${booking.id}` : 'Booking Details'}
      subtitle={booking?.trekName || ''}
    >
      {booking && (
        <div className="space-y-5">
          {photo && (
            <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-[#E6ECF5] dark:border-[#1E2B45]">
              <img src={photo.src} alt={booking.trekName} className="h-full w-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3">
                <StatusBadge status={booking.status} />
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E6ECF5] bg-[#F3F5FA] p-4 dark:border-[#1E2B45] dark:bg-[#0B1220]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#52627A] dark:text-[#94A3B8]">
                Total Paid (INR)
              </span>
              <IndianRupee className="h-4 w-4 text-[#3B5BDB]" />
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#3B5BDB] dark:text-white">
              {formatINR(booking.amountPaisa, { isPaisa: true })}
            </div>
          </div>

          <dl className="space-y-3 rounded-2xl border border-[#E6ECF5] p-4 text-xs dark:border-[#1E2B45]">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <User className="h-3.5 w-3.5" /> Lead Trekker
              </dt>
              <dd className="font-semibold text-[#0F172A] dark:text-white">{booking.customerName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Phone className="h-3.5 w-3.5" /> Masked Contact
              </dt>
              <dd className="font-mono text-[#0F172A] dark:text-[#EAF0FA]">{booking.customerPhone}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Users className="h-3.5 w-3.5" /> Group Size
              </dt>
              <dd className="font-semibold text-[#0F172A] dark:text-white">
                {booking.seats} {booking.seats === 1 ? 'Trekker' : 'Trekkers'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <MapPin className="h-3.5 w-3.5" /> Expedition
              </dt>
              <dd className="text-right font-medium text-[#0F172A] dark:text-[#EAF0FA]">{booking.trekName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Calendar className="h-3.5 w-3.5" /> Booked (IST)
              </dt>
              <dd className="tabular-nums text-[#0F172A] dark:text-[#EAF0FA]">{formatDateTimeIST(booking.bookingDate)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52627A] dark:text-[#94A3B8]">
                <Calendar className="h-3.5 w-3.5" /> Departure (IST)
              </dt>
              <dd className="font-semibold tabular-nums text-[#3B5BDB] dark:text-[#C7D2FE]">
                {formatDateTimeIST(booking.departureDate)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </Drawer>
  );
}
