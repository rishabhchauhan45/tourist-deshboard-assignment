import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Mountain, ShieldCheck } from 'lucide-react';
import { formatDateIST, formatTimeIST } from '../../utils/date';
import { useAuth } from '../../context/AuthContext';
import { HERO_MEDIA } from '../../data/media';

export function WelcomeBanner({
  title = 'Vendor Management',
  subtitle = 'Manage Himalayan trekking partners across India, monitor departures, and oversee IST payouts.',
  useVideo = false,
  photo = HERO_MEDIA.dashboardPoster,
  rightSlot,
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
      className="relative overflow-hidden rounded-xl border border-[#DCEAF4] bg-[#17466B] text-white shadow-card dark:border-[#1F496B]"
    >
      <div className="absolute inset-0">
        <img
          src={useVideo ? HERO_MEDIA.dashboardPoster : photo}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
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
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src={HERO_MEDIA.dashboardVideo} type="video/webm" />
          </video>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#17466B]/92 via-[#17466B]/78 to-[#17466B]/45"
        />
      </div>

      <div className="relative z-10 flex flex-col gap-3 px-5 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#17466B]/80 px-2.5 py-0.5 text-white">
              <Mountain className="h-3 w-3 text-[#D9EEFC]" />
              AORBO TREKS
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#17466B]/80 px-2.5 py-0.5 tabular-nums text-[#EAF5FC]">
              <Compass className="h-3 w-3 text-[#D9EEFC]" />
              IST · {todayLabel}, {timeLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#17466B]/80 px-2.5 py-0.5 text-[#EAF5FC]">
              <ShieldCheck className="h-3 w-3 text-[#8EE0C6]" />
              {user.name} · {role}
            </span>
          </div>

          <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h1>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#EAF5FC] sm:text-sm">
            {subtitle}
          </p>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </motion.section>
  );
}
