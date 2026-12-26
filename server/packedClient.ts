import { createReadStream, existsSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createGunzip } from 'node:zlib';
import { pipeline } from 'node:stream';

export function packedClient(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const asset = req.url?.split('?')[0];
  if (!asset || !/^\/assets\/[\w.-]+\.(js|css)$/.test(asset) ||
      (req.method !== 'GET' && req.method !== 'HEAD')) return next();
  const file = 'dist' + asset + '.gz';
  if (!existsSync(file)) return next();
  const gzip = (req.headers['accept-encoding'] || '').split(',').some(v =>
    /^gzip$/i.test(v.trim()));
  res.setHeader('Content-Type', asset.endsWith('.css') ? 'text/css' : 'text/javascript');
  res.setHeader('Vary', 'Accept-Encoding');
  if (gzip) res.setHeader('Content-Encoding', 'gzip');
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file);
  const finish = (err: NodeJS.ErrnoException | null) => { if (err) res.destroy(err); };
  if (gzip) pipeline(stream, res, finish);
  else pipeline(stream, createGunzip(), res, finish);
}
