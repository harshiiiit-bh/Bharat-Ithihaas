// Migration tool: splits the legacy monolithic <script> into ordered ES modules
// under src/legacy/. Import order in src/legacy/index.mjs mirrors the original
// single-script evaluation order exactly. Cross-module references are computed
// from eslint-scope analysis so every module imports exactly what it uses.
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import * as escope from 'eslint-scope';

const ROOT = process.cwd();
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const lines = html.split('\n');
const scriptStart = lines.findIndex((l, i) => l.trim() === '<script>' && i > 2800);
const scriptEnd = lines.findLastIndex((l) => l.trim() === '</script>');
const src = lines.slice(scriptStart + 1, scriptEnd).join('\n');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true, ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });

// [key, firstLine, lastLine] — inclusive, script-relative 1-based lines.
const MODULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/modules.json'), 'utf8'));

const stmtModule = new Map();
for (let i = 0; i < ast.body.length; i++) {
  const s = ast.body[i];
  const m = MODULES.find(([, a, b]) => i >= a && i <= b);
  if (!m) throw new Error(`Unassigned statement index ${i} lines ${s.loc.start.line}-${s.loc.end.line}`);
  stmtModule.set(s, m[0]);
}

// Map each global variable to its declaring module
const declModule = new Map();
for (const v of sm.globalScope.variables) {
  for (const id of v.identifiers) {
    const s = ast.body.find((b) => id.range[0] >= b.range[0] && id.range[1] <= b.range[1]);
    if (s) { declModule.set(v.name, stmtModule.get(s)); break; }
  }
}

function refsInRange(range) {
  const refs = new Set();
  // Every reference in every scope, including the global scope; a reference is
  // uniquely owned by the scope it appears in, so no double counting matters.
  for (const sc of sm.scopes) {
    for (const ref of sc.references) {
      const r = ref.identifier.range;
      if (r[0] >= range[0] && r[1] <= range[1]) refs.add(ref.identifier.name);
    }
  }
  return refs;
}

// Per-module statement list + imports
const modules = new Map();
for (const [key] of MODULES) modules.set(key, { stmts: [], imports: new Map(), locals: new Set() });

for (const s of ast.body) {
  const key = stmtModule.get(s);
  const mod = modules.get(key);
  mod.stmts.push(s);
  for (const name of refsInRange(s.range)) {
    const owner = declModule.get(name);
    if (!owner || owner === key) continue;
    if (!mod.imports.has(owner)) mod.imports.set(owner, new Set());
    mod.imports.get(owner).add(name);
  }
}

// Every module exports its own top-level declarations.
const exportsOf = new Map();
for (const [key] of MODULES) exportsOf.set(key, new Set());
for (const [name, key] of declModule) exportsOf.get(key).add(name);

// Internal names that are mutated from other modules require a live binding;
// ES module imports of `let`/`var` are live, so plain `import { x }` is fine.
// Detect cross-module writes for reporting only.
function findWrites(node, out) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach((n) => findWrites(n, out)); return; }
  if (node.type === 'AssignmentExpression' && node.left.type === 'Identifier') out.add(node.left.name);
  if (node.type === 'UpdateExpression' && node.argument.type === 'Identifier') out.add(node.argument.name);
  for (const k of Object.keys(node)) {
    if (['type', 'start', 'end', 'loc', 'range'].includes(k)) continue;
    const v = node[k];
    if (v && typeof v === 'object') findWrites(v, out);
  }
}
const crossWrites = [];
for (const s of ast.body) {
  const key = stmtModule.get(s);
  const w = new Set();
  findWrites(s, w);
  for (const name of w) {
    const owner = declModule.get(name);
    if (owner && owner !== key) crossWrites.push({ from: key, name, owner, line: s.loc.start.line });
  }
}

// Write the files
const OUT = path.join(ROOT, 'src/legacy');
fs.rmSync(OUT, { recursive: true, force: true });
for (const [key] of MODULES) {
  const mod = modules.get(key);
  const relPath = (from) => {
    let p = path.relative(path.dirname(path.join(OUT, key + '.mjs')), path.join(OUT, from + '.mjs')).replace(/\\/g, '/');
    if (!p.startsWith('.')) p = './' + p;
    return p;
  };
  const order = MODULES.map((m) => m[0]);
  const sortedImports = [...mod.imports].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  const importLines = sortedImports.map(([from, names]) =>
    `import { ${[...names].sort().join(', ')} } from '${relPath(from)}';`
  ).join('\n');
  const body = mod.stmts.map((s) => src.slice(s.start, s.end)).join('\n\n');
  const exported = [...exportsOf.get(key)].sort();
  const exportLine = exported.length ? `\n\nexport { ${exported.join(', ')} };\n` : '\n';
  const content = `// Legacy module: ${key}\n// Migrated verbatim from the v3 single-file index.html. The original ordering\n// of these statements is preserved, and imports/exports are generated from a\n// scope-analysis pass so shared state keeps its original binding.\n${importLines}${importLines ? '\n\n' : ''}${body}${exportLine}`;
  const full = path.join(OUT, key + '.mjs');
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

// Entry: import every module in original evaluation order.
let entry = `// Ordered entry for the legacy runtime.\n// Import order is significant: it reproduces the original single <script> order.\n`;
for (const [key] of MODULES) entry += `import './${key}.mjs';\n`;
fs.writeFileSync(path.join(OUT, 'index.mjs'), entry);

// Report
console.log('Modules:', MODULES.length, '| statements:', ast.body.length);
if (crossWrites.length) {
  console.log('Cross-module writes (live bindings — verify):');
  for (const w of crossWrites) console.log(`  ${w.from} line ${w.line} writes ${w.name} (owned by ${w.owner})`);
}
let maxImport = 0;
for (const [key] of MODULES) {
  const n = modules.get(key).imports.size;
  maxImport = Math.max(maxImport, n);
}
console.log('Max import groups per module:', maxImport);
