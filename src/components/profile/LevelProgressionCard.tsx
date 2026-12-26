import { Check, Award, Sparkles } from 'lucide-react';
import { LEVELS, XP_TIERS, getLevelProgress } from '../../utils/xp';
import { cn } from '../../utils/cn';

interface LevelProgressionCardProps {
  totalXp: number;
  onPracticeDifficulty?: (difficulty: 'Easy' | 'Medium' | 'Hard') => void;
}

export default function LevelProgressionCard({
  totalXp,
  onPracticeDifficulty,
}: LevelProgressionCardProps) {
  const progress = getLevelProgress(totalXp);

  return (
    <section
      id="level-progression"
      className="relative rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden p-5 sm:p-6 space-y-5"
    >
      {/* Subtle top hairline */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/45 to-transparent"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#A78BFA] shrink-0" />
          <h2 className="font-display text-base sm:text-lg font-semibold text-white tracking-tight">
            Level Progression &amp; XP Rewards
          </h2>
        </div>
        <div className="text-xs text-slate-400 tabular-nums">
          Current:{' '}
          <span className="font-semibold text-white">
            Level {progress.level} · {progress.title}
          </span>
          {!progress.isMaxLevel && progress.nextLevel && (
            <span className="text-slate-500">
              {' '}
              ({progress.xpRemaining.toLocaleString()} XP to {progress.nextLevel.title})
            </span>
          )}
        </div>
      </div>

      {/* XP Reward Structure Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {XP_TIERS.map((tier) => (
          <button
            key={tier.difficulty}
            type="button"
            onClick={() => onPracticeDifficulty?.(tier.difficulty)}
            className={cn(
              'rounded-xl bg-[#0D0F14]/65 border border-white/[0.06] px-4 py-3 flex items-center justify-between gap-3 text-left transition-all duration-200 hover:bg-[#161C2B]',
              onPracticeDifficulty && 'cursor-pointer',
              tier.hoverBorderClass
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={cn('w-2.5 h-2.5 rounded-full border-2 shrink-0', tier.ringClass)}
                style={{ boxShadow: tier.glowStyle }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">{tier.difficulty}</div>
                <div className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-[#A78BFA]" />
                  +{tier.firstAttemptBonus} 1st attempt bonus
                </div>
              </div>
            </div>
            <div className={cn('font-mono text-sm font-bold tabular-nums shrink-0', tier.textClass)}>
              +{tier.baseXp} XP
            </div>
          </button>
        ))}
      </div>

      {/* 10-Level Progression Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {LEVELS.map((lvl) => {
          const isUnlocked = totalXp >= lvl.totalXpRequired;
          const isCurrent = lvl.level === progress.level;

          return (
            <div
              key={lvl.level}
              className={cn(
                'relative rounded-xl border p-3 transition-colors',
                isCurrent
                  ? 'bg-[#8B5CF6]/[0.12] border-[#A78BFA]/45 shadow-[0_0_16px_rgba(139,92,246,0.12)]'
                  : isUnlocked
                    ? 'bg-[#10B981]/[0.06] border-[#10B981]/25'
                    : 'bg-[#0D0F14]/45 border-white/[0.05]'
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    'font-mono text-[11px] font-bold tabular-nums',
                    isCurrent
                      ? 'text-[#C4B5FD]'
                      : isUnlocked
                        ? 'text-[#34D399]'
                        : 'text-slate-500'
                  )}
                >
                  Lv {lvl.level}
                </span>
                {isUnlocked && !isCurrent && (
                  <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                )}
                {isCurrent && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5C59A] shrink-0" />
                )}
              </div>

              <div
                className={cn(
                  'mt-1 font-display text-xs font-semibold truncate',
                  isCurrent || isUnlocked ? 'text-white' : 'text-slate-400'
                )}
              >
                {lvl.title}
              </div>

              <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                {lvl.totalXpRequired.toLocaleString()} XP
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
