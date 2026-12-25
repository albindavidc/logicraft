import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface DownloadOption {
  id: string;
  label: string;
  description?: string;
  onSelect: () => void | Promise<void>;
}

interface DownloadMenuProps {
  label: string;
  options: DownloadOption[];
  variant?: 'primary' | 'subtle';
  align?: 'left' | 'right';
  ariaLabel?: string;
}

export default function DownloadMenu({
  label,
  options,
  variant = 'subtle',
  align = 'right',
  ariaLabel,
}: DownloadMenuProps) {
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = async (option: DownloadOption) => {
    setBusyId(option.id);
    try {
      await option.onSelect();
    } finally {
      setBusyId(null);
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel || label}
        disabled={busyId !== null}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60 disabled:opacity-60',
          variant === 'primary'
            ? 'px-3.5 py-2 bg-[#00D4FF] hover:bg-[#33DDFF] text-[#0D0F14]'
            : 'px-2.5 py-1.5 border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] text-[#E2E8F0]'
        )}
      >
        {busyId ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>{busyId ? 'Preparing...' : label}</span>
        <ChevronDown className={cn('w-3 h-3 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute top-full mt-1.5 w-60 bg-[#1A1F2E] border border-white/[0.1] rounded-xl shadow-2xl py-1.5 z-40',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="menuitem"
              onClick={() => handleSelect(opt)}
              disabled={busyId !== null}
              className="w-full text-left px-3.5 py-2 hover:bg-white/[0.06] transition-colors flex flex-col gap-0.5 disabled:opacity-50"
            >
              <span className="text-xs font-medium text-[#F1F5F9]">{opt.label}</span>
              {opt.description && (
                <span className="text-[11px] text-[#94A3B8] leading-snug">{opt.description}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
