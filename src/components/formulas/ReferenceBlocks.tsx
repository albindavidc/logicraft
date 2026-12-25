import { AlertTriangle, Lightbulb } from 'lucide-react';
import MathFormula from './MathFormula';
import type { ReferenceSection, ReferenceTable } from '../../data/formulas';
import { cn } from '../../utils/cn';

const SECTION_ACCENT = [
  'border-blue-500/25',
  'border-emerald-500/25',
  'border-violet-500/25',
  'border-orange-500/25',
] as const;

const CODE_ACCENT = [
  'text-blue-300',
  'text-emerald-300',
  'text-violet-300',
  'text-orange-300',
] as const;

export function ReferenceTableView({ table }: { table: ReferenceTable }) {
  const isDense = table.headers.length >= 6;
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0F131B] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-[#E2E8F0]">{table.title}</h3>
        <span className="text-[11px] text-[#64748B] tabular-nums">
          {table.rows.length} rows
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#0D0F14]/70 border-b border-white/[0.06]">
              {table.headers.map((header, i) => (
                <th
                  key={`${table.title}-h-${i}`}
                  scope="col"
                  className={cn(
                    'py-2 text-[11px] font-medium text-[#94A3B8] whitespace-nowrap',
                    isDense ? 'px-2.5 text-center border-r last:border-r-0 border-white/[0.04]' : 'px-3.5'
                  )}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr
                key={`${table.title}-r-${rIdx}`}
                className="border-t border-white/[0.04] first:border-t-0 hover:bg-white/[0.025] transition-colors"
              >
                {row.map((cell, cIdx) => {
                  const isNumericCol =
                    isDense || (cIdx === 1 && /^[\d.,%+\- ]+$/.test(cell));
                  return (
                    <td
                      key={`${table.title}-c-${rIdx}-${cIdx}`}
                      className={cn(
                        'py-1.5 text-xs leading-snug',
                        isDense
                          ? cn(
                              'px-2.5 text-center font-mono tabular-nums border-r last:border-r-0 border-white/[0.04]',
                              cIdx % 2 === 0 ? 'text-[#94A3B8] bg-white/[0.015]' : 'text-[#00D4FF] font-medium'
                            )
                          : cn(
                              'px-3.5',
                              cIdx === 0 ? 'font-medium text-[#E2E8F0]' : 'text-[#CBD5E1]',
                              isNumericCol && 'font-mono tabular-nums'
                            )
                      )}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.caption && (
        <p className="px-4 py-2 text-[11px] text-[#94A3B8] border-t border-white/[0.05] bg-[#0D0F14]/40">
          {table.caption}
        </p>
      )}
    </div>
  );
}

export function ReferenceSectionsGrid({ sections }: { sections: ReferenceSection[] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
      {sections.map((section, idx) => (
        <div
          key={section.id}
          className={cn(
            'rounded-xl border bg-[#0F131B] p-3.5 flex flex-col gap-2.5',
            SECTION_ACCENT[idx % SECTION_ACCENT.length],
            section.table && sections.length > 2 ? 'lg:col-span-2' : ''
          )}
        >
          <div className="flex items-baseline gap-2 min-w-0">
            {section.code && (
              <span
                className={cn(
                  'font-mono text-[11px] font-semibold tabular-nums shrink-0',
                  CODE_ACCENT[idx % CODE_ACCENT.length]
                )}
              >
                {section.code}
              </span>
            )}
            <h3 className="text-[13px] font-semibold text-[#F1F5F9] leading-snug">
              {section.title}
            </h3>
          </div>

          {section.description && (
            <p className="text-xs text-[#94A3B8] leading-relaxed">{section.description}</p>
          )}

          {section.bullets && section.bullets.length > 0 && (
            <ul className="space-y-1 pl-4 list-disc text-xs text-[#CBD5E1] leading-relaxed marker:text-[#475569]">
              {section.bullets.map((b, bIdx) => (
                <li key={`${section.id}-b-${bIdx}`}>{b}</li>
              ))}
            </ul>
          )}

          {section.table && <ReferenceTableView table={section.table} />}

          {section.steps && section.steps.length > 0 && (
            <div className="space-y-1.5 mt-auto pt-1">
              {section.steps.map((step, sIdx) => (
                <div
                  key={`${section.id}-s-${sIdx}`}
                  className="px-3 py-2 rounded-lg bg-[#131720] border border-white/[0.06] overflow-x-auto flex flex-col gap-1"
                >
                  {step.label && (
                    <span className="text-[11px] font-medium text-[#94A3B8]">{step.label}</span>
                  )}
                  {step.text && (
                    <span className="text-xs text-[#E2E8F0]">{step.text}</span>
                  )}
                  {step.latex && (
                    <MathFormula
                      latex={step.latex}
                      className="[&_.katex]:text-[0.86rem] sm:[&_.katex]:text-[0.9rem]"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {section.warning && (
            <div className="flex items-start gap-2 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-950/20 text-[11px] text-amber-200/90 leading-relaxed">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{section.warning}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function TipsAndMistakesRow({
  tips,
  commonMistakes,
}: {
  tips?: string[];
  commonMistakes?: string[];
}) {
  if ((!tips || tips.length === 0) && (!commonMistakes || commonMistakes.length === 0)) {
    return null;
  }

  return (
    <div
      className={cn(
        'grid gap-3',
        tips?.length && commonMistakes?.length ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
      )}
    >
      {tips && tips.length > 0 && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-dashed border-sky-400/35 bg-sky-950/20">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-[#CBD5E1] leading-relaxed">
            <span className="font-semibold text-amber-300 mr-1.5">Tips:</span>
            <span>{tips.join(' ')}</span>
          </div>
        </div>
      )}

      {commonMistakes && commonMistakes.length > 0 && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-dashed border-rose-400/35 bg-rose-950/15">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs text-[#CBD5E1] leading-relaxed">
            <span className="font-semibold text-rose-300 mr-1.5">Common mistakes:</span>
            <span>{commonMistakes.join(' · ')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
