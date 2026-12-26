import { readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';

// Only Vite output is packed. Source files and public media remain untouched.
let saved = 0;
for (const name of readdirSync('dist/assets')) {
  if (!/^[\w.-]+\.(js|css)$/.test(name)) continue;
  const file = 'dist/assets/' + name;
  const source = readFileSync(file);
  if (source.length < 4096) continue;
  const packed = gzipSync(source, { level: 9 });
  if (packed.length >= source.length) continue;
  writeFileSync(file + '.gz', packed);
  if (!gunzipSync(readFileSync(file + '.gz')).equals(source)) throw Error(file);
  unlinkSync(file); // Only the redundant Vite output, after a byte-for-byte check
  saved += source.length - packed.length;
}
console.log('Client bytes saved:', saved);
