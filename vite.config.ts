import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/**
 * Rewrites KaTeX's default `font-display:block` to `font-display:swap` so
 * equations remain legible immediately instead of flashing blank boxes with
 * floating fraction bars while math fonts download.
 */
function katexFontDisplaySwap(): Plugin {
  return {
    name: 'katex-font-display-swap',
    enforce: 'pre',
    transform(code, id) {
      if (/node_modules[\\/]+katex[\\/]+dist[\\/]+katex(\.min)?\.css/.test(id)) {
        return {
          code: code.replaceAll('font-display:block', 'font-display:swap'),
          map: null,
        };
      }
      return null;
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [katexFontDisplaySwap(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
