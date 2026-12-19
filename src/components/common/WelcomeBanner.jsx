import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Mountain, ShieldCheck } from 'lucide-react';
import { formatDateIST, formatTimeIST } from '../../utils/date';
import { useAuth } from '../../context/AuthContext';
import { HERO_MEDIA } from '../../data/media';

export function WelcomeBanner({
  title = 'Vendor Management',
  subtitle = 'Oversee Himalayan trekking partners, departure schedules, and IST payouts.',
  useVideo = false,
  photo = HERO_MEDIA.dashboardPoster,
  rightSlot,
  compact = false,
}) {
  const { role, user } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [now, setNow] = useState(() => new Date());
  const [videoReady, setVideoReady] = useState(false);
  const [mountVideo, setMountVideo] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!useVideo || prefersReducedMotion) return undefined;
    const t = setTimeout(() => setMountVideo(true), 200);
    return () => clearTimeout(t);
  }, [useVideo, prefersReducedMotion]);

  const todayLabel = formatDateIST(now);
  const timeLabel = formatTimeIST(now);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]"
    >
      {/* Right-aligned alpine visual artwork with soft airy gradient blend (matches reference Bento hero) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[58%]">
        <img
          src={useVideo ? HERO_MEDIA.dashboardPoster : photo}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-80 dark:opacity-55"
        />
        {mountVideo && !prefersReducedMotion && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={HERO_MEDIA.dashboardPoster}
            onCanPlay={() => setVideoReady(true)}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
              videoReady ? 'opacity-80 dark:opacity-55' : 'opacity-0'
            }`}
          >
            <source src={HERO_MEDIA.dashboardVideo} type="video/webm" />
          </video>
        )}
        {/* Soft indigo-cyan glass wash + left smooth fade into crisp white card */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-[#3B5BDB]/20 dark:from-[#121B2E] dark:via-[#121B2E]/90 dark:to-[#3B5BDB]/25"
        />
      </div>

      <div
        className={`relative z-10 flex flex-col gap-4 ${
          compact ? 'px-5 py-4 sm:px-6' : 'px-5 py-5 sm:px-7 sm:py-6'
        } lg:flex-row lg:items-center lg:justify-between`}
      >
        <div className="max-w-xl">
          <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[#3B5BDB] dark:bg-[#1E2B45] dark:text-[#91A7FF]">
              <Mountain className="h-3 w-3" />
              AORBO TREKS
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E6ECF5] bg-white/90 px-2.5 py-0.5 tabular-nums text-[#334155] dark:border-[#1E2B45] dark:bg-[#0B1220]/80 dark:text-[#CBD5E1]">
              <Compass className="h-3 w-3 text-[#3B5BDB]" />
              IST · {todayLabel}, {timeLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E6ECF5] bg-white/90 px-2.5 py-0.5 text-[#334155] dark:border-[#1E2B45] dark:bg-[#0B1220]/80 dark:text-[#CBD5E1]">
              <ShieldCheck className="h-3 w-3 text-[#16A34A]" />
              {user.name} · {role}
            </span>
          </div>

          <h1 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-2xl">
            {title}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1] sm:text-sm">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!compact && (
            <div className="hidden rounded-xl border border-[#E6ECF5] bg-white/90 px-3.5 py-2.5 text-xs shadow-sm backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#0B1220]/85 xl:block">
              <p className="font-medium italic text-[#1E293B] dark:text-[#E2E8F0]">
                &ldquo;Trusted partners build unforgettable Himalayan journeys.&rdquo;
              </p>
            </div>
          )}
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      </div>
    </motion.section>
  );
}
