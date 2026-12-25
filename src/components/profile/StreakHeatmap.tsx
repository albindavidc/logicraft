import { useMemo, useState } from 'react';
import { Flame, CalendarCheck2, Trophy } from 'lucide-react';
import type { ActivityEntry } from '../../store/useUserStore';
import { buildHeatmapGrid, type HeatmapCell } from '../../utils/streak';
import { cn } from '../../utils/cn';

interface StreakHeatmapProps {
  activityLog: ActivityEntry[];
  streakOverride?: number;
  className?: string;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#19202e] border-white/[0.04]',
  1: 'bg-[#0e4429] border-[#0e4429]/80',
  2: 'bg-[#006d32] border-[#006d32]/80',
  3: 'bg-[#26a641] border-[#26a641]/80',
  4: 'bg-[#39d353] border-[#39d353]/90 shadow-[0_0_6px_rgba(57,211,83,0.35)]',
};

const DAY_LABELS: (string | null)[] = [null, 'Mon', null, 'Wed', null, 'Fri', null];

export default function StreakHeatmap({
  activityLog,
  streakOverride,
  className,
}: StreakHeatmapProps) {
  const { grid, stats } = useMemo(() => buildHeatmapGrid(activityLog, 53), [activityLog]);
  const [hovered, setHovered] = useState<{ cell: HeatmapCell; x: number; y: number } | null>(null);

  const displayCurrentStreak = Math.max(stats.currentStreak, streakOverride ?? 0);
  const displayLongestStreak = Math.max(stats.longestStreak, displayCurrentStreak);
  const displayActiveDays = Math.max(stats.activeDays, displayCurrentStreak);
  const displayContributions = Math.max(stats.totalContributions, displayActiveDays);

  return (
    <section
      aria-label="Activity and streaks heatmap"
      className={cn(
        'relative rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden',
        className
      )}
    >
      {/* Subtle emerald top hairline */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#26a641]/55 to-transparent"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="px-5 sm:px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-white tracking-tight">
            <span className="font-mono tabular-nums text-[#39d353]">
              {displayContributions.toLocaleString()}
            </span>{' '}
            {displayContributions === 1 ? 'contribution' : 'contributions'} this year
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            <span className="font-mono text-slate-200 tabular-nums">{displayActiveDays}</span>{' '}
            active {displayActiveDays === 1 ? 'day' : 'days'} recorded · Every solved or attempted problem is logged daily.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span className="text-slate-400">Current:</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {displayCurrentStreak}d
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-slate-400">Longest:</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {displayLongestStreak}d
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <CalendarCheck2 className="w-3.5 h-3.5 text-[#39d353] shrink-0" />
            <span className="text-slate-400">Active:</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {displayActiveDays}d
            </span>
          </div>
        </div>
      </div>

      {/* Heatmap Container — fluid full width */}
      <div className="px-5 sm:px-6 pb-5">
        <div className="rounded-xl border border-white/[0.06] bg-[#0D1117]/90 p-4 overflow-x-auto">
          <div className="w-full min-w-[680px]">
            {/* Month Labels aligned to 53-column grid */}
            <div className="flex gap-2 mb-2">
              <div className="w-7 shrink-0" aria-hidden="true" />
              <div className="flex-1 grid grid-cols-[repeat(53,minmax(0,1fr))] gap-[3px]">
                {grid.map((week, wIdx) => (
                  <div
                    key={wIdx}
                    className="text-[10px] leading-none text-slate-400 font-medium overflow-visible whitespace-nowrap"
                  >
                    {week.monthLabel ?? ''}
                  </div>
                ))}
              </div>
            </div>

            {/* Grid Rows */}
            <div className="flex gap-2 items-stretch">
              {/* Weekday labels evenly matched to 7 rows */}
              <div className="grid grid-rows-7 gap-[3px] shrink-0 w-7">
                {DAY_LABELS.map((label, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-end text-[10px] leading-none text-slate-400 select-none pr-0.5"
                  >
                    {label ?? ''}
                  </div>
                ))}
              </div>

              {/* 53 Week Columns filling 100% width */}
              <div
                className="flex-1 grid grid-cols-[repeat(53,minmax(0,1fr))] gap-[3px] relative"
                onMouseLeave={() => setHovered(null)}
              >
                {grid.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                    {week.cells.map((cell) => {
                      if (cell.isFuture) {
                        return (
                          <div
                            key={cell.date}
                            className="w-full aspect-square rounded-[2px] bg-transparent"
                            aria-hidden="true"
                          />
                        );
                      }

                      return (
                        <button
                          key={cell.date}
                          type="button"
                          aria-label={`${cell.count} ${cell.count === 1 ? 'contribution' : 'contributions'} on ${cell.label}`}
                          onMouseEnter={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHovered({
                              cell,
                              x: rect.left + rect.width / 2,
                              y: rect.top,
                            });
                          }}
                          onFocus={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHovered({
                              cell,
                              x: rect.left + rect.width / 2,
                              y: rect.top,
                            });
                          }}
                          onBlur={() => setHovered(null)}
                          className={cn(
                            'w-full aspect-square rounded-[2px] border transition-transform duration-100 hover:scale-125 hover:z-10 focus:outline-none focus:ring-1 focus:ring-white/70',
                            LEVEL_CLASSES[cell.level]
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Legend */}
            <div className="mt-3.5 pt-2.5 border-t border-white/[0.04] flex items-center justify-between gap-4 text-[11px] text-slate-400">
              <span>
                {displayContributions === 0
                  ? 'Solve your first problem today to light up your streak.'
                  : `${displayActiveDays} active ${displayActiveDays === 1 ? 'day' : 'days'} · ${displayContributions} ${displayContributions === 1 ? 'contribution' : 'contributions'} this year`}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className={cn('w-3 h-3 rounded-[2px] border', LEVEL_CLASSES[lvl])}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Tooltip */}
      {hovered && (
        <div
          role="tooltip"
          style={{
            left: hovered.x,
            top: hovered.y - 10,
          }}
          className="fixed z-50 -translate-x-1/2 -translate-y-full pointer-events-none px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/15 shadow-xl text-[11px] whitespace-nowrap"
        >
          <span className="font-semibold text-white">
            {hovered.cell.count === 0
              ? 'No contributions'
              : `${hovered.cell.count} ${hovered.cell.count === 1 ? 'contribution' : 'contributions'}`}
          </span>
          <span className="text-slate-400 ml-1">on {hovered.cell.label}</span>
        </div>
      )}
    </section>
  );
}
