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
            <div className="relative h-32 w-full overflow-hidden rounded-lg border border-[#DCEAF4] dark:border-[#1F496B]">
              <img src={photo.src} alt={booking.trekName} className="h-full w-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17466B]/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3">
                <StatusBadge status={booking.status} />
              </div>
            </div>
          )}

          <div className="rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] p-4 dark:border-[#1F496B] dark:bg-[#0D1A26]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#52657A] dark:text-[#9EC6E6]">
                Total Paid (INR)
              </span>
              <IndianRupee className="h-4 w-4 text-[#328BCB]" />
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#17466B] dark:text-white">
              {formatINR(booking.amountPaisa, { isPaisa: true })}
            </div>
          </div>

          <dl className="space-y-3 rounded-lg border border-[#DCEAF4] p-4 text-xs dark:border-[#1F496B]">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52657A] dark:text-[#9EC6E6]">
                <User className="h-3.5 w-3.5" /> Lead Trekker
              </dt>
              <dd className="font-semibold text-[#263746] dark:text-white">{booking.customerName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52657A] dark:text-[#9EC6E6]">
                <Phone className="h-3.5 w-3.5" /> Masked Contact
              </dt>
              <dd className="font-mono text-[#263746] dark:text-[#EAF5FC]">{booking.customerPhone}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52657A] dark:text-[#9EC6E6]">
                <Users className="h-3.5 w-3.5" /> Group Size
              </dt>
              <dd className="font-semibold text-[#263746] dark:text-white">
                {booking.seats} {booking.seats === 1 ? 'Trekker' : 'Trekkers'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52657A] dark:text-[#9EC6E6]">
                <MapPin className="h-3.5 w-3.5" /> Expedition
              </dt>
              <dd className="text-right font-medium text-[#263746] dark:text-[#EAF5FC]">{booking.trekName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52657A] dark:text-[#9EC6E6]">
                <Calendar className="h-3.5 w-3.5" /> Booked (IST)
              </dt>
              <dd className="text-[#263746] dark:text-[#EAF5FC]">{formatDateTimeIST(booking.bookingDate)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-[#52657A] dark:text-[#9EC6E6]">
                <Calendar className="h-3.5 w-3.5" /> Departure (IST)
              </dt>
              <dd className="font-semibold text-[#17466B] dark:text-[#D9EEFC]">
                {formatDateTimeIST(booking.departureDate)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </Drawer>
  );
}
