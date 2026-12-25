import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { FORMULA_SHEETS, type FormulaSheet } from '../data/formulas';
import { TOPICS } from '../data/topics';
import { useFilterStore } from '../store/useFilterStore';
import MathFormula from '../components/formulas/MathFormula';
import { cn } from '../utils/cn';
import type { Topic } from '../types';

type CategoryFilter = 'All' | Topic['category'];

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Quantitative Aptitude', label: 'Quantitative' },
  { value: 'Logical Reasoning', label: 'Logical' },
  { value: 'Verbal Ability', label: 'Verbal' },
];

const CATEGORY_ACCENT: Record<Topic['category'], string> = {
  'Quantitative Aptitude': 'text-[#00D4FF]',
  'Logical Reasoning': 'text-[#F59E0B]',
  'Verbal Ability': 'text-[#A78BFA]',
};

const CATEGORY_SHORT: Record<Topic['category'], string> = {
  'Quantitative Aptitude': 'Quantitative',
  'Logical Reasoning': 'Logical',
  'Verbal Ability': 'Verbal',
};

export default function FormulasPage() {
  const navigate = useNavigate();
  const setTopicFilter = useFilterStore((s) => s.setTopicFilter);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const topicMap = useMemo(() => {
    const map = new Map<string, Topic>();
    for (const t of TOPICS) {
      map.set(t.id, t);
    }
    return map;
  }, []);

  const totalFormulas = useMemo(
    () => FORMULA_SHEETS.reduce((sum, sheet) => sum + sheet.formulas.length, 0),
    []
  );

  const filteredSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULA_SHEETS.map((sheet): FormulaSheet | null => {
      if (selectedCategory !== 'All' && sheet.category !== selectedCategory) {
        return null;
      }
      if (!q) return sheet;

      const sheetMatches =
        sheet.title.toLowerCase().includes(q) ||
        sheet.category.toLowerCase().includes(q) ||
        String(sheet.number).padStart(2, '0').includes(q);

      if (sheetMatches) return sheet;

      const matchingFormulas = sheet.formulas.filter(
        (f) =>
          f.concept.toLowerCase().includes(q) ||
          f.copyText.toLowerCase().includes(q) ||
          (f.note && f.note.toLowerCase().includes(q))
      );

      if (matchingFormulas.length === 0) return null;
      return { ...sheet, formulas: matchingFormulas };
    }).filter((s): s is FormulaSheet => s !== null);
  }, [query, selectedCategory]);

  const visibleFormulaCount = useMemo(
    () => filteredSheets.reduce((sum, sheet) => sum + sheet.formulas.length, 0),
    [filteredSheets]
  );

  const handlePracticeTopic = (sheet: FormulaSheet) => {
    const matchedTopic = topicMap.get(sheet.topicId);
    if (matchedTopic) {
      setTopicFilter(matchedTopic.name);
      navigate('/problems');
    } else {
      navigate('/problems');
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Formula copied');
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1500);
    } catch {
      toast.error('Could not copy formula');
    }
  };

  const hasFilters = query.trim().length > 0 || selectedCategory !== 'All';

  return (
    <div className="max-w-[1280px] mx-auto space-y-6 pb-8">
      {/* Page Header */}
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div className="space-y-1.5 min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F1F5F9] [text-wrap:balance]">
            Formula Cheat Sheet
          </h1>
          <p className="text-sm text-[#94A3B8] max-w-[65ch]">
            Compact quick-reference equations organized by topic for rapid interview revision.
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-[#94A3B8] tabular-nums shrink-0">
          <span>
            <strong className="font-semibold text-[#F1F5F9]">{FORMULA_SHEETS.length}</strong>{' '}
            {FORMULA_SHEETS.length === 1 ? 'topic' : 'topics'}
          </span>
          <span aria-hidden="true" className="text-[#475569]">·</span>
          <span>
            <strong className="font-semibold text-[#F1F5F9]">{totalFormulas}</strong>{' '}
            {totalFormulas === 1 ? 'formula' : 'formulas'}
          </span>
        </div>
      </header>

      {/* Compact Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topic or formula..."
            aria-label="Search formulas"
            className="w-full h-9 bg-[#131720] border border-white/[0.08] rounded-lg pl-9 pr-8 text-sm text-[#F1F5F9] placeholder:text-[#475569] focus:outline-none focus:border-[#00D4FF]/60 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#F1F5F9] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter formulas by category"
          className="inline-flex items-center gap-1 p-1 bg-[#131720] border border-white/[0.06] rounded-lg overflow-x-auto max-w-full"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(tab.value)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60',
                  isActive
                    ? 'bg-[#1A1F2E] text-[#F1F5F9]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick-jump index when multiple sheets are added */}
      {filteredSheets.length > 1 && (
        <nav
          aria-label="Formula sheet topics"
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#94A3B8]"
        >
          <span className="text-[#475569] font-medium">Jump to:</span>
          {filteredSheets.map((sheet) => (
            <a
              key={sheet.id}
              href={`#sheet-${sheet.id}`}
              className="hover:text-[#00D4FF] transition-colors whitespace-nowrap"
            >
              <span className="font-mono text-[#475569] tabular-nums mr-1">
                {String(sheet.number).padStart(2, '0')}.
              </span>
              {sheet.title}
            </a>
          ))}
        </nav>
      )}

      {/* Results meta when filtered */}
      {hasFilters && filteredSheets.length > 0 && (
        <div className="flex items-center justify-between text-xs text-[#94A3B8] tabular-nums">
          <span>
            Showing {visibleFormulaCount}{' '}
            {visibleFormulaCount === 1 ? 'formula' : 'formulas'} across{' '}
            {filteredSheets.length} {filteredSheets.length === 1 ? 'topic' : 'topics'}
          </span>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
            }}
            className="text-[#00D4FF] hover:underline whitespace-nowrap"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Compact Multi-Column Formula Sheet Grid */}
      {filteredSheets.length > 0 ? (
        <section
          aria-label="Formula sheets"
          className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start"
        >
          {filteredSheets.map((sheet) => (
            <article
              key={sheet.id}
              id={`sheet-${sheet.id}`}
              className="bg-[#131720]/95 border border-white/[0.08] rounded-xl overflow-hidden scroll-mt-20"
            >
              {/* Sheet Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.06]">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mono text-xs font-medium text-[#475569] tabular-nums shrink-0">
                      {String(sheet.number).padStart(2, '0')}.
                    </span>
                    <h2 className="font-display text-base font-semibold text-[#F1F5F9] truncate">
                      {sheet.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[#94A3B8]">
                    <span className={CATEGORY_ACCENT[sheet.category]}>
                      {CATEGORY_SHORT[sheet.category]}
                    </span>
                    <span aria-hidden="true" className="text-[#475569]">·</span>
                    <span className="tabular-nums">
                      {sheet.formulas.length}{' '}
                      {sheet.formulas.length === 1 ? 'formula' : 'formulas'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handlePracticeTopic(sheet)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#00D4FF] hover:bg-white/[0.04] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60"
                >
                  Practice
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Dense Concept / Formula Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#0D0F14]/50 border-b border-white/[0.06]">
                      <th
                        scope="col"
                        className="py-2 pl-4 pr-3 text-xs font-medium text-[#94A3B8] w-[42%]"
                      >
                        Concept
                      </th>
                      <th
                        scope="col"
                        className="py-2 px-3 text-xs font-medium text-[#94A3B8]"
                      >
                        Formula
                      </th>
                      <th scope="col" className="w-10 pr-2">
                        <span className="sr-only">Copy</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sheet.formulas.map((entry) => {
                      const isCopied = copiedId === entry.id;
                      return (
                        <tr
                          key={entry.id}
                          className="group border-t border-white/[0.05] first:border-t-0 hover:bg-white/[0.025] transition-colors"
                        >
                          <td className="py-2.5 pl-4 pr-3 align-middle">
                            <div className="text-sm font-medium text-[#E2E8F0] leading-snug">
                              {entry.concept}
                            </div>
                            {entry.note && (
                              <div className="text-xs text-[#94A3B8] mt-0.5 leading-snug">
                                {entry.note}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 align-middle overflow-x-auto">
                            <MathFormula latex={entry.latex} />
                          </td>
                          <td className="py-2 pr-2 align-middle text-right">
                            <button
                              type="button"
                              onClick={() => handleCopy(entry.id, entry.copyText)}
                              aria-label={`Copy ${entry.concept} formula`}
                              title={`Copy: ${entry.copyText}`}
                              className={cn(
                                'inline-flex items-center justify-center w-7 h-7 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60',
                                isCopied
                                  ? 'text-[#10B981]'
                                  : 'text-[#475569] opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#F1F5F9] hover:bg-white/[0.06]'
                              )}
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="bg-[#131720]/70 border border-white/[0.06] rounded-xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-medium text-[#F1F5F9]">
            No formulas match your current filter.
          </p>
          <p className="text-xs text-[#94A3B8]">
            {selectedCategory !== 'All' && !query.trim()
              ? `No cheat sheets have been added under ${selectedCategory} yet.`
              : 'Try a different keyword or clear the active filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
            }}
            className="mt-1 inline-flex items-center px-3.5 py-2 text-xs font-medium text-[#0D0F14] bg-[#00D4FF] hover:bg-[#33DDFF] rounded-lg transition-colors whitespace-nowrap"
          >
            Show all formulas
          </button>
        </div>
      )}
    </div>
  );
}
