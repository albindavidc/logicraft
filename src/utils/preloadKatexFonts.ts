import mainRegularUrl from 'katex/dist/fonts/KaTeX_Main-Regular.woff2?url';
import mainBoldUrl from 'katex/dist/fonts/KaTeX_Main-Bold.woff2?url';
import mathItalicUrl from 'katex/dist/fonts/KaTeX_Math-Italic.woff2?url';
import size1RegularUrl from 'katex/dist/fonts/KaTeX_Size1-Regular.woff2?url';

const CORE_KATEX_FONT_URLS = [
  mainRegularUrl,
  mainBoldUrl,
  mathItalicUrl,
  size1RegularUrl,
];

let hasPreloaded = false;

/**
 * Injects `<link rel="preload" as="font">` hints for the core KaTeX fonts
 * using Vite-resolved asset URLs so equations render crisply on first view
 * in both dev and production builds.
 */
export function preloadKatexFonts(): void {
  if (hasPreloaded || typeof document === 'undefined') return;
  hasPreloaded = true;

  for (const href of CORE_KATEX_FONT_URLS) {
    if (document.querySelector(`link[rel="preload"][href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.href = href;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  }
}
