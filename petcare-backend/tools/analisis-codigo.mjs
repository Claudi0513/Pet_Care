// Herramienta de ingeniería inversa del backend de PetCare.
// Recorre src/ con el analizador sintáctico acorn y recupera, sin ejecutar la aplicación:
//   1. el inventario de módulos (líneas, funciones, consultas SQL, complejidad);
//   2. el inventario de endpoints de la API con la complejidad ciclomática de cada manejador;
//   3. el grafo de dependencias entre módulos (y las dependencias de una ruta a otra ruta);
//   4. las sentencias SQL repetidas en más de un lugar.
//
// Uso (dentro de petcare-backend/):
//   npm run analisis                 → resumen en consola
//   npm run analisis -- --md salida  → además escribe salida.md (con diagrama Mermaid) y salida.dot
//
// La complejidad ciclomática sigue a McCabe (1976): 1 + número de puntos de decisión
// (if, ?:, &&, ||, ??, for, for…of, for…in, while, do…while, case y catch).

import { parse } from 'acorn';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete']);
const DECISIONS = new Set([
  'IfStatement', 'ConditionalExpression', 'ForStatement', 'ForInStatement', 'ForOfStatement',
  'WhileStatement', 'DoWhileStatement', 'CatchClause',
]);
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const SQL_RE = /^\s*(SELECT|INSERT|UPDATE|DELETE|WITH)\b/i;
// seed.js solo carga datos de prueba: se inventaría, pero queda fuera del alcance de las métricas.
const OUT_OF_SCOPE = new Set(['seed.js']);

// ---------- utilidades del árbol sintáctico ----------
function children(node) {
  const out = [];
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'start' || key === 'end') continue;
    const v = node[key];
    if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && out.push(c));
    else if (v && typeof v.type === 'string') out.push(v);
  }
  return out;
}

function isDecision(node) {
  if (DECISIONS.has(node.type)) return true;
  if (node.type === 'LogicalExpression') return true;
  if (node.type === 'SwitchCase') return node.test !== null;
  return false;
}

// Complejidad de un subárbol. Si includeNested es falso, no entra en funciones internas.
function complexity(fnNode, includeNested) {
  let cc = 1;
  const visit = (n, isRoot) => {
    if (!isRoot && FUNCTIONS.has(n.type) && !includeNested) return;
    if (isDecision(n)) cc++;
    children(n).forEach((c) => visit(c, false));
  };
  visit(fnNode, true);
  return cc;
}

function countSqlCalls(node) {
  let n = 0;
  const visit = (x) => {
    if (x.type === 'CallExpression') {
      const c = x.callee;
      const name = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' ? c.property.name : '';
      if (name === 'query') n++;
    }
    children(x).forEach(visit);
  };
  visit(node);
  return n;
}

const lines = (n) => n.loc.end.line - n.loc.start.line + 1;

function sqlText(node, source) {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral') return source.slice(node.start + 1, node.end - 1);
  return null;
}

const normalizeSql = (s) => s.replace(/\$\{[^}]*\}/g, '${…}').replace(/\s+/g, ' ').trim();

// ---------- análisis de un módulo ----------
async function listJs(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return listJs(p);
    return e.name.endsWith('.js') ? [p] : [];
  }));
  return files.flat().sort();
}

function codeLines(source) {
  return source.split('\n').filter((l) => {
    const t = l.trim();
    return t && !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*');
  }).length;
}

async function analyzeModule(file) {
  const source = await readFile(file, 'utf8');
  const ast = parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  const mod = { file: rel, loc: codeLines(source), functions: [], endpoints: [], imports: [], sql: [] };

  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration' && node.source.value.startsWith('.')) {
      const target = path.relative(SRC, path.resolve(path.dirname(file), node.source.value)).split(path.sep).join('/');
      mod.imports.push(target);
    }
  }

  const visit = (n, parent) => {
    // Endpoints: router.get('/ruta', ...middlewares, manejador)
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' &&
        n.callee.object.name === 'router' && HTTP_METHODS.has(n.callee.property.name) &&
        n.arguments[0]?.type === 'Literal') {
      const handler = n.arguments.at(-1);
      if (FUNCTIONS.has(handler.type)) {
        mod.endpoints.push({
          method: n.callee.property.name.toUpperCase(),
          route: n.arguments[0].value,
          line: n.loc.start.line,
          loc: lines(handler),
          cc: complexity(handler, true),
          sqlCalls: countSqlCalls(handler),
        });
        handler.__endpoint = `${n.callee.property.name.toUpperCase()} ${n.arguments[0].value}`;
      }
    }
    if (FUNCTIONS.has(n.type)) {
      let name = n.id?.name;
      if (!name && parent?.type === 'VariableDeclarator') name = parent.id.name;
      if (!name && n.__endpoint) name = `manejador ${n.__endpoint}`;
      if (!name && parent?.type === 'Property') name = parent.key.name;
      mod.functions.push({ name: name || '(anónima)', line: n.loc.start.line, cc: complexity(n, false), loc: lines(n) });
    }
    const text = sqlText(n, source);
    if (text && SQL_RE.test(text)) mod.sql.push({ line: n.loc.start.line, text: normalizeSql(text) });
    children(n).forEach((c) => visit(c, n));
  };
  visit(ast, null);
  mod.sqlCalls = countSqlCalls(ast);
  mod.ccTotal = mod.functions.reduce((a, f) => a + f.cc, 0);
  mod.ccMax = Math.max(0, ...mod.functions.map((f) => f.cc));
  return mod;
}

