import { memo } from 'react';
import { Check, Copy } from 'lucide-react';
import MathFormula from './MathFormula';
import type { FormulaEntry } from '../../data/formulas';
import { cn } from '../../utils/cn';

// Exact 4-color rotating palette from the uploaded formula posters (blue, emerald, violet, orange)
const ACCENT_CYCLE = [
  {
    cardBorder: 'border-blue-500/35 hover:border-blue-400/60',
    badgeBg: 'bg-blue-600',
    eqBorder: 'border-blue-500/30 bg-blue-950/20',
    exampleText: 'text-blue-200/90',
  },
  {
    cardBorder: 'border-emerald-500/35 hover:border-emerald-400/60',
    badgeBg: 'bg-emerald-600',
    eqBorder: 'border-emerald-500/30 bg-emerald-950/20',
    exampleText: 'text-emerald-200/90',
  },
  {
    cardBorder: 'border-violet-500/35 hover:border-violet-400/60',
    badgeBg: 'bg-violet-600',
    eqBorder: 'border-violet-500/30 bg-violet-950/20',
    exampleText: 'text-violet-200/90',
  },
  {
    cardBorder: 'border-orange-500/35 hover:border-orange-400/60',
    badgeBg: 'bg-orange-500',
    eqBorder: 'border-orange-500/30 bg-orange-950/20',
    exampleText: 'text-orange-200/90',
  },
] as const;

interface FormulaCardProps {
  entry: FormulaEntry;
  index: number;
  isCopied: boolean;
  onCopy: (id: string, text: string) => void;
}

const FormulaCard = memo(function FormulaCard({
  entry,
  index,
  isCopied,
  onCopy,
}: FormulaCardProps) {
  const theme = ACCENT_CYCLE[index % ACCENT_CYCLE.length];

  return (
    <div
      className={cn(
        'group flex flex-col justify-between gap-2.5 p-3 rounded-xl border bg-[#0F131B] transition-colors h-full',
        theme.cardBorder
      )}
    >
      {/* Numbered badge + Concept + Copy affordance */}
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0">
            <span
              className={cn(
                'w-5 h-5 rounded-full text-[11px] font-bold text-white inline-flex items-center justify-center shrink-0 tabular-nums mt-0.5',
                theme.badgeBg
              )}
            >
              {index + 1}
            </span>
            <h3 className="text-[13px] font-semibold text-[#F1F5F9] leading-snug">
              {entry.concept}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onCopy(entry.id, entry.copyText)}
            aria-label={`Copy ${entry.concept} formula`}
            title={`Copy: ${entry.copyText}`}
            className={cn(
              'inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60',
              isCopied
                ? 'text-emerald-400'
                : 'text-[#64748B] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#F1F5F9] hover:bg-white/[0.08]'
            )}
          >
            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {entry.note && (
          <p className="text-[11px] text-[#94A3B8] leading-snug pl-7">{entry.note}</p>
        )}

        {entry.example && (
          <p
            className={cn(
              'text-[11px] leading-snug pl-7 font-mono tabular-nums',
              theme.exampleText
            )}
          >
            {entry.example}
          </p>
        )}
      </div>

      {/* Boxed equation */}
      <div
        className={cn(
          'mt-auto px-2.5 py-2 rounded-lg border text-center overflow-x-auto',
          theme.eqBorder
        )}
      >
        <MathFormula
          latex={entry.latex}
          className="[&_.katex]:text-[0.88rem] sm:[&_.katex]:text-[0.92rem]"
        />
      </div>
    </div>
  );
});

export default FormulaCard;
