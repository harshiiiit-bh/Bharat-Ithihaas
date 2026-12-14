import fs from 'node:fs';
import * as acorn from 'acorn';
import * as escope from 'eslint-scope';
const meta = JSON.parse(fs.readFileSync('/tmp/legacy_meta.json', 'utf8'));
const lines = fs.readFileSync('index.html', 'utf8').split('\n');
const src = lines.slice(meta.script_start + 1, meta.script_end - 1).join('\n');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true, ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
// top-level (module) declarations
const topDecl = new Map();
for (const v of sm.globalScope.variables) topDecl.set(v.name, v);

// find the two big IIFEs
const iifes = ast.body.filter(s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression' && s.expression.callee.type === 'FunctionExpression' && s.expression.callee.body.body.length > 20);
for (const iife of iifes) {
  const fn = iife.expression.callee;
  const scope = sm.acquire(fn);
  console.log('\n=== IIFE lines', iife.loc.start.line, '-', iife.loc.end.line, 'stmts', fn.body.body.length, 'scope vars', scope.variables.length);
  // inner declared vars -> stmt index
  const innerVars = new Map();
  for (const v of scope.variables) innerVars.set(v.name, v);
  const stmts = fn.body.body;
  const stmtOf = (id) => stmts.findIndex(s => id.range[0] >= s.range[0] && id.range[1] <= s.range[1]);
  const declStmt = new Map();
  for (const v of scope.variables) {
    for (const id of v.identifiers) { const i = stmtOf(id); if (i >= 0) { declStmt.set(v.name, i); break; } }
  }
  const writes = new Map(); // stmtIdx -> Set(names)
  const findWrites = (node, out) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(n => findWrites(n, out)); return; }
    if (node.type === 'AssignmentExpression' && node.left.type === 'Identifier') out.add(node.left.name);
    if (node.type === 'UpdateExpression' && node.argument.type === 'Identifier') out.add(node.argument.name);
    if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression' && node.left.object.type === 'Identifier') out.add(node.left.object.name); // property write
    for (const k of Object.keys(node)) { if (['type','start','end','loc','range'].includes(k)) continue; const v = node[k]; if (v && typeof v === 'object') findWrites(v, out); }
  };
  stmts.forEach((s, i) => { const w = new Set(); findWrites(s, w); writes.set(i, w); });
  // cross refs within IIFE scope
  const refsByStmt = stmts.map(() => new Set());
  const collect = (sc) => {
    for (const ref of sc.references) {
      const id = ref.identifier;
      if (!ref.resolved) continue;
      if (ref.resolved.scope !== scope) continue; // only IIFE-scope vars
      const si = stmtOf(id);
      if (si >= 0) refsByStmt[si].add(id.name);
    }
    for (const c of sc.childScopes) collect(c);
  };
  collect(scope);
  const cross = [];
  stmts.forEach((s, i) => {
    for (const name of refsByStmt[i]) {
      const di = declStmt.get(name);
      if (di !== undefined && di !== i) {
        const w = writes.get(i).has(name);
        if (w) cross.push([i, name, 'WRITE from stmt ' + di, name, declStmt, i]);
      }
    }
  });
  console.log('WRITES ACROSS STMTS:');
  for (const [i, name, , , ] of cross) console.log('  stmt', i, 'line', stmts[i].loc.start.line, 'writes', name, 'declared at stmt', declStmt.get(name), 'line', stmts[declStmt.get(name)].loc.start.line);
  // print inner statements with names
  console.log('INNER STATEMENTS:');
  stmts.forEach((s, i) => {
    let nm = '';
    if (s.type === 'VariableDeclaration') nm = s.declarations.map(d => d.id.name || '['+d.id.type+']').join(',');
    else if (s.id) nm = s.id.name;
    console.log('  '+String(i).padStart(2), s.loc.start.line+'-'+s.loc.end.line, s.type.slice(0,10).padEnd(10), nm.slice(0,40));
  });
}
