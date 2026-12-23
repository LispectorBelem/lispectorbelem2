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
// Todos os professores da demonstração com disponibilidade ampla (sem ela, não dá para agendar)
async function dispoAmpla() {
  const profs = await db.all("SELECT id FROM users WHERE role = 'professor'");
  for (const p of profs) for (let d = 0; d < 7; d++) await db.run("INSERT INTO disponibilidades (professor_id, dia_semana, hora_inicio, hora_fim, tipo) VALUES (?, ?, '06:00', '23:00', 'disponivel')", p.id, d);
}
test.before(async () => { await criarDemo(); await dispoAmpla(); await new Promise(ok => { server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; ok(); }); }); });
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

test('pais e alunos não entram no site (só a gestão e os professores)', async () => {
  for (const u of ['pai.julia', 'mae.miguel', 'miguel']) {
    const jar = {};
    const req = async (url, opts = {}) => {
      const r = await fetch(base + url, { ...opts, headers: { ...(opts.headers || {}), cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') }, redirect: 'manual' });
      for (const c of r.headers.getSetCookie()) { const [kv] = c.split(';'); const i = kv.indexOf('='); jar[kv.slice(0, i)] = kv.slice(i + 1); }
      return r;
    };
    const csrf = (await (await req('/login')).text()).match(/name="_csrf" value="([^"]+)"/)[1];
    const r = await req('/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: csrf, username: u, password: 'lispector123' }) });
    assert.equal(r.status, 403, u);
    assert.ok((await r.text()).includes('só para a gestão e os professores'));
    assert.equal((await req('/responsavel/agenda')).status, 404);
  }
  // o cadastro dos pais continua (sem login) e o adm cadastra novos sem usuário e senha
  const adm = await entrar('admin');
  const r = await adm.post('/adm/responsaveis/novo', { nome: 'Maria Teste', telefone: '(91) 99999-0000' });
  assert.equal(r.status, 302);
  const u = await db.get("SELECT * FROM users WHERE nome = 'Maria Teste'");
  assert.equal(u.role, 'responsavel');
  assert.equal(u.password_hash, '!');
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

async function novaAula(vinculoId, data, hi, hf, status = 'confirmada') {
  return (await db.run('INSERT INTO aulas (vinculo_id, data, hora_inicio, hora_fim, status) VALUES (?, ?, ?, ?, ?)', vinculoId, data, hi, hf, status)).lastInsertRowid;
}
const vJulia = () => id("SELECT v.id FROM vinculos v JOIN alunos a ON a.id = v.aluno_id JOIN professores p ON p.user_id = v.professor_id WHERE p.nome_completo = 'Adriano de Souza' AND a.nome = 'Júlia Alves'");

test('relatório: nome fixo, revisão antes de enviar, um por aula, sem alterar depois', async () => {
  const adriano = await entrar('adriano');
  const v = await vJulia();
  const aula = await novaAula(v, '2026-11-30', '16:00', '17:30');
  const r = await adriano.post('/professor/relatorios/novo', { aula_id: aula, professor_nome: 'Outro Nome', hora_inicio: '16:00', hora_fim: '17:30', valor_responsavel: '1', assunto: 'frações', desenvolvimento: 'x', desempenho: 'y' });
  assert.equal(r.status, 302);
  assert.match(r.headers.get('location'), /\/revisar$/);
  const rel = (await db.get('SELECT * FROM relatorios WHERE aula_id = ?', aula));
  assert.equal(rel.situacao, 'rascunho');
  assert.equal(rel.professor_nome, 'Adriano de Souza');
  assert.equal(rel.ch_minutos, 90);
  assert.equal(rel.valor_responsavel, 90); // 60/h × 1,5h (vem do vínculo, não do formulário)
  assert.equal(rel.valor_professor, 60);   // 40/h × 1,5h
  // revisa e envia
  assert.ok((await (await adriano.req(`/professor/relatorios/${rel.id}/revisar`)).text()).includes('revisar o relatório antes de enviar'));
  assert.equal((await adriano.post(`/professor/relatorios/${rel.id}/enviar`, {})).status, 302);
  assert.equal((await db.get('SELECT situacao FROM relatorios WHERE id = ?', rel.id)).situacao, 'enviado');
  assert.equal((await db.get('SELECT status FROM aulas WHERE id = ?', aula)).status, 'realizada');
  // depois de enviado, o professor não altera e não repete o relatório da mesma aula
  await adriano.post(`/professor/relatorios/${rel.id}`, { hora_inicio: '16:00', hora_fim: '18:00', assunto: 'z', desenvolvimento: 'z', desempenho: 'z' });
  assert.equal((await db.get('SELECT ch_minutos FROM relatorios WHERE id = ?', rel.id)).ch_minutos, 90);
  await adriano.post('/professor/relatorios/novo', { aula_id: aula, hora_inicio: '16:00', hora_fim: '17:30', assunto: 'a', desenvolvimento: 'b', desempenho: 'c' });
  assert.equal((await db.get('SELECT COUNT(*) n FROM relatorios WHERE aula_id = ?', aula)).n, 1);
});

test('professor não escreve relatório de aula que ainda não terminou nem de aula de outro', async () => {
  const adriano = await entrar('adriano');
  const futura = await novaAula(await vJulia(), '2099-01-01', '16:00', '17:00');
  const antes = (await db.get('SELECT COUNT(*) n FROM relatorios')).n;
  const r = await adriano.post('/professor/relatorios/novo', { aula_id: futura, hora_inicio: '16:00', hora_fim: '17:00', assunto: 'a', desenvolvimento: 'b', desempenho: 'c' });
  assert.equal(r.status, 200);
  const carla = await entrar('carla');
  const passada = await novaAula(await vJulia(), '2026-11-02', '16:00', '17:00');
  await carla.post('/professor/relatorios/novo', { aula_id: passada, hora_inicio: '16:00', hora_fim: '17:00', assunto: 'a', desenvolvimento: 'b', desempenho: 'c' });
  assert.equal((await db.get('SELECT COUNT(*) n FROM relatorios')).n, antes);
});

test('adm corrige a CH e o professor recebe aviso que só fecha com "Ciente"', async () => {
  const rel = await db.get("SELECT r.* FROM relatorios r WHERE professor_nome = 'Adriano de Souza' AND situacao = 'enviado' AND tipo = 'aula' LIMIT 1");
  const adm = await entrar('admin');
  // sem dizer o que estava errado, não deixa mudar a CH
  await adm.post(`/adm/relatorios/${rel.id}`, { vinculo_id: rel.vinculo_id, disciplina: rel.disciplina, data: rel.data, hora_inicio: rel.hora_inicio, hora_fim: '23:59', assunto: rel.assunto, desenvolvimento: rel.desenvolvimento, desempenho: rel.desempenho });
  assert.equal((await db.get('SELECT hora_fim FROM relatorios WHERE id = ?', rel.id)).hora_fim, rel.hora_fim);
  const [h, m] = rel.hora_inicio.split(':').map(Number);
  const fim = `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  await adm.post(`/adm/relatorios/${rel.id}`, { vinculo_id: rel.vinculo_id, disciplina: rel.disciplina, data: rel.data, hora_inicio: rel.hora_inicio, hora_fim: fim, assunto: rel.assunto, desenvolvimento: rel.desenvolvimento, desempenho: rel.desempenho, motivo: 'A aula durou só 1 hora.' });
  assert.equal((await db.get('SELECT ch_minutos FROM relatorios WHERE id = ?', rel.id)).ch_minutos, 60);
  const prof = await entrar('adriano');
  const pg = await (await prof.req('/professor/agenda')).text();
  assert.ok(pg.includes('A aula durou só 1 hora.') && pg.includes('Ciente'));
  const av = await db.get('SELECT id FROM avisos ORDER BY id DESC LIMIT 1');
  const carla = await entrar('carla');
  await carla.post(`/avisos/${av.id}/ciente`, {}); // não é dela: não fecha
  assert.equal((await db.get('SELECT ciente_em FROM avisos WHERE id = ?', av.id)).ciente_em, null);
  await prof.post(`/avisos/${av.id}/ciente`, {});
  assert.ok(!(await (await prof.req('/professor/agenda')).text()).includes('A aula durou só 1 hora.'));
});

test('cancelamento fora do prazo: sem atestado é cobrado; com atestado não é cobrado', async () => {
  const v = await vJulia();
  const amanha = new Date(Date.now() - 3 * 3600e3 + 86400e3).toISOString().slice(0, 10);
  // aula de manhã amanhã: o prazo (dia anterior) ainda vale -> cancelamento sem custo
  // aula de manhã hoje bem tarde não dá para testar no relógio real, então usamos aulas de amanhã às 07h com prazo vencido simulado:
  // registro pelo adm de cancelamento fora do prazo
  const adm = await entrar('admin');
  const a2 = await novaAula(v, '2026-11-20', '16:00', '17:00');
  const a3 = await novaAula(v, '2026-11-21', '16:00', '17:00');
  await adm.post(`/adm/aulas/${a2}/status`, { status: 'cancelada_fora' });
  await adm.post(`/adm/aulas/${a3}/status`, { status: 'cancelada_fora' });
  assert.equal((await db.get('SELECT cobranca FROM aulas WHERE id = ?', a2)).cobranca, 'pendente');
  await adm.post(`/adm/cancelamentos/${a2}/cobrar`, {});
  const falta = await db.get("SELECT * FROM relatorios WHERE aula_id = ? AND tipo = 'falta'", a2);
  assert.equal(falta.valor_responsavel, 60);
  assert.equal(falta.valor_professor, 40);
  await adm.post(`/adm/cancelamentos/${a3}/abonar`, { data: '2026-12-20', hora_inicio: '16:00', hora_fim: '17:00' });
  assert.equal((await db.get('SELECT cobranca FROM aulas WHERE id = ?', a3)).cobranca, 'abonada');
  assert.equal((await db.get('SELECT COUNT(*) n FROM relatorios WHERE aula_id = ?', a3)).n, 0);
  assert.equal((await db.get('SELECT COUNT(*) n FROM aulas WHERE remarcada_de = ?', a3)).n, 1);
  const resp = await id("SELECT responsavel_id AS id FROM alunos WHERE nome = 'Júlia Alves'");
  const extrato = await (await adm.req(`/adm/extrato/${resp}?mes=2026-11`)).text();
  assert.ok(extrato.includes('cobrada como aula dada'));
  assert.ok(extrato.includes('Cancelada com atestado'));
});

test('contracheque e financeiro', async () => {
  const adriano = await entrar('adriano');
  const cc = await (await adriano.req('/professor/contracheque?mes=2026-11')).text();
  assert.ok(cc.includes('Demonstrativo de pagamento') && cc.includes('Adriano de Souza') && cc.includes('41.047.258/0001-20'));
  const carla = await entrar('carla');
  assert.ok(!(await (await carla.req('/professor/contracheque?mes=2026-11')).text()).includes('Júlia Alves'));
  const adm = await entrar('admin');
  const rel = await db.get("SELECT id FROM relatorios WHERE pago_responsavel = 0 AND situacao = 'enviado' LIMIT 1");
  await adm.post(`/adm/relatorios/${rel.id}/pago`, { quem: 'responsavel', valor: '1', forma: 'boleto' });
  const x = await db.get('SELECT * FROM relatorios WHERE id = ?', rel.id);
  assert.equal(x.forma_pagamento, 'boleto');
  assert.ok(x.pago_responsavel_em);
  const fin = await (await adm.req('/adm/financeiro')).text();
  assert.ok(fin.includes('Entradas do mês, por forma') && fin.includes('<svg'));
});

test('prazo semanal: atrasado libera segunda 10h, coordenação marca realizada e o valor do professor fica retido', async () => {
  const S = require('../src/services'); const U = require('../src/util');
  const adriano = await entrar('adriano');
  const aula = await novaAula(await vJulia(), '2026-11-10', '16:00', '17:00'); // prazo era sábado 14/11 às 14h
  const ob = await S.obterAula(aula);
  assert.equal((await S.prazoDaAula(ob, U.instanteBelem('2026-11-14', 13, 0))).podeEntregar, true);
  assert.equal((await S.prazoDaAula(ob, U.instanteBelem('2026-11-15', 12, 0))).podeEntregar, false, 'domingo: bloqueado');
  assert.equal((await S.prazoDaAula(ob, U.instanteBelem('2026-11-16', 10, 1))).podeEntregar, true, 'segunda 10h: liberado');
  // a coordenação vê o atraso e marca a aula como realizada (vai para o extrato dos pais)
  const adm = await entrar('admin');
  assert.ok((await (await adm.req('/adm/atrasos')).text()).includes('10/11/2026'));
  const avisosAntes = (await db.get('SELECT COUNT(*) n FROM avisos WHERE user_id = ?', ob.professor_id)).n;
  await adm.post(`/adm/atrasos/${aula}/realizada`, {});
  const cob = await db.get("SELECT * FROM relatorios WHERE tipo = 'atraso' AND cobra_aula_id = ?", aula);
  assert.ok(cob && cob.valor_responsavel > 0 && cob.valor_professor === 0);
  assert.equal((await db.get('SELECT COUNT(*) n FROM avisos WHERE user_id = ?', ob.professor_id)).n, avisosAntes, 'sem aviso ao professor');
  // o professor entrega depois: fica atrasado, retido e liberado no dia 10
  const dados = { aula_id: aula, hora_inicio: '16:00', hora_fim: '17:00', assunto: 'a', desenvolvimento: 'b', desempenho: 'c' };
  const r = await adriano.post('/professor/relatorios/novo', dados);
  assert.match(r.headers.get('location') || '', /\/revisar$/);
  const rel = await db.get('SELECT id FROM relatorios WHERE aula_id = ?', aula);
  await adriano.post(`/professor/relatorios/${rel.id}/enviar`, {});
  const x = await db.get('SELECT * FROM relatorios WHERE id = ?', rel.id);
  assert.equal(x.situacao, 'enviado');
  assert.equal(x.atrasado, 1);
  assert.equal(x.retido, 1);
  assert.match(x.liberado_em, /^\d{4}-\d{2}-10$/);
  assert.equal((await db.get("SELECT COUNT(*) n FROM relatorios WHERE tipo = 'atraso' AND cobra_aula_id = ?", aula)).n, 0, 'cobrança passou para o relatório');
  const pg = await (await adriano.req('/professor/relatorios')).text();
  assert.match(pg, /Entregas fora do prazo: [1-9]/);
  assert.ok(pg.includes('Saldo liberado em ' + U.fmtData(x.liberado_em)));
  // contracheque: o mês da aula desconta o retido; o mês da liberação soma
  const cc = await S.contracheque(ob.professor_id, '2026-11');
  assert.ok(cc.retido >= x.valor_professor);
  const cc2 = await S.contracheque(ob.professor_id, x.liberado_em.slice(0, 7));
  assert.ok(cc2.liberado >= x.valor_professor);
});

test('aula fixa: renova toda semana, confirma, suspende e reativa', async () => {
  const adm = await entrar('admin');
  const v = await vJulia();
  const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const r = await adm.post('/adm/aulas', { vinculo_id: v, data: hoje, hora_inicio: '07:00', hora_fim: '08:00', status: 'nao_confirmada', fixa: '1' });
  assert.equal(r.status, 302);
  const f = await db.get('SELECT * FROM fixas ORDER BY id DESC LIMIT 1');
  const n = async (extra = '') => (await db.get(`SELECT COUNT(*) n FROM aulas WHERE fixa_id = ? ${extra}`, f.id)).n;
  assert.ok(await n() >= 8 && await n() <= 9, 'próximas 8 semanas');
  const { gerarAulasFixas } = require('../src/services');
  await gerarAulasFixas(true);
  assert.ok(await n() <= 9, 'não duplica');
  await adm.post(`/adm/fixas/${f.id}/confirmar`, {});
  assert.equal(await n("AND status = 'nao_confirmada'"), 0);
  // excluir uma aula fixa só cancela aquele dia e ela não volta
  const uma = await db.get("SELECT id FROM aulas WHERE fixa_id = ? ORDER BY data DESC LIMIT 1", f.id);
  await adm.post(`/adm/excluir/aula/${uma.id}`, {});
  await gerarAulasFixas(true);
  assert.equal((await db.get('SELECT status FROM aulas WHERE id = ?', uma.id)).status, 'cancelada');
  const total = await n();
  await adm.post(`/adm/alunos/${(await db.get("SELECT id FROM alunos WHERE nome = 'Júlia Alves'")).id}/fixas/suspender`, {});
  assert.equal(await n("AND status IN ('confirmada','nao_confirmada') AND data >= '" + hoje + "'"), 0);
  await gerarAulasFixas(true);
  assert.equal(await n(), total, 'suspensa não gera mais aulas');
  await adm.post(`/adm/fixas/${f.id}/reativar`, {});
  assert.ok(await n("AND status = 'confirmada'") >= 7);
  await adm.post(`/adm/fixas/${f.id}/encerrar`, {});
  assert.equal((await db.get('SELECT COUNT(*) n FROM fixas WHERE id = ?', f.id)).n, 0);
});

test('horário com aula marcada sai das disponibilidades', async () => {
  const prof = await db.get("SELECT user_id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  await db.run('DELETE FROM disponibilidades WHERE professor_id = ?', prof.user_id);
  await db.run('INSERT INTO disponibilidades (professor_id, dia_semana, hora_inicio, hora_fim) VALUES (?, 1, ?, ?)', prof.user_id, '09:00', '19:00');
  await novaAula(await vJulia(), '2027-03-01', '16:00', '17:00'); // segunda-feira
  const { livresDaSemana } = require('../src/services');
  const dias = await livresDaSemana('2027-03-01', prof.user_id);
  assert.deepEqual(dias[0].livres.map(x => x.inicio + '-' + x.fim), ['09:00-16:00', '17:00-19:00']);
});

test('agenda do professor no Google/celular (.ics) com link secreto', async () => {
  const adriano = await entrar('adriano');
  const pg = await (await adriano.req('/professor/calendario')).text();
  const link = pg.match(/id="link-cal" value="([^"]+)"/)[1];
  const caminho = new URL(link).pathname;
  const ics = await (await fetch(base + caminho)).text();
  assert.ok(ics.startsWith('BEGIN:VCALENDAR') && ics.includes('BEGIN:VEVENT') && ics.includes('Júlia Alves'));
  assert.ok(!ics.includes('Outro professor'));
  assert.equal((await fetch(base + '/calendario/' + 'a'.repeat(40) + '.ics')).status, 404);
  await adriano.post('/professor/calendario/novo', {});
  assert.equal((await fetch(base + caminho)).status, 404, 'link antigo para de funcionar');
});

test('login bloqueia depois de muitas senhas erradas', async () => {
  const tentar = async () => {
    const html = await (await fetch(base + '/login')).text();
    const ck = '';
    return html;
  };
  await tentar();
  const jar = {};
  const req = async (url, opts = {}) => {
    const r = await fetch(base + url, { ...opts, headers: { ...(opts.headers || {}), cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') }, redirect: 'manual' });
    for (const c of r.headers.getSetCookie()) { const [kv] = c.split(';'); const i = kv.indexOf('='); jar[kv.slice(0, i)] = kv.slice(i + 1); }
    return r;
  };
  const csrf = (await (await req('/login')).text()).match(/name="_csrf" value="([^"]+)"/)[1];
  const login = senha => req('/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: csrf, username: 'carla', password: senha }) });
  for (let i = 0; i < 5; i++) assert.equal((await login('errada' + i)).status, 401);
  assert.equal((await login('lispector123')).status, 429); // até a senha certa é recusada durante o bloqueio
  await db.run("DELETE FROM login_tentativas");
});

test('somente o adm acessa a área do adm e exclui', async () => {
  for (const u of ['adriano', 'carla']) {
    const s = await entrar(u);
    assert.equal((await s.req('/adm')).status, 403, u);
    const julia = await id("SELECT id FROM alunos WHERE nome = 'Júlia Alves'");
    assert.equal((await s.post(`/adm/excluir/aluno/${julia}`, {})).status, 403, u);
  }
  assert.ok((await db.get("SELECT 1 FROM alunos WHERE nome = 'Júlia Alves'")));
});

test('formulário sem token CSRF é recusado', async () => {
  const r = await fetch(base + '/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'username=admin&password=lispector123', redirect: 'manual' });
  assert.equal(r.status, 403);
});

test('relatório semanal único: uma entrega para as aulas da semana, com reposição aprovada pela coordenação', async () => {
  const U = require('../src/util');
  const adm = await entrar('admin');
  const aluno = await id("SELECT id FROM alunos WHERE nome = 'Júlia Alves'");
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  await adm.post('/adm/vinculos', { aluno_id: aluno, professor_id: prof, disciplina: 'Física', valor_hora_responsavel: '60', valor_hora_professor: '40', relatorio_semanal: '1' });
  const v = await id("SELECT id FROM vinculos WHERE disciplina = 'Física' AND relatorio_semanal = 1");
  // 3 aulas de 1h há duas semanas (seg, qua, sex): o relatório atrasado já está liberado
  const seg = U.addDays(U.semanaDe(U.hoje()).inicio, -14);
  const a1 = await novaAula(v, seg, '14:00', '15:00');
  const a2 = await novaAula(v, U.addDays(seg, 2), '14:00', '15:00');
  const a3 = await novaAula(v, U.addDays(seg, 4), '14:00', '15:00');
  const adriano = await entrar('adriano');
  const lista = await (await adriano.req('/professor/relatorios')).text();
  assert.ok(lista.includes('Escrever relatório da semana'));
  // aula de semanal não aceita relatório individual: vai para o formulário da semana
  const ind = await adriano.req('/professor/relatorios/novo?aula=' + a1);
  assert.match(ind.headers.get('location') || '', /\/professor\/relatorios\/semana\?aula=/);
  assert.ok((await (await adriano.req('/professor/relatorios/semana?aula=' + a1)).text()).includes('CH da semana pela agenda: 3h'));
  // adicional de tempo: a aula de segunda durou 30 minutos a mais (datas vêm da agenda; só o horário muda)
  const html = await (await adriano.req('/conta/senha')).text();
  const token = html.match(/name="_csrf" value="([^"]+)"/)[1];
  const corpo = new URLSearchParams([['_csrf', token], ['aula_id', String(a1)], ['reposicao_on', '1'], ['reposicao', 'Segunda durou 30 minutos a mais.'],
    ['r_ini', '14:00'], ['r_fim', '15:30'], ['r_ini', '14:00'], ['r_fim', '15:00'], ['r_ini', '14:00'], ['r_fim', '15:00'],
    ['assunto', 'cinemática'], ['desenvolvimento', 'exercícios'], ['desempenho', 'bom'], ['aulas_label', 'Aulas 01 a 03 do mês 11']]);
  const r2 = await adriano.req('/professor/relatorios/semana', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: corpo });
  assert.match(r2.headers.get('location') || '', /\/revisar$/);
  const rel = await db.get('SELECT * FROM relatorios WHERE semanal = 1 AND vinculo_id = ?', v);
  assert.equal(rel.ch_minutos, 210);
  assert.equal(rel.valor_responsavel, 210);
  assert.ok(/^Aulas \d{2}, \d{2} e \d{2} do mês \d{2}$/.test(rel.aulas_label), 'contagem calculada pelo site: ' + rel.aulas_label);
  assert.equal((await db.get('SELECT COUNT(*) n FROM aulas WHERE rel_semanal_id = ?', rel.id)).n, 3);
  // a semana não aparece mais como pendente e o PDF/visualização mostra a reposição
  assert.ok(!(await (await adriano.req('/professor/relatorios')).text()).includes('Escrever relatório da semana'));
  assert.ok((await (await adriano.req(`/professor/relatorios/${rel.id}/revisar`)).text()).includes('Segunda durou 30 minutos'));
  await adriano.post(`/professor/relatorios/${rel.id}/enviar`, {});
  assert.equal((await db.get('SELECT situacao FROM relatorios WHERE id = ?', rel.id)).situacao, 'aguardando');
  // coordenação devolve sem resposta: não deixa
  await adm.post(`/adm/reposicoes/${rel.id}`, { decisao: 'devolver' });
  assert.equal((await db.get('SELECT situacao FROM relatorios WHERE id = ?', rel.id)).situacao, 'aguardando');
  assert.ok((await (await adm.req('/adm/reposicoes')).text()).includes('Segunda durou 30 minutos'));
  await adm.post(`/adm/reposicoes/${rel.id}`, { decisao: 'aprovar' });
  const fim = await db.get('SELECT situacao, reposicao_situacao FROM relatorios WHERE id = ?', rel.id);
  assert.equal(fim.situacao, 'enviado');
  assert.equal(fim.reposicao_situacao, 'aprovada');
  assert.equal((await db.get("SELECT COUNT(*) n FROM aulas WHERE rel_semanal_id = ? AND status = 'realizada'", rel.id)).n, 3);
  const ver = await (await adm.req(`/relatorios/${rel.id}`)).text();
  assert.ok(ver.includes('RELATÓRIO SEMANAL') && ver.includes('aprovado pela coordenação'));
  // no extrato dos pais, o valor da semana aparece uma vez só
  const ex = await S_extrato(seg);
  assert.equal(ex.linhas.filter(l => l.disciplina === 'Física' && l.valor > 0).length, 1);
});
async function S_extrato(data) {
  const S = require('../src/services');
  const resp = await id("SELECT responsavel_id AS id FROM alunos WHERE nome = 'Júlia Alves'");
  return S.extratoResponsavel(resp, data.slice(0, 7));
}

test('agenda do dia: horários x professores, VAGO e X; e botão de WhatsApp ao mudar aula', async () => {
  const adm = await entrar('admin');
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  await db.run("UPDATE users SET telefone = '(91) 98888-7777' WHERE id = ?", prof);
  const dia = '2027-04-05'; // segunda
  await db.run('INSERT INTO disponibilidades (professor_id, dia_semana, hora_inicio, hora_fim) VALUES (?, 1, ?, ?)', prof, '08:00', '18:00');
  const pg = await (await adm.req('/adm/agenda?modo=dia&ref=' + dia)).text();
  assert.ok(pg.includes('Agenda do dia'));
  const r = await adm.post('/adm/aulas', { vinculo_id: await vJulia(), data: dia, hora_inicio: '14:00', hora_fim: '15:00', status: 'confirmada' });
  assert.equal(r.status, 302);
  const pg2 = await (await adm.req('/adm/agenda?modo=dia&ref=' + dia)).text();
  assert.ok(pg2.includes('wa.me/5591988887777'), 'botão do WhatsApp com a mensagem pronta');
  assert.ok(pg2.includes('NOVA AULA'));
  assert.ok(pg2.includes('Júlia Alves') && pg2.includes('14h às 15h'));
  // a mensagem aparece uma vez só
  assert.ok(!(await (await adm.req('/adm/agenda?modo=dia&ref=' + dia)).text()).includes('wa.me/5591988887777'));
});

test('aviso automático: aula remarcada pela coordenação vira aviso no site e notificação no celular do professor', async () => {
  const http = require('http'); const nc = require('crypto');
  const recebidos = [];
  const falso = http.createServer((req, res) => { const p = []; req.on('data', d => p.push(d)); req.on('end', () => { recebidos.push({ h: req.headers, corpo: Buffer.concat(p) }); res.writeHead(201); res.end(); }); });
  await new Promise(ok => falso.listen(0, ok));
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  const ua = nc.createECDH('prime256v1'); ua.generateKeys();
  await db.run('INSERT INTO push_inscricoes (user_id, endpoint, p256dh, auth) VALUES (?, ?, ?, ?)', prof, `http://127.0.0.1:${falso.address().port}/push/x`, ua.getPublicKey().toString('base64url'), nc.randomBytes(16).toString('base64url'));
  const aula = await novaAula(await vJulia(), '2027-05-03', '10:00', '11:00');
  await dispoAmpla();
  const adm = await entrar('admin');
  await adm.post(`/adm/aulas/${aula}`, { data: '2027-05-04', hora_inicio: '15:00', hora_fim: '16:00' });
  falso.close();
  assert.equal(recebidos.length, 1, 'uma notificação enviada');
  assert.equal(recebidos[0].h['content-encoding'], 'aes128gcm');
  assert.match(recebidos[0].h.authorization, /^vapid t=.+, k=.+/);
  const av = await db.get('SELECT * FROM avisos WHERE user_id = ? ORDER BY id DESC LIMIT 1', prof);
  assert.equal(av.titulo, 'Aula remarcada');
  assert.ok(av.texto.includes('04/05/2027') && av.texto.includes('15h às 16h'));
  // professor vê o aviso no site
  const adriano = await entrar('adriano');
  assert.ok((await (await adriano.req('/professor/agenda')).text()).includes('Aula remarcada'));
  await db.run('DELETE FROM push_inscricoes WHERE user_id = ?', prof);
});

test('aula avulsa: aparece para o professor só até o relatório; choque de horário é bloqueado', async () => {
  await dispoAmpla();
  const adm = await entrar('admin');
  const carla = await id("SELECT user_id AS id FROM professores WHERE nome_completo LIKE 'Carla%'");
  const julia = await id("SELECT id FROM alunos WHERE nome = 'Júlia Alves'");
  const dia = '2027-06-07'; // segunda
  await adm.post('/adm/aulas', { vinculo_id: 'avulsa', av_aluno_id: julia, av_professor_id: carla, av_disciplina: 'Química', av_valor_responsavel: '70', av_valor_professor: '45', data: dia, hora_inicio: '09:00', hora_fim: '10:00', status: 'confirmada' });
  const v = await db.get("SELECT * FROM vinculos WHERE professor_id = ? AND aluno_id = ? AND disciplina = 'Química'", carla, julia);
  assert.equal(v.avulsa, 1);
  const aula = await db.get('SELECT * FROM aulas WHERE vinculo_id = ?', v.id);
  assert.ok(aula, 'aula avulsa criada');
  // mesmo aluno com outro professor no mesmo horário: bloqueado
  const antes = (await db.get('SELECT COUNT(*) n FROM aulas')).n;
  await adm.post('/adm/aulas', { vinculo_id: await vJulia(), data: dia, hora_inicio: '09:30', hora_fim: '10:30', status: 'confirmada' });
  // mesmo professor com outro aluno no mesmo horário: bloqueado
  const vCarla = await id('SELECT id FROM vinculos WHERE professor_id = ? AND avulsa = 0 LIMIT 1', carla);
  await adm.post('/adm/aulas', { vinculo_id: vCarla, data: dia, hora_inicio: '09:00', hora_fim: '10:00', status: 'confirmada' });
  assert.equal((await db.get('SELECT COUNT(*) n FROM aulas')).n, antes, 'nenhuma aula em choque foi criada');
  // aviso da aula nova com "Ciente" e "Recusar aula"; recusar avisa a coordenação na hora
  const av = await db.get("SELECT * FROM avisos WHERE user_id = ? AND aulas IS NOT NULL ORDER BY id DESC LIMIT 1", carla);
  assert.equal(String(av.aulas), String(aula.id));
  const prof = await entrar('carla');
  assert.ok((await (await prof.req('/professor/agenda')).text()).includes('Recusar aula'));
  const adms = (await db.get("SELECT COUNT(*) n FROM avisos a JOIN users u ON u.id = a.user_id WHERE u.role = 'admin' AND a.titulo LIKE 'AULA RECUSADA%'")).n;
  await prof.post(`/avisos/${av.id}/recusar`, { motivo: 'Estarei em prova.' });
  assert.ok((await db.get('SELECT recusada_em FROM aulas WHERE id = ?', aula.id)).recusada_em);
  assert.equal((await db.get("SELECT COUNT(*) n FROM avisos a JOIN users u ON u.id = a.user_id WHERE u.role = 'admin' AND a.titulo LIKE 'AULA RECUSADA%'")).n, adms + 1);
  // a professora vê a aluna; depois do relatório (data passada) a aluna sai da lista
  assert.ok((await (await prof.req('/professor/alunos')).text()).includes('Júlia Alves'));
  const S = require('../src/services');
  await db.run("UPDATE aulas SET data = '2026-11-02' WHERE id = ?", aula.id);
  const rel = (await db.run(`INSERT INTO relatorios (vinculo_id, aula_id, professor_nome, aluno_nome, disciplina, data, hora_inicio, hora_fim, ch_minutos, valor_hora_responsavel, valor_hora_professor, valor_responsavel, valor_professor, situacao)
    VALUES (?, ?, 'Carla', 'Júlia Alves', 'Química', '2026-11-02', '09:00', '10:00', 60, 70, 45, 70, 45, 'rascunho')`, v.id, aula.id)).lastInsertRowid;
  await S.enviarRelatorio(await db.get('SELECT * FROM relatorios WHERE id = ?', rel));
  assert.equal((await db.get('SELECT encerrado FROM vinculos WHERE id = ?', v.id)).encerrado, 1);
});

test('indisponível com bairro aparece em vermelho e bloqueia o agendamento', async () => {
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  await db.run('DELETE FROM disponibilidades WHERE professor_id = ?', prof);
  const adriano = await entrar('adriano');
  await adriano.post('/professor/disponibilidade', { dia_semana: '2', hora_inicio: '08:00', hora_fim: '18:00', tipo: 'disponivel' });
  await adriano.post('/professor/disponibilidade', { dia_semana: '2', hora_inicio: '14:00', hora_fim: '16:00', tipo: 'indisponivel' });
  assert.equal((await db.get("SELECT COUNT(*) n FROM disponibilidades WHERE professor_id = ? AND tipo = 'indisponivel'", prof)).n, 0, 'sem bairro não salva');
  await adriano.post('/professor/disponibilidade', { dia_semana: '2', hora_inicio: '14:00', hora_fim: '16:00', tipo: 'indisponivel', bairro: 'Marco' });
  const adm = await entrar('admin');
  const dia = '2027-06-08'; // terça
  const pg = await (await adm.req('/adm/agenda?modo=dia&ref=' + dia)).text();
  assert.ok(pg.includes('INDISPONÍVEL') && pg.includes('Marco'));
  const antes = (await db.get('SELECT COUNT(*) n FROM aulas')).n;
  await adm.post('/adm/aulas', { vinculo_id: await vJulia(), data: dia, hora_inicio: '15:00', hora_fim: '16:00', status: 'confirmada' });
  await adm.post('/adm/aulas', { vinculo_id: await vJulia(), data: '2027-06-09', hora_inicio: '15:00', hora_fim: '16:00', status: 'confirmada' }); // quarta: sem disponibilidade
  assert.equal((await db.get('SELECT COUNT(*) n FROM aulas')).n, antes, 'indisponível e sem disponibilidade não agendam');
  await adm.post('/adm/aulas', { vinculo_id: await vJulia(), data: dia, hora_inicio: '10:00', hora_fim: '11:00', status: 'confirmada' });
  assert.equal((await db.get('SELECT COUNT(*) n FROM aulas')).n, antes + 1, 'horário disponível agenda');
  await dispoAmpla();
});

test('excluir aula, desconfirmar e tirar do contracheque/extrato: regras de aviso', async () => {
  const adm = await entrar('admin');
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  const n = async () => (await db.get('SELECT COUNT(*) n FROM avisos WHERE user_id = ?', prof)).n;
  const aula = await novaAula(await vJulia(), '2027-07-05', '10:00', '11:00');
  let k = await n();
  await adm.post(`/adm/excluir/aula/${aula}`, {});
  assert.equal(await n(), k, 'excluir não avisa');
  const aula2 = await novaAula(await vJulia(), '2027-07-06', '10:00', '11:00');
  await adm.post(`/adm/aulas/${aula2}/status`, { status: 'nao_confirmada' });
  const av = await db.get('SELECT * FROM avisos WHERE user_id = ? ORDER BY id DESC LIMIT 1', prof);
  assert.equal(av.titulo, 'Aula não confirmada');
  assert.ok(av.texto.includes('aguarde mais informações'));
  k = await n();
  await adm.post(`/adm/aulas/${aula2}/status`, { status: 'confirmada' });
  assert.equal(await n(), k, 'confirmar não avisa');
  // tirar do contracheque e do extrato
  const rel = await db.get("SELECT r.* FROM relatorios r WHERE r.professor_nome = 'Adriano de Souza' AND r.situacao = 'enviado' AND r.tipo = 'aula' LIMIT 1");
  await adm.post(`/adm/relatorios/${rel.id}/incluir`, { onde: 'contracheque', valor: 'fora' });
  await adm.post(`/adm/relatorios/${rel.id}/incluir`, { onde: 'extrato', valor: 'fora' });
  const x = await db.get('SELECT fora_contracheque, fora_extrato FROM relatorios WHERE id = ?', rel.id);
  assert.deepEqual([x.fora_contracheque, x.fora_extrato], [1, 1]);
  const S = require('../src/services');
  const cc = await S.contracheque(prof, rel.data.slice(0, 7));
  assert.ok(!cc.linhas.some(l => l.id === rel.id));
  await adm.post(`/adm/relatorios/${rel.id}/incluir`, { onde: 'contracheque', valor: 'dentro' });
  assert.equal((await db.get('SELECT fora_contracheque FROM relatorios WHERE id = ?', rel.id)).fora_contracheque, 0);
});

test('contracheque: adiantamento desconta e o professor só vê no último dia do mês às 20h', async () => {
  const S = require('../src/services'); const U = require('../src/util');
  const adm = await entrar('admin');
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  const mes = '2026-11';
  const antes = await S.contracheque(prof, mes);
  await adm.post('/adm/adiantamentos', { professor_id: prof, data: '2026-11-20', valor: '100', descricao: 'vale' });
  const depois = await S.contracheque(prof, mes);
  assert.equal(depois.adiantado - antes.adiantado, 100);
  assert.equal(Math.round((antes.liquido - depois.liquido) * 100), 10000);
  const adriano = await entrar('adriano');
  const futuro = U.somarMes(U.hoje().slice(0, 7), 1);
  assert.ok((await (await adriano.req('/professor/contracheque?mes=' + futuro)).text()).includes('fica disponível em'));
  assert.ok(!(await (await adriano.req('/professor/contracheque?mes=' + mes)).text()).includes('fica disponível em'));
  assert.ok((await (await adm.req(`/adm/contracheque/${prof}?mes=${futuro}`)).text()).includes('Adiantamento'), 'adm vê a qualquer hora');
});

test('extrato dos pais: corrigir valor, excluir com motivo e registrar pagamento parcial ou total', async () => {
  const S = require('../src/services');
  const adm = await entrar('admin');
  const resp = await id("SELECT responsavel_id AS id FROM alunos WHERE nome = 'Júlia Alves'");
  const v = await vJulia();
  const mes = '2026-10';
  const a1 = await novaAula(v, '2026-10-05', '16:00', '17:00');
  const a2 = await novaAula(v, '2026-10-06', '16:00', '17:00');
  const rel = async aula => (await db.run(`INSERT INTO relatorios (vinculo_id, aula_id, professor_nome, aluno_nome, disciplina, data, hora_inicio, hora_fim, ch_minutos,
    valor_hora_responsavel, valor_hora_professor, valor_responsavel, valor_professor, situacao) VALUES (?, ?, 'Adriano de Souza', 'Júlia Alves', 'Matemática', ?, '16:00', '17:00', 60, 60, 40, 60, 40, 'enviado')`,
    v, aula, (await db.get('SELECT data FROM aulas WHERE id = ?', aula)).data)).lastInsertRowid;
  const r1 = await rel(a1), r2 = await rel(a2);
  let ex = await S.extratoResponsavel(resp, mes);
  assert.equal(ex.cobrado, 120);
  // corrigir sem motivo não muda nada
  await adm.post(`/adm/extrato/${resp}/linha/${r1}`, { acao: 'valor', valor: '0', motivo: '' });
  assert.equal((await db.get('SELECT valor_responsavel FROM relatorios WHERE id = ?', r1)).valor_responsavel, 60);
  await adm.post(`/adm/extrato/${resp}/linha/${r1}`, { acao: 'valor', valor: '0', motivo: 'Erro no lançamento: aula sem custo' });
  assert.equal((await db.get('SELECT valor_responsavel FROM relatorios WHERE id = ?', r1)).valor_responsavel, 0);
  await adm.post(`/adm/extrato/${resp}/linha/${r2}`, { acao: 'excluir', motivo: 'Lançado em duplicidade' });
  ex = await S.extratoResponsavel(resp, mes);
  assert.equal(ex.cobrado, 0, 'valor zerado não aparece mais no extrato');
  const pg = await (await adm.req(`/adm/extrato/${resp}?mes=${mes}`)).text();
  assert.ok(pg.includes('Lançado em duplicidade') && pg.includes('Erro no lançamento'));
  // o "em aberto" da lista de responsáveis bate com o extrato
  await adm.post(`/adm/extrato/${resp}/linha/${r2}`, { acao: 'voltar', motivo: 'Foi dada sim' });
  ex = await S.extratoResponsavel(resp, mes);
  assert.equal(ex.cobrado, 60);
  const antes = (await db.get(`SELECT ${S.SQL_DEVENDO} AS d FROM users u WHERE u.id = ?`, resp)).d;
  // pagamento de metade e depois do resto
  await adm.post(`/adm/extrato/${resp}/pagamento`, { mes, valor: '30', data: '2026-10-10', forma: 'pix', obs: 'metade' });
  ex = await S.extratoResponsavel(resp, mes);
  assert.equal(ex.aberto, 30);
  assert.equal((await db.get(`SELECT ${S.SQL_DEVENDO} AS d FROM users u WHERE u.id = ?`, resp)).d, Math.max(0, antes - 30));
  await adm.post(`/adm/extrato/${resp}/pagamento`, { mes, valor: '30', data: '2026-10-11', forma: 'pix' });
  ex = await S.extratoResponsavel(resp, mes);
  assert.equal(ex.aberto, 0);
  assert.equal(ex.pagamentos.length, 2);
  // excluir pagamento pede motivo
  const p = ex.pagamentos[1];
  await adm.post(`/adm/extrato/${resp}/pagamento/${p.id}/excluir`, { motivo: '' });
  assert.equal((await S.extratoResponsavel(resp, mes)).pagamentos.length, 2);
  await adm.post(`/adm/extrato/${resp}/pagamento/${p.id}/excluir`, { motivo: 'Pix não caiu' });
  assert.equal((await S.extratoResponsavel(resp, mes)).aberto, 30);
  // pagamentos entram nas entradas do financeiro
  assert.ok((await (await adm.req('/adm/financeiro?mes=2026-10')).text()).includes('30,00'));
});

test('rotinas automáticas: segunda avisa disponibilidade; sábado lembra e lista não entregues; uma vez só', async () => {
  const { rodarRotinas } = require('../src/rotinas');
  const U = require('../src/util');
  const n = async t => (await db.get('SELECT COUNT(*) n FROM avisos WHERE titulo LIKE ?', t)).n;
  const seg = U.instanteBelem('2027-08-02', 8, 5); // segunda 8h05
  await rodarRotinas(seg);
  const profs = (await db.get("SELECT COUNT(*) n FROM users WHERE role = 'professor'")).n;
  assert.equal(await n('Revise sua disponibilidade%'), profs);
  assert.ok((await db.get('SELECT COUNT(*) n FROM push_fila')).n > 0);
  await rodarRotinas(U.instanteBelem('2027-08-02', 9, 0));
  assert.equal(await n('Revise sua disponibilidade%'), profs, 'não repete no mesmo dia');
  for (let i = 0; i < 10; i++) await rodarRotinas(U.instanteBelem('2027-08-02', 9, 1 + i));
  assert.equal((await db.get('SELECT COUNT(*) n FROM push_fila')).n, 0, 'fila esvazia aos poucos');
  // sábado: aula da semana sem relatório
  const aula = await novaAula(await vJulia(), '2027-08-04', '10:00', '11:00');
  await rodarRotinas(U.instanteBelem('2027-08-07', 13, 1));
  assert.ok(await n('Relatórios: o prazo termina hoje às 14h') >= 1);
  const av = await db.get("SELECT texto FROM avisos WHERE titulo LIKE 'Relatórios: o prazo termina hoje às 14h' ORDER BY id DESC LIMIT 1");
  assert.ok(av.texto.includes('setembro'));
  await rodarRotinas(U.instanteBelem('2027-08-07', 14, 1));
  const adm = await db.get("SELECT a.texto FROM avisos a JOIN users u ON u.id = a.user_id WHERE u.role = 'admin' AND a.titulo LIKE 'Relatórios não entregues%' ORDER BY a.id DESC LIMIT 1");
  assert.ok(adm && adm.texto.includes('Adriano de Souza'));
  await rodarRotinas(U.instanteBelem('2027-08-09', 10, 1)); // 1ª: disponibilidade (uma rotina por minuto)
  await rodarRotinas(U.instanteBelem('2027-08-09', 10, 2));
  assert.ok(await n('RELATÓRIO EM ATRASO LIBERADO') >= 1);
  await db.run('DELETE FROM aulas WHERE id = ?', aula);
});
