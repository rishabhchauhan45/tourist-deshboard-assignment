import { useState, useEffect } from 'react';
import { AlertCircle, Loader2, ShieldAlert, ShieldBan, CheckCircle2 } from 'lucide-react';
import { Modal } from '../ui/Modal';

export function StatusActionDialog({ open, action, vendor, submitting, error, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [endDate, setEndDate] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      const d = new Date(Date.now() + 14 * 86400000);
      setEndDate(d.toISOString().slice(0, 10));
      setValidationError('');
    }
  }, [open, action]);

  const titleMap = {
    suspend: `Suspend ${vendor?.businessName || 'Partner'}`,
    ban: `Ban ${vendor?.businessName || 'Partner'}`,
    reactivate: `Reactivate ${vendor?.businessName || 'Partner'}`,
  };

  const subtitleMap = {
    suspend: 'Temporarily pause departures and bookings until the specified end date.',
    ban: 'Permanently restrict this partner from operating on Aorbo Treks.',
    reactivate: 'Restore active marketplace status and allow upcoming trek departures.',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    if ((action === 'suspend' || action === 'ban') && !reason.trim()) {
      setValidationError(`Please provide a clear reason to ${action} this partner.`);
      return;
    }
    if (action === 'suspend' && !endDate) {
      setValidationError('Please select a suspension end date.');
      return;
    }

    setValidationError('');
    onConfirm({ action, reason: reason.trim(), endDate });
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? () => {} : onClose}
      title={titleMap[action] || 'Update Partner Status'}
      subtitle={subtitleMap[action]}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {action === 'suspend' && (
          <div>
            <label
              htmlFor="suspend-end-date"
              className="block text-xs font-semibold uppercase tracking-wider text-[#52657A] dark:text-[#9EC6E6]"
            >
              Suspension End Date <span className="text-[#B4232A]">*</span>
            </label>
            <input
              id="suspend-end-date"
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] px-3 py-2 text-sm text-[#263746] focus:border-[#328BCB] focus:bg-white focus:outline-none dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
            />
          </div>
        )}

        {(action === 'suspend' || action === 'ban') && (
          <div>
            <label
              htmlFor="status-action-reason"
              className="block text-xs font-semibold uppercase tracking-wider text-[#52657A] dark:text-[#9EC6E6]"
            >
              Reason <span className="text-[#B4232A]">*</span>
            </label>
            <textarea
              id="status-action-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                action === 'suspend'
                  ? 'e.g., Pending winter high-altitude safety equipment inspection'
                  : 'e.g., Repeated compliance violation and unresolved trekker refunds'
              }
              className="mt-1.5 w-full rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] px-3 py-2 text-sm text-[#263746] placeholder:text-[#52657A] focus:border-[#328BCB] focus:bg-white focus:outline-none dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
            />
          </div>
        )}

        {action === 'reactivate' && (
          <div className="flex items-start gap-3 rounded-lg border border-[#C2E5D9] bg-[#EBF7F3] p-3.5 text-xs text-[#177356] dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Reactivating <span className="font-semibold">{vendor?.businessName}</span> will clear
              active suspension/ban flags and record an audit entry in History.
            </p>
          </div>
        )}

        {(validationError || error) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#F5C7C9] bg-[#FDEEEF] px-3 py-2.5 text-xs text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{validationError || error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-[#DCEAF4] px-4 py-2 text-xs font-semibold text-[#263746] transition hover:bg-[#EAF5FC] disabled:opacity-50 dark:border-[#1F496B] dark:text-[#EAF5FC] dark:hover:bg-[#17466B]/40"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
              action === 'reactivate'
                ? 'bg-[#1E6FA8] hover:bg-[#17466B]'
                : action === 'ban'
                ? 'bg-[#17466B] hover:bg-[#0F314D]'
                : 'bg-[#B4232A] hover:bg-[#931B21]'
            }`}
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : action === 'suspend' ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                Confirm Suspend
              </>
            ) : action === 'ban' ? (
              <>
                <ShieldBan className="h-3.5 w-3.5" />
                Confirm Ban
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Confirm Reactivate
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
