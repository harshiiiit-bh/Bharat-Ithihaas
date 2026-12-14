import fs from 'node:fs';
import * as acorn from 'acorn';
import * as escope from 'eslint-scope';

const meta = JSON.parse(fs.readFileSync('/tmp/legacy_meta.json', 'utf8'));
const lines = fs.readFileSync('index.html', 'utf8').split('\n');
const src = lines.slice(meta.script_start + 1, meta.script_end - 1).join('\n');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true, ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
const MODULES = JSON.parse(fs.readFileSync('/tmp/modules.json', 'utf8'));

// Map global variables to their declaring top-level statement and module
const declMod = new Map();
const stmtMod = new Map();
for (const s of ast.body) {
  const m = MODULES.find(([, a, b]) => s.loc.start.line >= a && s.loc.end.line <= b);
  stmtMod.set(s, m ? m[0] : null);
}
for (const v of sm.globalScope.variables) {
  for (const id of v.identifiers) {
    const s = ast.body.find((b) => id.range[0] >= b.range[0] && id.range[1] <= b.range[1]);
    if (s) { declMod.set(v.name, stmtMod.get(s)); break; }
  }
}

// Gather for each statement: refs (all identifier refs within range) and writes
function refsInRange(range) {
  const refs = new Set();
  for (const ref of sm.globalScope.references) {
    if (ref.identifier.range[0] >= range[0] && ref.identifier.range[1] <= range[1]) refs.add(ref.identifier.name);
  }
  const visit = (sc) => {
    if (sc.block && sc.block.range && sc.block.range[0] >= range[0] && sc.block.range[1] <= range[1]) {
      for (const ref of sc.references) if (!ref.resolved) refs.add(ref.identifier.name);
      for (const ref of sc.through) if (!ref.resolved) refs.add(ref.identifier.name);
    }
    for (const c of sc.childScopes) visit(c);
  };
  for (const sc of sm.scopes) if (sc.type !== 'global') visit(sc);
  return refs;
}

// Cross-module references + writes
const cross = new Map();
for (const s of ast.body) {
  const m = stmtMod.get(s);
  if (!m) { console.log('UNASSIGNED', s.loc.start.line, s.loc.end.line); continue; }
  for (const name of refsInRange(s.range)) {
    const owner = declMod.get(name);
    if (!owner || owner === m) continue;
    if (!cross.has(m)) cross.set(m, new Map());
    const mm = cross.get(m);
    if (!mm.has(name)) mm.set(name, { from: owner, write: false });
  }
}

// Detect writes to globals across module boundaries: assignments (left identifier) and ++/--
function findWrites(node, out) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach(n => findWrites(n, out)); return; }
  if (node.type === 'AssignmentExpression' && node.left.type === 'Identifier') out.add(node.left.name);
  if (node.type === 'UpdateExpression' && node.argument.type === 'Identifier') out.add(node.argument.name);
  for (const k of Object.keys(node)) {
    if (['type','start','end','loc','range'].includes(k)) continue;
    const v = node[k];
    if (v && typeof v === 'object') findWrites(v, out);
  }
}

// For each module, and each referenced global, check if any write occurs in that module
const writesPerModule = new Map();
for (const s of ast.body) {
  const m = stmtMod.get(s);
  const w = new Set();
  findWrites(s, w);
  if (!writesPerModule.has(m)) writesPerModule.set(m, new Set());
  for (const n of w) writesPerModule.get(m).add(n);
}

const order = MODULES.map(m => m[0]);
console.log('\n=== CROSS-MODULE WRITES (must be handled) ===');
let bad = 0;
for (const [m, mm] of cross) {
  for (const [name, info] of mm) {
    const writtenIn = writesPerModule.get(m) && writesPerModule.get(m).has(name);
    if (writtenIn) {
      bad++;
      console.log(`  ${m} writes ${name} (declared in ${info.from})${order.indexOf(info.from) > order.indexOf(m) ? ' [FORWARD]' : ''}`);
    }
  }
}
console.log('bad count', bad);

// Also top-level assignment in SAME module check for imports: all cross references must be importable
// But if a name is a `let` written inside its OWN module and imported elsewhere only for reading -> ok (live binding).
// Check duplicates of declaration names across modules
console.log('\n=== FORWARD READS (declared later) ===');
for (const [m, mm] of cross) {
  for (const [name, info] of mm) {
    if (order.indexOf(info.from) > order.indexOf(m)) console.log(`  ${m} reads ${name} from later ${info.from}`);
  }
}
