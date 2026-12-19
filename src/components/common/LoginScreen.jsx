import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mountain, ShieldCheck, ArrowRight, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES, ROLE_META } from '../../utils/permissions';
import { HERO_MEDIA } from '../../data/media';

export function LoginScreen() {
  const { loginAs } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [mountVideo, setMountVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const t = setTimeout(() => setMountVideo(true), 200);
    return () => clearTimeout(t);
  }, [prefersReducedMotion]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B1220] p-4 sm:p-6">
      <img
        src={HERO_MEDIA.loginPoster}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {mountVideo && !prefersReducedMotion && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={HERO_MEDIA.loginPoster}
          onCanPlay={() => setVideoReady(true)}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={HERO_MEDIA.loginVideo} type="video/webm" />
        </video>
      )}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0B1220]/65 backdrop-blur-[2px]" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md rounded-2xl border border-[#E6ECF5] bg-white p-6 text-[#0F172A] shadow-modal sm:p-8"
      >
        <div className="flex items-center gap-3.5">
          <div className="btn-alpine-primary flex h-11 w-11 items-center justify-center rounded-xl text-white">
            <Mountain className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
              Aorbo Treks
            </h1>
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#52627A]">
              <Compass className="h-3.5 w-3.5 text-[#3B5BDB]" />
              Vendor Ops Admin Console
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#52627A]">
          Select an internal staff role to enter partner management, trek approvals, and IST settlements:
        </p>

        <div className="mt-5 space-y-2.5">
          {Object.values(ROLES).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => loginAs(r)}
              className="group flex w-full items-center justify-between rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3.5 text-left transition hover:border-[#3B5BDB] hover:bg-[#EEF2FF]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#3B5BDB]" />
                  <span className="text-sm font-semibold text-[#0F172A]">{ROLE_META[r].label}</span>
                </div>
                <p className="mt-1 text-xs text-[#52627A]">{ROLE_META[r].description}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#52627A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3B5BDB]" />
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
