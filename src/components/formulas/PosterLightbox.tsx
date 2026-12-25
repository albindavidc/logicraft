import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import type { FormulaSheet } from '../../data/formulas';
import { downloadTopicPoster } from '../../utils/formulaDownload';
import toast from 'react-hot-toast';

interface PosterLightboxProps {
  sheets: FormulaSheet[];
  activeIndex: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export default function PosterLightbox({
  sheets,
  activeIndex,
  onClose,
  onNavigate,
}: PosterLightboxProps) {
  const [imageError, setImageError] = useState(false);
  const sheet = sheets[activeIndex];

  useEffect(() => {
    setImageError(false);
  }, [activeIndex]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && activeIndex > 0) onNavigate(activeIndex - 1);
      if (event.key === 'ArrowRight' && activeIndex < sheets.length - 1) {
        onNavigate(activeIndex + 1);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, sheets.length, onClose, onNavigate]);

  if (!sheet || !sheet.posterUrl) return null;

  const handleDownload = async () => {
    try {
      await downloadTopicPoster(sheet);
      toast.success(`Downloaded ${sheet.title} poster`);
    } catch {
      toast.error('Could not download poster');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${sheet.title} formula poster`}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 max-w-5xl w-full mx-auto mb-3 text-[#F1F5F9]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold truncate">
            {String(sheet.number).padStart(2, '0')}. {sheet.title}
          </h2>
          {sheet.subtitle && (
            <p className="text-xs text-[#94A3B8] truncate">{sheet.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00D4FF] hover:bg-[#33DDFF] text-[#0D0F14] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download Poster
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Poster Canvas */}
      <div
        className="flex-1 flex items-center justify-center min-h-0 relative max-w-5xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {activeIndex > 0 && (
          <button
            type="button"
            onClick={() => onNavigate(activeIndex - 1)}
            aria-label="Previous poster"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white mr-3 shrink-0 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {imageError ? (
          <div className="bg-[#131720] border border-white/10 rounded-xl px-8 py-16 text-center max-w-md">
            <p className="text-sm font-medium text-[#F1F5F9]">Poster preview unavailable</p>
            <p className="text-xs text-[#94A3B8] mt-1">
              You can still view all equations in Cards or Table mode.
            </p>
          </div>
        ) : (
          <img
            src={sheet.posterUrl}
            alt={`${sheet.title} formula sheet poster`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="max-h-full max-w-full object-contain rounded-xl shadow-2xl bg-white"
          />
        )}

        {activeIndex < sheets.length - 1 && (
          <button
            type="button"
            onClick={() => onNavigate(activeIndex + 1)}
            aria-label="Next poster"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white ml-3 shrink-0 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mobile Prev/Next */}
      {sheets.length > 1 && (
        <div
          className="flex sm:hidden items-center justify-center gap-4 mt-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => onNavigate(activeIndex - 1)}
            className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs disabled:opacity-30"
          >
            Previous
          </button>
          <span className="text-xs text-[#94A3B8] tabular-nums">
            {activeIndex + 1} / {sheets.length}
          </span>
          <button
            type="button"
            disabled={activeIndex === sheets.length - 1}
            onClick={() => onNavigate(activeIndex + 1)}
            className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
