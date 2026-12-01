// Testa pelo navegador "simulado" que cada perfil só vê o que é seu.
const os = require('os');
const fs = require('fs');
const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lispector-test-'));
process.env.DATA_DIR = dir;

const test = require('node:test');
const assert = require('node:assert');
const criarDemo = require('../scripts/demo');
const { db } = require('../src/db');
const app = require('../src/server');

let server, base;
test.before(async () => { await criarDemo(); await new Promise(ok => { server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; ok(); }); }); });
test.after(() => { server.close(); fs.rmSync(dir, { recursive: true, force: true }); });

async function entrar(username) {
  const jar = {};
  const req = async (url, opts = {}) => {
    const headers = { ...(opts.headers || {}), cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') };
    const r = await fetch(base + url, { ...opts, headers, redirect: 'manual' });
    for (const c of r.headers.getSetCookie()) { const [kv] = c.split(';'); const i = kv.indexOf('='); jar[kv.slice(0, i)] = kv.slice(i + 1); }
    return r;
  };
  const html = await (await req('/login')).text();
  const csrf = html.match(/name="_csrf" value="([^"]+)"/)[1];
  const r = await req('/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: csrf, username, password: 'lispector123' }) });
  assert.equal(r.status, 302, 'login de ' + username);
  const pg = await (await req('/conta/senha')).text();
  const token = pg.match(/name="_csrf" value="([^"]+)"/)[1];
  const post = (url, data) => req(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: token, ...data }) });
  return { req, post };
}

const id = async (sql, ...a) => (await db.get(sql, ...a)).id;

test('responsável não vê relatório nem aula de outro filho', async () => {
  const relMiguel = await id("SELECT r.id FROM relatorios r WHERE aluno_nome = 'Miguel Muniz Moreira'");
  const julia = await entrar('pai.julia');
  assert.equal((await julia.req(`/relatorios/${relMiguel}`)).status, 404);
  assert.equal((await julia.req(`/relatorios/${relMiguel}?baixar=1`)).status, 404);
  const agenda = await (await julia.req('/responsavel/agenda?modo=mes')).text();
  assert.ok(!agenda.includes('Miguel'), 'agenda do pai da Júlia não mostra o Miguel');
  const aulaMiguel = await id("SELECT a.id FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id JOIN alunos al ON al.id = v.aluno_id WHERE al.nome = 'Miguel Muniz Moreira' AND a.status <> 'cancelada' LIMIT 1");
  const r = await julia.post(`/responsavel/aulas/${aulaMiguel}/cancelar`, {});
  assert.equal(r.status, 404);
  assert.notEqual((await db.get('SELECT status FROM aulas WHERE id = ?', aulaMiguel)).status, 'cancelada');
  const mae = await entrar('mae.miguel');
  assert.equal((await mae.req(`/relatorios/${relMiguel}`)).status, 200);
  assert.ok((await (await mae.req(`/relatorios/${relMiguel}`)).text()).includes('dados-relatorio'));
});

test('professor não vê aluno, relatório ou saldo de outro professor', async () => {
  const carla = await entrar('carla');
  const relAdriano = await id("SELECT id FROM relatorios WHERE professor_nome = 'Adriano de Souza'");
  assert.equal((await carla.req(`/relatorios/${relAdriano}`)).status, 404);
  assert.equal((await carla.req(`/professor/relatorios/${relAdriano}/editar`)).status, 404);
  const julia = await id("SELECT id FROM alunos WHERE nome = 'Júlia Alves'");
  assert.equal((await carla.req(`/professor/alunos/${julia}`)).status, 404);
  const saldo = await (await carla.req('/professor/saldo')).text();
  assert.ok(!saldo.includes('Miguel Muniz Moreira</td>'));
  // grade do aluno compartilhado: a aula com o Adriano aparece só como "Indisponível"
  const miguel = await id("SELECT id FROM alunos WHERE nome = 'Miguel Muniz Moreira'");
  const grade = await (await carla.req(`/professor/alunos/${miguel}`)).text();
  assert.ok(grade.includes('Indisponível'));
  assert.ok(!grade.includes('Adriano'));
  // não consegue lançar relatório em vínculo de outro professor
  const vAdriano = await id("SELECT v.id FROM vinculos v JOIN professores p ON p.user_id = v.professor_id WHERE p.nome_completo = 'Adriano de Souza' LIMIT 1");
  const antes = (await db.get('SELECT COUNT(*) n FROM relatorios')).n;
  await carla.post('/professor/relatorios/novo', { vinculo_id: vAdriano, data: '2026-12-01', hora_inicio: '10:00', hora_fim: '11:00', disciplina: 'X', assunto: 'a', desenvolvimento: 'b', desempenho: 'c' });
  assert.equal((await db.get('SELECT COUNT(*) n FROM relatorios')).n, antes);
});

test('nome do professor no relatório é sempre o do cadastro', async () => {
  const adriano = await entrar('adriano');
  const v = await id("SELECT v.id FROM vinculos v JOIN alunos a ON a.id = v.aluno_id JOIN professores p ON p.user_id = v.professor_id WHERE p.nome_completo = 'Adriano de Souza' AND a.nome = 'Júlia Alves'");
  const r = await adriano.post('/professor/relatorios/novo', { vinculo_id: v, professor_nome: 'Outro Nome', data: '2026-12-01', hora_inicio: '16:00', hora_fim: '17:30', disciplina: 'Matemática', assunto: 'frações', desenvolvimento: 'x', desempenho: 'y' });
  assert.equal(r.status, 302);
  const rel = (await db.get('SELECT * FROM relatorios ORDER BY id DESC LIMIT 1'));
  assert.equal(rel.professor_nome, 'Adriano de Souza');
  assert.equal(rel.ch_minutos, 90);
  assert.equal(rel.valor_responsavel, 90); // 60/h × 1,5h
  assert.equal(rel.valor_professor, 60);   // 40/h × 1,5h
});

test('somente o adm acessa a área do adm e exclui', async () => {
  for (const u of ['adriano', 'mae.miguel', 'miguel']) {
    const s = await entrar(u);
    assert.equal((await s.req('/adm')).status, 403, u);
    const julia = await id("SELECT id FROM alunos WHERE nome = 'Júlia Alves'");
    assert.equal((await s.post(`/adm/excluir/aluno/${julia}`, {})).status, 403, u);
  }
  assert.ok((await db.get("SELECT 1 FROM alunos WHERE nome = 'Júlia Alves'")));
});

test('aluno não vê relatórios (são só dos pais)', async () => {
  const miguel = await entrar('miguel');
  const rel = await id("SELECT id FROM relatorios WHERE aluno_nome = 'Miguel Muniz Moreira'");
  assert.equal((await miguel.req(`/relatorios/${rel}`)).status, 404);
  assert.equal((await miguel.req('/responsavel/relatorios')).status, 403);
});

test('formulário sem token CSRF é recusado', async () => {
  const r = await fetch(base + '/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'username=admin&password=lispector123', redirect: 'manual' });
  assert.equal(r.status, 403);
});
