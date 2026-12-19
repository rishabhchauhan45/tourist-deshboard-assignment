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
    <div className="space-y-5">
      <WelcomeBanner
        compact
        photo={DESTINATION_PHOTOS.pangong.src}
        title="Workspace & RBAC Settings"
        subtitle="Switch active staff role to verify 403 protections, Money tab visibility, and API failure resilience."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="rounded-xl bg-[#EEF2FF] p-2 text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]">
              <Shield className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                Role-Based Access Control (RBAC)
              </h2>
              <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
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
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[#3B5BDB] bg-[#EEF2FF] ring-2 ring-[#3B5BDB]/20 dark:border-[#3B5BDB] dark:bg-[#3B5BDB]/25'
                      : 'border-[#E6ECF5] hover:bg-[#F3F5FA] dark:border-[#1E2B45] dark:hover:bg-[#1E2B45]/45'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-white">
                      {ROLE_META[r].label} ({r})
                    </div>
                    <p className="mt-1 text-xs text-[#52627A] dark:text-[#CBD5E1]">
                      {ROLE_META[r].description}
                    </p>
                  </div>
                  <span
                    className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${
                      active ? 'border-[#3B5BDB] bg-[#3B5BDB]' : 'border-[#CBD5E1] dark:border-[#1E2B45]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
            <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">Theme Mode</h2>
            <p className="mt-1 text-xs text-[#52627A] dark:text-[#94A3B8]">
              Choose between Himalayan Daylight and Alpine Night mode.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  theme === 'light'
                    ? 'border-[#3B5BDB] bg-[#3B5BDB] text-white'
                    : 'border-[#E6ECF5] text-[#0F172A] dark:border-[#1E2B45] dark:text-[#EAF0FA]'
                }`}
              >
                <Sun className="h-4 w-4" /> Daylight Mode
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  theme === 'dark'
                    ? 'border-[#3B5BDB] bg-[#3B5BDB] text-white'
                    : 'border-[#E6ECF5] text-[#0F172A] dark:border-[#1E2B45] dark:text-[#EAF0FA]'
                }`}
              >
                <Moon className="h-4 w-4" /> Alpine Night
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#3B5BDB]" />
              <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-white">
                Mock API Failure Simulation
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#52627A] dark:text-[#94A3B8]">
              Default is 10% simulated failures and 200–1500 ms random latency.
            </p>
            <div className="mt-4">
              <label htmlFor="failure-rate-range" className="flex justify-between text-xs font-medium">
                <span>Simulated failure rate</span>
                <span className="font-mono font-semibold text-[#3B5BDB] dark:text-[#C7D2FE]">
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
                className="mt-2 w-full accent-[#3B5BDB]"
              />
            </div>

            <div className="mt-5 border-t border-[#E6ECF5] pt-4 dark:border-[#1E2B45]">
              <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                All status changes, audit history, and notification states are persisted locally in <code className="font-mono">localStorage</code>.
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-3.5 py-2 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#EEF2FF] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#C7D2FE]"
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
