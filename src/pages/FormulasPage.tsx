import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Search,
  Table2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { FORMULA_SHEETS, type FormulaCategory, type FormulaSheet } from '../data/formulas';
import { TOPICS } from '../data/topics';
import { useFilterStore } from '../store/useFilterStore';
import MathFormula from '../components/formulas/MathFormula';
import FormulaCard from '../components/formulas/FormulaCard';
import {
  ReferenceSectionsGrid,
  ReferenceTableView,
  TipsAndMistakesRow,
} from '../components/formulas/ReferenceBlocks';
import DownloadMenu, { type DownloadOption } from '../components/formulas/DownloadMenu';
import PosterLightbox from '../components/formulas/PosterLightbox';
import LazySheetBody from '../components/formulas/LazySheetBody';
import {
  downloadCategoryMarkdown,
  downloadCategoryPrintableHtml,
  downloadCategoryZip,
  downloadTopicMarkdown,
  downloadTopicPoster,
  downloadTopicPrintableHtml,
} from '../utils/formulaDownload';
import { cn } from '../utils/cn';
import type { Topic } from '../types';

type CategoryFilter = 'All' | FormulaCategory;
type ViewMode = 'cards' | 'table' | 'posters';

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Quantitative Aptitude', label: 'Quantitative' },
  { value: 'Logical Reasoning', label: 'Logical' },
  { value: 'Verbal Ability', label: 'Verbal' },
  { value: 'TCS NQT & Coding', label: 'TCS NQT & Coding' },
];

const CATEGORY_ACCENT: Record<FormulaCategory, string> = {
  'Quantitative Aptitude': 'text-[#00D4FF]',
  'Logical Reasoning': 'text-[#F59E0B]',
  'Verbal Ability': 'text-[#A78BFA]',
  'TCS NQT & Coding': 'text-[#34D399]',
};

const CATEGORY_SHORT: Record<FormulaCategory, string> = {
  'Quantitative Aptitude': 'Quantitative',
  'Logical Reasoning': 'Logical',
  'Verbal Ability': 'Verbal',
  'TCS NQT & Coding': 'TCS NQT',
};

function sheetMetaLabel(sheet: FormulaSheet): string {
  const parts: string[] = [];
  if (sheet.formulas.length > 0) {
    parts.push(`${sheet.formulas.length} ${sheet.formulas.length === 1 ? 'formula' : 'formulas'}`);
  }
  if (sheet.sections && sheet.sections.length > 0) {
    parts.push(`${sheet.sections.length} ${sheet.sections.length === 1 ? 'section' : 'sections'}`);
  }
  if (sheet.tables && sheet.tables.length > 0) {
    parts.push(`${sheet.tables.length} ${sheet.tables.length === 1 ? 'table' : 'tables'}`);
  }
  return parts.join(' · ') || 'Reference';
}

