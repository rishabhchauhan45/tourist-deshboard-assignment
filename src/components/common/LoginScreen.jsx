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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#17466B] p-4 sm:p-6">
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

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#17466B]/70"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md rounded-xl border border-[#DCEAF4] bg-white p-6 text-[#263746] shadow-modal sm:p-8"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#17466B] text-white">
            <Mountain className="h-6 w-6 text-[#D9EEFC]" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#17466B]">
              AORBO TREKS
            </h1>
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#52657A]">
              <Compass className="h-3.5 w-3.5 text-[#328BCB]" />
              Himalayan Marketplace Admin Console
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#52657A]">
          Select an internal staff role to sign into partner management, trek approvals, and IST settlements:
        </p>

        <div className="mt-5 space-y-2.5">
          {Object.values(ROLES).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => loginAs(r)}
              className="group flex w-full items-center justify-between rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] p-3.5 text-left transition hover:border-[#328BCB] hover:bg-[#EAF5FC]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#328BCB]" />
                  <span className="text-sm font-semibold text-[#263746]">{ROLE_META[r].label}</span>
                </div>
                <p className="mt-1 text-xs text-[#52657A]">{ROLE_META[r].description}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#52657A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#17466B]" />
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
