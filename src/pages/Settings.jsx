import { useState } from 'react';
import { Shield, Sliders, Sun, Moon, RotateCcw } from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';
import { ROLES, ROLE_META } from '../utils/permissions';
import { getApiConfig, setApiConfig } from '../services/api';
import { resetDemoData } from '../services/vendorService';
import { DESTINATION_PHOTOS } from '../data/media';

export default function Settings() {
  const { role, switchRole } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const { resetNotifications } = useNotifications();
  const [failureRatePct, setFailureRatePct] = useState(() =>
    Math.round(getApiConfig().failureRate * 100)
  );

  const handleFailureChange = (pct) => {
    setFailureRatePct(pct);
    setApiConfig({ failureRate: pct / 100 });
  };

  const handleResetDemo = () => {
    resetDemoData();
    resetNotifications();
    showToast({
      title: 'Demo Data Restored',
      message: 'All vendor statuses, audit histories, notifications, and tickets have been reset to seed defaults.',
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <WelcomeBanner
        photo={DESTINATION_PHOTOS.pangong.src}
        title="Workspace & RBAC Settings"
        subtitle="Switch active staff role to verify 403 protections, Money tab visibility, and API failure resilience."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="rounded-lg bg-[#D9EEFC] p-2 text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]">
              <Shield className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                Role-Based Access Control (RBAC)
              </h2>
              <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                Test Support, Finance, and Admin permission boundaries live
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {Object.values(ROLES).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    switchRole(r);
                    showToast({
                      title: `Active Role: ${ROLE_META[r].label}`,
                      message: ROLE_META[r].description,
                      type: 'info',
                    });
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition ${
                    active
                      ? 'border-[#328BCB] bg-[#EAF5FC] ring-2 ring-[#328BCB]/20 dark:border-[#328BCB] dark:bg-[#17466B]/50'
                      : 'border-[#DCEAF4] hover:bg-[#F0F7FC] dark:border-[#1F496B] dark:hover:bg-[#17466B]/30'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#263746] dark:text-white">
                      {ROLE_META[r].label} ({r})
                    </div>
                    <p className="mt-1 text-xs text-[#52657A] dark:text-[#B5CDE0]">
                      {ROLE_META[r].description}
                    </p>
                  </div>
                  <span
                    className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                      active ? 'border-[#328BCB] bg-[#328BCB]' : 'border-[#B4D8F2] dark:border-[#1F496B]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
            <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">Theme Mode</h2>
            <p className="mt-1 text-xs text-[#52657A] dark:text-[#B5CDE0]">
              Choose between Himalayan Daylight Blue and Alpine Night mode.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition ${
                  theme === 'light'
                    ? 'border-[#1E6FA8] bg-[#1E6FA8] text-white'
                    : 'border-[#DCEAF4] text-[#263746] dark:border-[#1F496B] dark:text-[#EAF5FC]'
                }`}
              >
                <Sun className="h-4 w-4" /> Daylight Blue
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition ${
                  theme === 'dark'
                    ? 'border-[#328BCB] bg-[#17466B] text-white'
                    : 'border-[#DCEAF4] text-[#263746] dark:border-[#1F496B] dark:text-[#EAF5FC]'
                }`}
              >
                <Moon className="h-4 w-4" /> Alpine Night
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#328BCB]" />
              <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                Mock API Failure Simulation
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#52657A] dark:text-[#B5CDE0]">
              Default is 10% simulated failures and 200–1500 ms random latency.
            </p>
            <div className="mt-4">
              <label htmlFor="failure-rate-range" className="flex justify-between text-xs font-medium">
                <span>Simulated failure rate</span>
                <span className="font-mono font-semibold text-[#17466B] dark:text-[#D9EEFC]">
                  {failureRatePct}%
                </span>
              </label>
              <input
                id="failure-rate-range"
                type="range"
                min={0}
                max={50}
                step={5}
                value={failureRatePct}
                onChange={(e) => handleFailureChange(Number(e.target.value))}
                className="mt-2 w-full accent-[#328BCB]"
              />
            </div>

            <div className="mt-5 border-t border-[#DCEAF4] pt-4 dark:border-[#1F496B]">
              <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                All status changes, audit history, and notification states are persisted locally in <code className="font-mono">localStorage</code>.
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] px-3.5 py-2 text-xs font-semibold text-[#17466B] transition hover:bg-[#D9EEFC] dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Local Demo State
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
