import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { cn } from '../../utils/cn';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export default function MathFormula({
  latex,
  displayMode = false,
  className,
}: MathFormulaProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    try {
      katex.render(latex, el, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      el.textContent = latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      ref={containerRef}
      className={cn(
        'inline-block align-middle text-[#F1F5F9]',
        '[&_.katex]:text-[0.95rem] [&_.katex]:leading-tight [&_.katex]:font-normal',
        '[&_.katex-display]:m-0 [&_.katex_.frac-line]:border-[#94A3B8]/80',
        className
      )}
    />
  );
}
