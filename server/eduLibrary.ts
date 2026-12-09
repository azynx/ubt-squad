import type express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

interface RegistryEntry {
  localPath: string;
  resolvedPdfUrl: string;
  title: string;
  authorized: boolean;
}

const ALLOWED_PUBLISHER_HOSTS = new Set([
  'almatykitap.kz',
  'www.almatykitap.kz',
  'www.armanpv.com',
  'armanpv.com',
  'expert.keleshek-2030.kz',
  'expert.study-inn.kz',
  'zhazushy.kz',
]);

let registryCache: Record<string, RegistryEntry> | null = null;

function loadRegistry(): Record<string, RegistryEntry> {
  if (registryCache) return registryCache;
  const candidates = [
    path.resolve(process.cwd(), 'server', 'data', 'officialBooksRegistry.json'),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'data', 'officialBooksRegistry.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      registryCache = JSON.parse(fs.readFileSync(p, 'utf-8')) as Record<string, RegistryEntry>;
      return registryCache;
    }
  }
  registryCache = {};
  return registryCache;
}

export function registerEduLibrary(app: express.Express): void {
  // Stream an authorized official school textbook PDF (local verified copy or whitelisted official URL)
  app.get('/api/edu/library/pdf/:bookId', async (req, res) => {
    const bookId = String(req.params.bookId || '').trim();
    if (!/^[a-z0-9-]{4,80}$/.test(bookId)) {
      return res.status(400).json({ error: 'Invalid book ID' });
    }

    const entry = loadRegistry()[bookId];
    if (!entry || !entry.authorized) {
      return res.status(404).json({ error: 'Authorized textbook not found' });
    }

    // 1. Prefer verified local file if present on host (zero upstream bandwidth & instant byte-range streaming)
    if (entry.localPath && fs.existsSync(entry.localPath)) {
      const stat = fs.statSync(entry.localPath);
      const range = req.headers.range;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match) {
          const start = match[1] ? parseInt(match[1], 10) : 0;
          const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
          if (start <= end && start < stat.size) {
            res.status(206);
            res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
            res.setHeader('Content-Length', String(end - start + 1));
            fs.createReadStream(entry.localPath, { start, end }).pipe(res);
            return;
          }
        }
      }

      res.setHeader('Content-Length', String(stat.size));
      fs.createReadStream(entry.localPath).pipe(res);
      return;
    }

    // 2. Fallback: stream from whitelisted official publisher URL without duplicating files
    try {
      const parsed = new URL(entry.resolvedPdfUrl);
      if (!ALLOWED_PUBLISHER_HOSTS.has(parsed.hostname.toLowerCase())) {
        return res.status(403).json({ error: 'Publisher origin not whitelisted' });
      }
      const upstream = await fetch(entry.resolvedPdfUrl, {
        headers: { 'User-Agent': 'UBT-SQUAD-DigitalLibrary/1.0' },
      });
      if (!upstream.ok || !upstream.body) {
        return res.status(502).json({ error: `Official source unavailable (HTTP ${upstream.status})` });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      const len = upstream.headers.get('content-length');
      if (len) res.setHeader('Content-Length', len);

      const reader = upstream.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(Buffer.from(value));
      }
      res.end();
    } catch (err: any) {
      console.error('[eduLibrary] PDF proxy error:', err?.message || err);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Could not stream official textbook PDF' });
      }
    }
  });
}
