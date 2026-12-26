import { packedClient } from './server/packedClient.ts';
import { defineConfig, type Plugin } from 'vite';
import express from 'express';
import { registerEduLibrary } from './server/eduLibrary.ts';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { paidContent } from './scripts/vitePaidContent.ts';

/**
 * The static first paint in index.html carries its own inline CSS, so the app
 * stylesheet does not need to block rendering. Turn the built entry
 * stylesheet into a preload that applies itself on load; src/main.tsx waits
 * for it before mounting React, so the app never renders unstyled.
 */
function nonBlockingEntryCss(): Plugin {
  return {
    name: 'ubt-non-blocking-entry-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(
        /<link rel="stylesheet"( crossorigin)? href="([^"]+\.css)">/,
        (_m, crossorigin = '', href) =>
          `<link rel="preload" as="style"${crossorigin} href="${href}" data-app-css onload="this.onload=null;this.rel='stylesheet'">` +
          `<noscript><link rel="stylesheet"${crossorigin} href="${href}"></noscript>`,
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [{
    name: 'preview-packed-client',
    configurePreviewServer(server) { server.middlewares.use(packedClient); },
  }, {
    name: 'local-textbook-preview',
    apply: 'serve',
    configureServer(server) {
      if (server.config.server.middlewareMode) return;
      const library = express();
      registerEduLibrary(library);
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/edu/library/pdf/')) library(req, res, next);
        else next();
      });
    },
  }, paidContent(), react(), tailwindcss(), nonBlockingEntryCss()],
  build: {
    // public/ (story audio, images, video, course content, SEO files) is served by
    // server.ts straight from public/ in production. Not copying it into dist keeps
    // the published artifact under AI Studio's 250 MB upload limit (it was counted twice).
    copyPublicDir: false,
    // No source maps in production: DevTools then shows only the minified bundle.
    sourcemap: false,
  },
});
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
