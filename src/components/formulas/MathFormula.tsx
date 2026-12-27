import { memo, useMemo } from 'react';
import katex from 'katex';
import { cn } from '../../utils/cn';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

const katexHtmlCache = new Map<string, string>();

function renderLatexCached(latex: string, displayMode: boolean): string | null {
  const key = `${displayMode ? 'D' : 'I'}:${latex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  try {
    const html = katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
    katexHtmlCache.set(key, html);
    return html;
  } catch {
    return null;
  }
}

const MathFormula = memo(function MathFormula({
  latex,
  displayMode = false,
  className,
}: MathFormulaProps) {
  const renderedHtml = useMemo(
    () => renderLatexCached(latex, displayMode),
    [latex, displayMode]
  );

  const sharedClassName = cn(
    'inline-block align-middle text-[#F1F5F9]',
    '[&_.katex]:text-[0.95rem] [&_.katex]:leading-tight [&_.katex]:font-normal',
    '[&_.katex-display]:m-0 [&_.katex_.frac-line]:border-[#94A3B8]/80',
    className
  );

  if (renderedHtml === null) {
    return <span className={sharedClassName}>{latex}</span>;
  }

  return (
    <span
      className={sharedClassName}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
});

export default MathFormula;
