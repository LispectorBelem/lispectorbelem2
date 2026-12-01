// Pré-compila as telas (views/*.ejs) em funções JavaScript comuns.
// Necessário porque a Cloudflare Workers não permite gerar código em tempo de execução
// (o que o EJS faria normalmente). Gera src/views.generated.js.
// Rode sempre que mudar uma tela: npm run build
const fs = require('fs');
const path = require('path');
const ejs = require('ejs');

const VIEWS = path.join(__dirname, '..', 'views');
const SAIDA = path.join(__dirname, '..', 'src', 'views.generated.js');

const RESERVADAS = new Set(`break case catch class const continue debugger default delete do else export extends false finally for function if import in
instanceof let new null return super switch this throw true try typeof var void while with yield await async of undefined NaN Infinity
String Number Math Object Array JSON Date Boolean RegExp Error Promise Map Set Symbol parseInt parseFloat isNaN encodeURIComponent URLSearchParams Infinity
decodeURIComponent console include locals escapeFn rethrow __output __append __line __lines __filename arguments globalThis window document`.split(/\s+/));

function arquivos(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? arquivos(path.join(dir, e.name), base + e.name + '/') : e.name.endsWith('.ejs') ? [base + e.name] : []);
}

function codigoJS(fonte) {
  return [...fonte.matchAll(/<%[-=_]?([\s\S]*?)[-_]?%>/g)].map(m => m[1]).join('\n')
    .replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, '""'); // remove textos entre aspas
}

function variaveis(fonte) {
  const js = codigoJS(fonte);
  const declaradas = new Set([...js.matchAll(/\b(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
  for (const m of js.matchAll(/\b(?:const|let|var)\s*\[([^\]]*)\]/g)) m[1].split(',').forEach(n => declaradas.add(n.trim()));
  const nomes = new Set();
  for (const m of js.matchAll(/(^|[^.\w$])([A-Za-z_$][\w$]*)(?!\s*:(?!:))/g)) {
    const n = m[2];
    if (!RESERVADAS.has(n) && !declaradas.has(n)) nomes.add(n);
  }
  return [...nomes];
}

const partes = [];
for (const nome of arquivos(VIEWS).sort()) {
  const fonte = fs.readFileSync(path.join(VIEWS, nome), 'utf8');
  const fn = ejs.compile(fonte, {
    client: true, _with: false, strict: false, compileDebug: false,
    localsName: 'locals', destructuredLocals: variaveis(fonte), filename: path.join(VIEWS, nome),
  });
  partes.push(`  ${JSON.stringify(nome.replace(/\.ejs$/, ''))}: ${fn.toString()},`);
}
fs.writeFileSync(SAIDA, `// Arquivo gerado por scripts/build-views.js. Não edite: altere views/*.ejs e rode npm run build.\n/* eslint-disable */\nmodule.exports = {\n${partes.join('\n')}\n};\n`);
console.log(`[build] ${partes.length} telas compiladas em src/views.generated.js`);
