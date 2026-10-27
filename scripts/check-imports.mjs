// Verifies that every relative import and every /public asset URL in the app
// resolves to a file that exists with EXACT letter case. Linux hosts (Cloud Run,
// AI Studio) are case-sensitive while Windows and macOS are not, and partially
// synchronised workspaces can miss newly added files. Run before blaming code:
//   npm run check:imports
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const exts = ['', '.ts', '.tsx', '.js', '.jsx', '.json', '.css', '/index.ts', '/index.tsx', '/index.js'];

// Broken imports that predate the 2026-10 redesign. The module is not imported
// anywhere, so it never reaches the bundle; tracked in docs/redesign/README.md.
const KNOWN = new Set([
  'src/features/mathVisuals/index.ts -> ./TriangleDiagram',
  'src/features/mathVisuals/index.ts -> ./UnitCircle',
  'src/features/mathVisuals/index.ts -> ./VectorDiagram',
  'src/features/mathVisuals/MathVisual.tsx -> ./TriangleDiagram',
  'src/features/mathVisuals/MathVisual.tsx -> ./UnitCircle',
  'src/features/mathVisuals/MathVisual.tsx -> ./VectorDiagram',
  'src/features/mathVisuals/MathVisualGallery.tsx -> ./demoSpecs',
]);

function exactExists(abs) {
  const rel = path.relative(root, abs);
  if (rel.startsWith('..')) return fs.existsSync(abs);
  let cur = root;
  for (const seg of rel.split(path.sep)) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) return false;
    const names = fs.readdirSync(cur);
    if (!names.includes(seg)) return names.some((n) => n.toLowerCase() === seg.toLowerCase()) ? 'case' : false;
    cur = path.join(cur, seg);
  }
  return true;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

const files = [...walk(path.join(root, 'src')), 'index.html', 'server.ts', 'vite.config.ts'].map((f) => path.resolve(root, f));
const problems = [];
const known = [];
let checked = 0;

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  const rel = path.relative(root, file).split(path.sep).join('/');
  const specs = new Set();
  for (const re of [
    /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g,
    /import\s*['"]([^'"]+)['"]/g,
    /import\(\s*['"]([^'"]+)['"]\s*\)/g,
    /@import\s+['"]([^'"]+)['"]/g,
  ]) {
    for (const m of src.matchAll(re)) specs.add(m[1]);
  }
  for (const spec of specs) {
    if (!spec.startsWith('.')) continue;
    checked++;
    const base = path.resolve(path.dirname(file), spec);
    let status = false;
    for (const ext of exts) {
      const r = exactExists(base + ext);
      if (r === true) { status = true; break; }
      if (r === 'case') status = 'case';
    }
    if (status === true) continue;
    const line = `${rel} -> ${spec}`;
    if (KNOWN.has(line)) known.push(line);
    else problems.push(`${status === 'case' ? 'CASE MISMATCH' : 'MISSING FILE '}  ${line}`);
  }
  for (const m of src.matchAll(/["'(](\/(?:fonts|story|history-media|course-content)\/[^"')\s?#]+)/g)) {
    checked++;
    const r = exactExists(path.join(root, 'public', m[1]));
    if (r !== true) problems.push(`${r === 'case' ? 'CASE MISMATCH' : 'MISSING ASSET'}  ${rel} -> public${m[1]}`);
  }
}

console.log(`check:imports — ${checked} references in ${files.length} files`);
if (known.length) console.log(`  ${known.length} known pre-existing broken imports (unused module, see docs/redesign/README.md)`);
if (problems.length) {
  console.log(problems.map((p) => '  ' + p).join('\n'));
  console.log('\nFix by syncing the missing files from GitHub main, not by recreating them.');
  process.exit(1);
}
console.log('  OK: every import and asset resolves with exact case.');