// ---------- informe ----------
const layerOf = (file) => (file.includes('/') ? file.split('/')[0] : 'base');

export async function analyze() {
  const files = await listJs(SRC);
  const modules = await Promise.all(files.map(analyzeModule));
  const prefixOf = (m) => (m.file.startsWith('routes/') ? `/api/${path.basename(m.file, '.js')}` : '');
  const endpoints = modules.flatMap((m) => m.endpoints.map((e) => ({
    ...e, file: m.file, path: `${prefixOf(m)}${e.route === '/' ? '' : e.route}` || '/',
  })));
  const edges = modules.flatMap((m) => m.imports.map((to) => ({ from: m.file, to })));
  const routeToRoute = edges.filter((e) => e.from.startsWith('routes/') && e.to.startsWith('routes/'));

  const inScope = modules.filter((m) => !OUT_OF_SCOPE.has(m.file));
  const bySql = new Map();
  for (const m of inScope) for (const s of m.sql) {
    if (!bySql.has(s.text)) bySql.set(s.text, []);
    bySql.get(s.text).push(`${m.file}:${s.line}`);
  }
  const duplicatedSql = [...bySql.entries()].filter(([, at]) => at.length > 1).map(([text, at]) => ({ text, at }));

  const routeModules = modules.filter((m) => m.file.startsWith('routes/'));
  const allFns = inScope.flatMap((m) => m.functions.map((f) => ({ ...f, file: m.file })));
  const summary = {
    modules: inScope.length,
    loc: inScope.reduce((a, m) => a + m.loc, 0),
    endpoints: endpoints.length,
    functions: allFns.length,
    ccMaxFunction: Math.max(...allFns.map((f) => f.cc)),
    ccMaxEndpoint: Math.max(...endpoints.map((e) => e.cc)),
    ccAvgEndpoint: +(endpoints.reduce((a, e) => a + e.cc, 0) / endpoints.length).toFixed(1),
    endpointsCcOver10: endpoints.filter((e) => e.cc > 10).length,
    functionsCcOver10: allFns.filter((f) => f.cc > 10).length,
    sqlCallsInRoutes: routeModules.reduce((a, m) => a + m.sqlCalls, 0),
    sqlStatementsInRoutes: routeModules.reduce((a, m) => a + m.sql.length, 0),
    locInRoutes: routeModules.reduce((a, m) => a + m.loc, 0),
    routeToRouteDeps: routeToRoute.length,
    duplicatedSql: duplicatedSql.length,
  };
  return { summary, modules, endpoints, edges, routeToRoute, duplicatedSql, functions: allFns };
}

function toDot(r) {
  const colors = { base: '#E8EEF7', routes: '#FCE8D5', services: '#DDF2E3', repositories: '#E9E1F5', validators: '#FFF5CC' };
  const out = ['digraph G {', '  rankdir=LR; node [shape=box, style="rounded,filled", fontname="Arial", fontsize=11];'];
  for (const m of r.modules) out.push(`  "${m.file}" [fillcolor="${colors[layerOf(m.file)] || '#EEEEEE'}"];`);
  for (const e of r.edges) {
    const bad = e.from.startsWith('routes/') && e.to.startsWith('routes/');
    out.push(`  "${e.from}" -> "${e.to}"${bad ? ' [color="#C0392B", penwidth=2.2]' : ' [color="#7F8C8D"]'};`);
  }
  out.push('}');
  return out.join('\n');
}