export default function FormulasPage() {
  const navigate = useNavigate();
  const setTopicFilter = useFilterStore((s) => s.setTopicFilter);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [sheetOverrides, setSheetOverrides] = useState<Record<string, 'poster' | 'structured'>>({});
  const [collapsedSheets, setCollapsedSheets] = useState<Record<string, boolean>>({});
  const [eagerSheets, setEagerSheets] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedPosters, setFailedPosters] = useState<Record<string, boolean>>({});
  const [lightboxSheetId, setLightboxSheetId] = useState<string | null>(null);

  const topicMap = useMemo(() => {
    const map = new Map<string, Topic>();
    for (const t of TOPICS) map.set(t.id, t);
    return map;
  }, []);

  const totalFormulas = useMemo(
    () => FORMULA_SHEETS.reduce((sum, sheet) => sum + sheet.formulas.length, 0),
    []
  );

  const totalTables = useMemo(
    () =>
      FORMULA_SHEETS.reduce(
        (sum, sheet) =>
          sum +
          (sheet.tables?.length || 0) +
          (sheet.sections?.filter((s) => s.table).length || 0),
        0
      ),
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
        (sheet.subtitle && sheet.subtitle.toLowerCase().includes(q)) ||
        sheet.category.toLowerCase().includes(q) ||
        String(sheet.number).padStart(2, '0').includes(q) ||
        (sheet.tips && sheet.tips.some((t) => t.toLowerCase().includes(q))) ||
        (sheet.commonMistakes &&
          sheet.commonMistakes.some((m) => m.toLowerCase().includes(q)));

      if (sheetMatches) return sheet;

      const matchingFormulas = sheet.formulas.filter(
        (f) =>
          f.concept.toLowerCase().includes(q) ||
          f.copyText.toLowerCase().includes(q) ||
          (f.note && f.note.toLowerCase().includes(q)) ||
          (f.example && f.example.toLowerCase().includes(q))
      );

      const matchingSections = (sheet.sections || []).filter(
        (sec) =>
          sec.title.toLowerCase().includes(q) ||
          (sec.code && sec.code.toLowerCase().includes(q)) ||
          (sec.description && sec.description.toLowerCase().includes(q)) ||
          (sec.warning && sec.warning.toLowerCase().includes(q)) ||
          (sec.bullets && sec.bullets.some((b) => b.toLowerCase().includes(q))) ||
          (sec.steps &&
            sec.steps.some(
              (st) =>
                (st.label && st.label.toLowerCase().includes(q)) ||
                (st.text && st.text.toLowerCase().includes(q)) ||
                (st.latex && st.latex.toLowerCase().includes(q))
            )) ||
          (sec.table &&
            (sec.table.title.toLowerCase().includes(q) ||
              sec.table.rows.some((r) => r.some((c) => c.toLowerCase().includes(q)))))
      );

      const matchingTables = (sheet.tables || []).filter(
        (tb) =>
          tb.title.toLowerCase().includes(q) ||
          (tb.caption && tb.caption.toLowerCase().includes(q)) ||
          tb.rows.some((r) => r.some((c) => c.toLowerCase().includes(q)))
      );

      if (
        matchingFormulas.length === 0 &&
        matchingSections.length === 0 &&
        matchingTables.length === 0
      ) {
        return null;
      }

      return {
        ...sheet,
        formulas: matchingFormulas,
        sections: matchingSections,
        tables: matchingTables,
      };
    }).filter((s): s is FormulaSheet => s !== null);
  }, [query, selectedCategory]);

  const posterSheets = useMemo(
    () => filteredSheets.filter((s) => Boolean(s.posterUrl)),
    [filteredSheets]
  );

  const lightboxIndex = useMemo(() => {
    if (!lightboxSheetId) return -1;
    return posterSheets.findIndex((s) => s.id === lightboxSheetId);
  }, [lightboxSheetId, posterSheets]);

  const activeCategoryLabel =
    selectedCategory === 'All' ? 'All Formulas' : selectedCategory;

  const categoryDownloadOptions: DownloadOption[] = [
    {
      id: 'zip',
      label: 'Full Pack (.zip)',
      description: 'All posters, PNG cards, printable HTML & Markdown handbook',
      onSelect: async () => {
        try {
          await downloadCategoryZip(activeCategoryLabel, filteredSheets);
          toast.success(`Downloaded ${activeCategoryLabel} pack`);
        } catch {
          toast.error('Could not build ZIP download');
        }
      },
    },
    {
      id: 'html',
      label: 'Printable PDF Pack (.html)',
      description: 'Open in browser to Print or Save as multi-page PDF',
      onSelect: () => {
        downloadCategoryPrintableHtml(activeCategoryLabel, filteredSheets);
        toast.success('Printable sheet pack downloaded');
      },
    },
    {
      id: 'md',
      label: 'Markdown Notes (.md)',
      description: 'Complete formulas, worked examples, tables & tips',
      onSelect: () => {
        downloadCategoryMarkdown(activeCategoryLabel, filteredSheets);
        toast.success('Markdown notes downloaded');
      },
    },
  ];

  const getTopicDownloadOptions = (sheet: FormulaSheet): DownloadOption[] => [
    {
      id: 'poster',
      label: sheet.posterUrl ? 'Original Poster (.jpg)' : 'Summary Image (.png)',
      description: sheet.posterUrl
        ? 'Exact high-resolution illustrated chart'
        : 'Rendered dark-theme quick-reference image',
      onSelect: async () => {
        try {
          await downloadTopicPoster(sheet);
          toast.success(`Downloaded ${sheet.title}`);
        } catch {
          toast.error('Could not download poster');
        }
      },
    },
    {
      id: 'html',
      label: 'Printable Sheet (.html)',
      description: 'Formatted cleanly for Print / Save as PDF',
      onSelect: () => {
        downloadTopicPrintableHtml(sheet);
        toast.success('Printable sheet downloaded');
      },
    },
    {
      id: 'md',
      label: 'Markdown Notes (.md)',
      description: 'Copy-ready text, equations, tables & tips',
      onSelect: () => {
        downloadTopicMarkdown(sheet);
        toast.success('Markdown notes downloaded');
      },
    },
  ];

  const handlePracticeTopic = (sheet: FormulaSheet) => {
    const matchedTopic = sheet.topicId ? topicMap.get(sheet.topicId) : undefined;
    if (matchedTopic) {
      setTopicFilter(matchedTopic.name);
      navigate('/problems');
    }
  };

  const handleCopy = useCallback(async (id: string, text: string) => {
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
  }, []);

  const toggleSheetCollapsed = (id: string) => {
    setEagerSheets((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    setCollapsedSheets((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allCollapsed =
    filteredSheets.length > 0 && filteredSheets.every((s) => collapsedSheets[s.id]);

  const handleToggleAllCollapse = () => {
    if (allCollapsed) {
      setCollapsedSheets({});
    } else {
      const next: Record<string, boolean> = {};
      for (const s of filteredSheets) next[s.id] = true;
      setCollapsedSheets(next);
    }
  };

  const hasFilters = query.trim().length > 0 || selectedCategory !== 'All';

  return (
    <div className="max-w-[1360px] mx-auto space-y-6 pb-10">
      {/* Page Header */}
      <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div className="space-y-1.5 min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F1F5F9] [text-wrap:balance]">
            Formula Cheat Sheet
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#94A3B8]">
            <span>Structured equations, worked examples, reference tables, and downloadable posters.</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#475569]">·</span>
            <span className="text-xs tabular-nums whitespace-nowrap">
              <strong className="font-semibold text-[#F1F5F9]">{FORMULA_SHEETS.length}</strong>{' '}
              topics ·{' '}
              <strong className="font-semibold text-[#F1F5F9]">{totalFormulas}</strong>{' '}
              formulas ·{' '}
              <strong className="font-semibold text-[#F1F5F9]">{totalTables}</strong>{' '}
              tables
            </span>
          </div>
        </div>

        {filteredSheets.length > 0 && (
          <div className="shrink-0">
            <DownloadMenu
              label={
                selectedCategory === 'All'
                  ? 'Download All'
                  : `Download ${CATEGORY_SHORT[selectedCategory]}`
              }
              options={categoryDownloadOptions}
              variant="primary"
              ariaLabel="Download entire category formula sheets"
            />
          </div>
        )}
      </header>

      {/* Toolbar: Search + Category Filter + View Mode */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="relative w-full xl:max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topic, equation, table, or example..."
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

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category Segmented Tabs */}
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

          {/* View Mode Segmented Switcher */}
          <div
            role="group"
            aria-label="Formula display layout"
            className="inline-flex items-center gap-1 p-1 bg-[#131720] border border-white/[0.06] rounded-lg"
          >
            {(
              [
                { mode: 'cards', label: 'Cards', icon: LayoutGrid },
                { mode: 'table', label: 'Table', icon: Table2 },
                { mode: 'posters', label: 'Posters', icon: ImageIcon },
              ] as const
            ).map(({ mode, label, icon: Icon }) => {
              const isActive = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setViewMode(mode);
                    setSheetOverrides({});
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60',
                    isActive
                      ? 'bg-[#1A1F2E] text-[#00D4FF]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick-jump topic bar + Collapse/Expand control */}
      {filteredSheets.length > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2 border-b border-white/[0.05]">
          <nav
            aria-label="Formula sheet topics"
            className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-[#94A3B8]"
          >
            {filteredSheets.map((sheet) => (
              <a
                key={sheet.id}
                href={`#sheet-${sheet.id}`}
                onClick={() => {
                  setEagerSheets((prev) => (prev[sheet.id] ? prev : { ...prev, [sheet.id]: true }));
                  if (collapsedSheets[sheet.id]) {
                    setCollapsedSheets((prev) => ({ ...prev, [sheet.id]: false }));
                  }
                }}
                className="hover:text-[#00D4FF] transition-colors whitespace-nowrap"
              >
                <span className="font-mono text-[#475569] tabular-nums mr-1">
                  {String(sheet.number).padStart(2, '0')}.
                </span>
                {sheet.title.split(' — ')[0]}
              </a>
            ))}
          </nav>

          {viewMode !== 'posters' && (
            <button
              type="button"
              onClick={handleToggleAllCollapse}
              className="text-xs text-[#94A3B8] hover:text-[#F1F5F9] whitespace-nowrap shrink-0 self-start transition-colors"
            >
              {allCollapsed ? 'Expand all' : 'Collapse all'}
            </button>
          )}
        </div>
      )}

      {/* Active filter summary */}
      {hasFilters && filteredSheets.length > 0 && (
        <div className="flex items-center justify-between text-xs text-[#94A3B8] tabular-nums">
          <span>
            Showing {filteredSheets.length}{' '}
            {filteredSheets.length === 1 ? 'topic' : 'topics'} matching your filter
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

      {/* Empty State */}
      {filteredSheets.length === 0 ? (
        <div className="bg-[#131720]/70 border border-white/[0.06] rounded-xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-medium text-[#F1F5F9]">
            No formulas or notes match your current filter.
          </p>
          <p className="text-xs text-[#94A3B8]">
            Try a different keyword or clear the active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
            }}
            className="mt-1 inline-flex items-center px-3.5 py-2 text-xs font-medium text-[#0D0F14] bg-[#00D4FF] hover:bg-[#33DDFF] rounded-lg transition-colors whitespace-nowrap"
          >
            Show all sheets
          </button>
        </div>
      ) : viewMode === 'posters' ? (
        <section
          aria-label="Formula posters gallery"
          className="grid grid-cols-1 lg:grid-cols-2 gap-5"
        >
          {posterSheets.length === 0 ? (
            <div className="lg:col-span-2 bg-[#131720]/70 border border-white/[0.06] rounded-xl px-6 py-10 text-center space-y-2">
              <p className="text-sm font-medium text-[#F1F5F9]">
                No illustrated poster images in this filter.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className="text-xs text-[#00D4FF] hover:underline"
              >
                Switch to Cards view
              </button>
            </div>
          ) : (
            posterSheets.map((sheet) => {
              const failed = failedPosters[sheet.id];
              return (
                <article
                  key={sheet.id}
                  id={`sheet-${sheet.id}`}
                  className="bg-[#131720]/95 border border-white/[0.08] rounded-xl overflow-hidden flex flex-col scroll-mt-20"
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.06]">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-[#F1F5F9] truncate">
                        <span className="font-mono text-xs text-[#475569] tabular-nums mr-1.5">
                          {String(sheet.number).padStart(2, '0')}.
                        </span>
                        {sheet.title}
                      </h2>
                      {sheet.subtitle && (
                        <p className="text-xs text-[#94A3B8] truncate mt-0.5">{sheet.subtitle}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setLightboxSheetId(sheet.id)}
                        aria-label={`Zoom ${sheet.title} poster`}
                        className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/[0.05] rounded-md transition-colors"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Zoom</span>
                      </button>
                      <DownloadMenu
                        label="Download"
                        options={getTopicDownloadOptions(sheet)}
                        ariaLabel={`Download ${sheet.title} formulas`}
                      />
                    </div>
                  </div>

                  {failed ? (
                    <div className="p-10 text-center text-xs text-[#94A3B8]">
                      Poster preview unavailable — switch to Cards view to read all equations.
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLightboxSheetId(sheet.id)}
                      className="block w-full bg-white p-2 sm:p-3 text-left cursor-zoom-in group"
                      aria-label={`Open full-size ${sheet.title} poster`}
                    >
                      <img
                        src={sheet.posterUrl}
                        alt={`${sheet.title} formula sheet poster`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedPosters((prev) => ({ ...prev, [sheet.id]: true }))
                        }
                        className="w-full h-auto rounded-lg transition-transform duration-200 group-hover:scale-[1.005]"
                      />
                    </button>
                  )}
                </article>
              );
            })
          )}
        </section>
      ) : (
        /* Structured Cards (4x5 grid + Worked Sections + Reference Tables) or Compact Table View */
        <section aria-label="Formula sheets" className="space-y-6">
          {filteredSheets.map((sheet, sheetIdx) => {
            const isCollapsed = Boolean(collapsedSheets[sheet.id]);
            const isEager =
              sheetIdx < 2 || hasFilters || Boolean(eagerSheets[sheet.id]);
            const showInlinePoster =
              sheetOverrides[sheet.id] === 'poster' &&
              Boolean(sheet.posterUrl) &&
              !failedPosters[sheet.id];
            const matchedTopic = sheet.topicId ? topicMap.get(sheet.topicId) : undefined;

            return (
              <article
                key={sheet.id}
                id={`sheet-${sheet.id}`}
                className="bg-[#131720]/95 border border-white/[0.08] rounded-xl overflow-hidden scroll-mt-20 [content-visibility:auto] [contain-intrinsic-size:auto_360px]"
              >
                {/* Sheet Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 border-b border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => toggleSheetCollapsed(sheet.id)}
                    aria-expanded={!isCollapsed}
                    className="flex items-start gap-2.5 min-w-0 text-left group"
                  >
                    <span className="mt-1 text-[#475569] group-hover:text-[#F1F5F9] transition-colors shrink-0">
                      {isCollapsed ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono text-xs font-medium text-[#475569] tabular-nums">
                          {String(sheet.number).padStart(2, '0')}.
                        </span>
                        <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                          {sheet.title}
                        </h2>
                        <span className="text-xs text-[#94A3B8] tabular-nums">
                          <span className={CATEGORY_ACCENT[sheet.category]}>
                            {CATEGORY_SHORT[sheet.category]}
                          </span>
                          {' · '}
                          {sheetMetaLabel(sheet)}
                        </span>
                      </div>
                      {sheet.subtitle && (
                        <p className="text-xs text-[#94A3B8] mt-0.5">{sheet.subtitle}</p>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 pl-6 sm:pl-0">
                    {sheet.posterUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCollapsedSheets((prev) => ({ ...prev, [sheet.id]: false }));
                          setSheetOverrides((prev) => ({
                            ...prev,
                            [sheet.id]: showInlinePoster ? 'structured' : 'poster',
                          }));
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                          showInlinePoster
                            ? 'bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/30'
                            : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/[0.05]'
                        )}
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>{showInlinePoster ? 'View Equations' : 'Poster'}</span>
                      </button>
                    )}

                    {matchedTopic && (
                      <button
                        type="button"
                        onClick={() => handlePracticeTopic(sheet)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#00D4FF] hover:bg-white/[0.04] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60"
                      >
                        Practice
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <DownloadMenu
                      label="Download"
                      options={getTopicDownloadOptions(sheet)}
                      ariaLabel={`Download ${sheet.title} formulas`}
                    />
                  </div>
                </div>

                {/* Sheet Body */}
                {!isCollapsed && (
                  <>
                    {showInlinePoster ? (
                      <div className="bg-white p-3 sm:p-5 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setLightboxSheetId(sheet.id)}
                          className="max-w-3xl w-full cursor-zoom-in"
                          aria-label={`Zoom ${sheet.title} poster`}
                        >
                          <img
                            src={sheet.posterUrl}
                            alt={`${sheet.title} formula sheet poster`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedPosters((prev) => ({ ...prev, [sheet.id]: true }))
                            }
                            className="w-full h-auto rounded-lg shadow-sm"
                          />
                        </button>
                      </div>
                    ) : (
                      <LazySheetBody
                        eager={isEager}
                        placeholderCount={
                          sheet.formulas.length || (sheet.sections?.length ?? 2) * 2
                        }
                      >
                        <div className="p-4 space-y-4">
                        {/* Quick Formulas (Cards or Table) */}
                        {sheet.formulas.length > 0 &&
                          (viewMode === 'cards' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
                              {sheet.formulas.map((entry, idx) => (
                                <FormulaCard
                                  key={entry.id}
                                  entry={entry}
                                  index={idx}
                                  isCopied={copiedId === entry.id}
                                  onCopy={handleCopy}
                                />
                              ))}
                            </div>
                          ) : (
                            <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
                              <table className="w-full border-collapse text-left">
                                <thead>
                                  <tr className="bg-[#0D0F14]/70 border-b border-white/[0.06]">
                                    <th scope="col" className="py-2 pl-4 pr-2 text-xs font-medium text-[#94A3B8] w-10">
                                      #
                                    </th>
                                    <th scope="col" className="py-2 px-3 text-xs font-medium text-[#94A3B8] w-[32%]">
                                      Concept
                                    </th>
                                    <th scope="col" className="py-2 px-3 text-xs font-medium text-[#94A3B8]">
                                      Formula
                                    </th>
                                    <th scope="col" className="py-2 px-3 text-xs font-medium text-[#94A3B8] hidden md:table-cell w-[28%]">
                                      Notes / Example
                                    </th>
                                    <th scope="col" className="w-10 pr-2">
                                      <span className="sr-only">Copy</span>
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sheet.formulas.map((entry, idx) => {
                                    const isCopied = copiedId === entry.id;
                                    return (
                                      <tr
                                        key={entry.id}
                                        className="group border-t border-white/[0.05] first:border-t-0 hover:bg-white/[0.025] transition-colors"
                                      >
                                        <td className="py-2.5 pl-4 pr-2 align-middle font-mono text-xs text-[#475569] tabular-nums">
                                          {idx + 1}
                                        </td>
                                        <td className="py-2.5 px-3 align-middle">
                                          <div className="text-sm font-medium text-[#E2E8F0] leading-snug">
                                            {entry.concept}
                                          </div>
                                          {(entry.note || entry.example) && (
                                            <div className="md:hidden text-xs text-[#94A3B8] mt-0.5 leading-snug">
                                              {[entry.note, entry.example].filter(Boolean).join(' · ')}
                                            </div>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-3 align-middle overflow-x-auto">
                                          <MathFormula latex={entry.latex} />
                                        </td>
                                        <td className="py-2.5 px-3 align-middle hidden md:table-cell text-xs text-[#94A3B8] leading-snug">
                                          {[entry.note, entry.example].filter(Boolean).join(' · ') || '—'}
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
                          ))}

                        {/* Worked Example & Concept Sections */}
                        {sheet.sections && sheet.sections.length > 0 && (
                          <ReferenceSectionsGrid sections={sheet.sections} />
                        )}

                        {/* Standalone Reference Tables */}
                        {sheet.tables && sheet.tables.length > 0 && (
                          <div className="space-y-3">
                            {sheet.tables.map((table) => (
                              <ReferenceTableView key={table.title} table={table} />
                            ))}
                          </div>
                        )}

                        {/* Tips & Common Mistakes */}
                        <TipsAndMistakesRow
                          tips={sheet.tips}
                          commonMistakes={sheet.commonMistakes}
                        />
                        </div>
                      </LazySheetBody>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Full-screen Poster Lightbox */}
      {lightboxIndex >= 0 && (
        <PosterLightbox
          sheets={posterSheets}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxSheetId(null)}
          onNavigate={(nextIdx) => setLightboxSheetId(posterSheets[nextIdx].id)}
        />
      )}
    </div>
  );
}
