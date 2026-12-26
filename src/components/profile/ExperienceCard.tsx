import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { getLevelProgress } from '../../utils/xp';

interface ExperienceCardProps {
  totalXp: number;
  onViewLevels?: () => void;
}

const SIZE = 108;
const STROKE = 6.5;
const RADIUS = (SIZE - STROKE) / 2 - 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function useCountUp(target: number, durationMs = 850, reducedMotion = false) {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion || target <= 0) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * target));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, reducedMotion]);

  return value;
}

export default function ExperienceCard({ totalXp, onViewLevels }: ExperienceCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const progress = getLevelProgress(totalXp);
  const animatedXpIntoLevel = useCountUp(
    progress.isMaxLevel ? progress.totalXp : progress.xpIntoLevel,
    900,
    prefersReducedMotion
  );

  // Start slightly visible only when progress > 0 so tiny progress reads cleanly
  const targetOffset = CIRCUMFERENCE * (1 - progress.progressRatio);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex-1 rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden px-5 py-4 sm:px-6 sm:py-5 flex flex-col justify-between"
    >
      {/* Subtle top hairline & ambient glow */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F5C59A]/50 via-50% to-[#8B5CF6]/45"
        aria-hidden="true"
      />
      <div
        className="absolute -top-16 -right-14 w-48 h-48 rounded-full bg-[#8B5CF6]/[0.08] blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-[15px] sm:text-base font-semibold text-white tracking-tight">
            Experience
          </h2>
          <span className="text-xs font-medium text-[#A78BFA] truncate">
            {progress.title}
          </span>
        </div>
        {onViewLevels && (
          <button
            type="button"
            onClick={onViewLevels}
            className="text-xs font-medium text-slate-400 hover:text-[#00D4FF] transition-colors shrink-0"
          >
            All levels →
          </button>
        )}
      </div>

      {/* Ring + XP Details */}
      <div className="relative z-10 mt-3.5 flex items-center gap-5 sm:gap-6">
        {/* Circular Level Ring */}
        <div className="relative w-[96px] h-[96px] sm:w-[108px] sm:h-[108px] shrink-0">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full h-full -rotate-90 select-none overflow-visible"
            role="img"
            aria-label={`Level ${progress.level} ${progress.title}, ${Math.round(progress.progressRatio * 100)}% progress`}
          >
            <defs>
              <linearGradient id="xpRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FCD9BD" />
                <stop offset="55%" stopColor="#F5B88B" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
            </defs>

            {/* Track */}
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth={STROKE}
            />

            {/* Animated Progress Arc */}
            {progress.progressRatio > 0 && (
              <motion.circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="url(#xpRingGrad)"
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={prefersReducedMotion ? false : { strokeDashoffset: CIRCUMFERENCE }}
                animate={{ strokeDashoffset: targetOffset }}
                transition={{ duration: 0.95, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </svg>

          {/* Center Level Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-display text-3xl sm:text-[34px] font-bold text-white leading-none tabular-nums">
              {progress.level}
            </span>
            <span className="mt-1 text-[11px] font-medium text-slate-400 tracking-wide">
              Level
            </span>
          </div>
        </div>

        {/* XP Readout Block */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Violet pentagon XP gem (matching reference) */}
            <span
              className="w-6 h-6 rounded-full bg-white/[0.06] border border-white/15 inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#8B5CF6]" fill="currentColor">
                <path d="M12 2.5 21 9l-3.4 10.5H6.4L3 9l9-6.5Z" />
              </svg>
            </span>

            <div className="font-mono text-lg sm:text-xl font-bold tracking-tight tabular-nums leading-none truncate">
              <span className="text-white">{animatedXpIntoLevel.toLocaleString()}</span>
              {!progress.isMaxLevel && (
                <span className="text-slate-400 font-medium text-sm sm:text-base">
                  /{progress.xpForNextLevel.toLocaleString()}
                </span>
              )}
              <span className="font-sans text-xs font-medium text-slate-400 ml-1">XP</span>
            </div>
          </div>

          {progress.isMaxLevel ? (
            <p className="text-xs sm:text-[13px] text-slate-400 leading-snug">
              Max level reached · <span className="text-[#F5C59A] font-medium">Legend</span>
            </p>
          ) : (
            <p className="text-xs sm:text-[13px] text-slate-400 leading-snug tabular-nums">
              <span className="text-slate-200 font-medium">
                {progress.xpRemaining.toLocaleString()} XP
              </span>{' '}
              needed for{' '}
              <span className="text-slate-200">
                Lv {progress.nextLevel?.level} ({progress.nextLevel?.title})
              </span>
            </p>
          )}

          <p className="text-[11px] text-slate-500 font-mono tabular-nums">
            Total {progress.totalXp.toLocaleString()} XP
          </p>
        </div>
      </div>
    </motion.div>
  );
}