function toMarkdown(r, title) {
  const s = r.summary;
  const id = (f) => f.replace(/[^a-zA-Z0-9]/g, '_');
  const md = [`# ${title}`, '', `Generado con \`npm run analisis\` el ${new Date().toISOString().slice(0, 10)}.`, '',
    '## Resumen', '', 'Las métricas del resumen excluyen `seed.js`, que solo carga datos de prueba.', '', '| Métrica | Valor |', '|---|---|',
    `| Módulos en src/ | ${s.modules} |`, `| Líneas de código (sin vacías ni comentarios) | ${s.loc} |`,
    `| Endpoints | ${s.endpoints} |`, `| Funciones | ${s.functions} |`,
    `| Complejidad ciclomática máxima de una función | ${s.ccMaxFunction} |`,
    `| Complejidad máxima de un manejador de endpoint | ${s.ccMaxEndpoint} |`,
    `| Complejidad promedio por manejador | ${s.ccAvgEndpoint} |`,
    `| Manejadores con complejidad > 10 | ${s.endpointsCcOver10} |`,
    `| Funciones con complejidad > 10 | ${s.functionsCcOver10} |`,
    `| Líneas de código en routes/ | ${s.locInRoutes} |`,
    `| Llamadas a query() en routes/ | ${s.sqlCallsInRoutes} |`,
    `| Sentencias SQL escritas en routes/ | ${s.sqlStatementsInRoutes} |`,
    `| Dependencias de una ruta a otra ruta | ${s.routeToRouteDeps} |`,
    `| Sentencias SQL repetidas | ${s.duplicatedSql} |`, '',
    '## Módulos', '', '| Módulo | Capa | LOC | Funciones | CC total | CC máx. | query() | SQL |', '|---|---|--:|--:|--:|--:|--:|--:|',
    ...r.modules.map((m) => `| ${m.file}${OUT_OF_SCOPE.has(m.file) ? ' (fuera del alcance)' : ''} | ${layerOf(m.file)} | ${m.loc} | ${m.functions.length} | ${m.ccTotal} | ${m.ccMax} | ${m.sqlCalls} | ${m.sql.length} |`),
    '', '## Endpoints', '', '| Método | Ruta | Archivo | Líneas | CC | query() |', '|---|---|---|--:|--:|--:|',
    ...r.endpoints.map((e) => `| ${e.method} | ${e.path} | ${e.file}:${e.line} | ${e.loc} | ${e.cc} | ${e.sqlCalls} |`),
    '', '## Dependencias entre módulos', '', '```mermaid', 'flowchart LR',
    ...r.modules.map((m) => `  ${id(m.file)}["${m.file}"]`),
    ...r.edges.map((e) => `  ${id(e.from)} --> ${id(e.to)}`),
    ...r.routeToRoute.map((e) => `  linkStyle ${r.edges.indexOf(e)} stroke:#C0392B,stroke-width:3px`),
    '```', '',
    r.routeToRoute.length ? `Dependencias de una ruta a otra (en rojo): ${r.routeToRoute.map((e) => `${e.from} → ${e.to}`).join(', ')}.` : 'No hay dependencias de una ruta a otra ruta.',
    '', '## SQL repetido', '',
    ...(r.duplicatedSql.length ? r.duplicatedSql.map((d) => `- \`${d.text.slice(0, 90)}${d.text.length > 90 ? '…' : ''}\` → ${d.at.join(', ')}`) : ['Ninguna sentencia SQL aparece repetida.']),
    '', '## Funciones con mayor complejidad', '', '| Función | Archivo | CC | Líneas |', '|---|---|--:|--:|',
    ...[...r.functions].sort((a, b) => b.cc - a.cc).slice(0, 12).map((f) => `| ${f.name} | ${f.file}:${f.line} | ${f.cc} | ${f.loc} |`),
    ''];
  return md.join('\n');
}

// ---------- ejecución por consola ----------
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await analyze();
  const s = r.summary;
  console.log('\n=== PetCare · análisis del backend (ingeniería inversa) ===\n');
  console.table(r.modules.map((m) => ({
    modulo: OUT_OF_SCOPE.has(m.file) ? `${m.file} *` : m.file, LOC: m.loc, funciones: m.functions.length, 'CC total': m.ccTotal, 'CC max': m.ccMax, 'query()': m.sqlCalls,
  })));
  console.table(r.endpoints.map((e) => ({ metodo: e.method, ruta: e.path, lineas: e.loc, CC: e.cc, 'query()': e.sqlCalls })));
  console.log('Dependencias ruta → ruta:', r.routeToRoute.map((e) => `${e.from} → ${e.to}`).join(', ') || 'ninguna');
  console.log('Sentencias SQL repetidas:', r.duplicatedSql.length);
  const labels = {
    modules: 'Módulos en src/', loc: 'Líneas de código', endpoints: 'Endpoints', functions: 'Funciones',
    ccMaxFunction: 'CC máxima de una función', ccMaxEndpoint: 'CC máxima de un manejador',
    ccAvgEndpoint: 'CC promedio por manejador', endpointsCcOver10: 'Manejadores con CC > 10',
    functionsCcOver10: 'Funciones con CC > 10',
    sqlCallsInRoutes: 'Llamadas a query() en routes/', sqlStatementsInRoutes: 'Sentencias SQL en routes/',
    locInRoutes: 'Líneas de código en routes/', routeToRouteDeps: 'Dependencias ruta → ruta',
    duplicatedSql: 'Sentencias SQL repetidas',
  };
  console.log('\nResumen (* seed.js solo carga datos de prueba y queda fuera del alcance)');
  console.table(Object.fromEntries(Object.entries(s).map(([k, v]) => [labels[k], { valor: v }])));
  const i = process.argv.indexOf('--md');
  if (i > -1) {
    const out = path.resolve(process.argv[i + 1] || 'analisis');
    await writeFile(`${out}.md`, toMarkdown(r, process.argv[i + 2] || 'Análisis del backend de PetCare'));
    await writeFile(`${out}.dot`, toDot(r));
    await writeFile(`${out}.json`, JSON.stringify(r, null, 2));
    console.log(`Informe escrito en ${out}.md, ${out}.dot y ${out}.json`);
  }
}
