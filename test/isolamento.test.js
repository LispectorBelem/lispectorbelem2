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
  // rascunho não aparece para os pais
  const pai = await entrar('pai.julia');
  assert.equal((await pai.req(`/relatorios/${rel.id}`)).status, 404);
  assert.ok(!(await (await pai.req('/responsavel/pagamentos')).text()).includes('30/11/2026'));
  // revisa e envia
  assert.ok((await (await adriano.req(`/professor/relatorios/${rel.id}/revisar`)).text()).includes('revisar o relatório antes de enviar'));
  assert.equal((await adriano.post(`/professor/relatorios/${rel.id}/enviar`, {})).status, 302);
  assert.equal((await db.get('SELECT situacao FROM relatorios WHERE id = ?', rel.id)).situacao, 'enviado');
  assert.equal((await db.get('SELECT status FROM aulas WHERE id = ?', aula)).status, 'realizada');
  assert.equal((await pai.req(`/relatorios/${rel.id}`)).status, 200);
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
  const a1 = await novaAula(v, amanha, '23:00', '23:30');
  const pai = await entrar('pai.julia');
  const pg = await (await pai.req(`/responsavel/aulas/${a1}/cancelar`)).text();
  assert.ok(pg.includes('Confirmar cancelamento') || pg.includes('Cancelar mesmo assim'));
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
  const extrato = await (await pai.req('/responsavel/extrato?mes=2026-11')).text();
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

test('prazo semanal: depois de sábado só entrega com liberação, e o atraso fica registrado', async () => {
  const adriano = await entrar('adriano');
  const aula = await novaAula(await vJulia(), '2026-11-10', '16:00', '17:00'); // prazo era sábado 14/11
  const dados = { aula_id: aula, hora_inicio: '16:00', hora_fim: '17:00', assunto: 'a', desenvolvimento: 'b', desempenho: 'c' };
  const bloqueado = await adriano.post('/professor/relatorios/novo', dados);
  assert.ok((await bloqueado.text()).includes('Prazo de entrega encerrado'));
  assert.equal((await db.get('SELECT COUNT(*) n FROM relatorios WHERE aula_id = ?', aula)).n, 0);
  await adriano.post('/professor/liberacoes', { aula_id: aula, motivo: 'Fiquei doente.' });
  const lib = await db.get('SELECT * FROM liberacoes WHERE aula_id = ?', aula);
  assert.equal(lib.situacao, 'pendente');
  assert.equal(lib.prazo, '14/11/2026 às 14h');
  const adm = await entrar('admin');
  assert.ok((await (await adm.req('/adm/atrasos')).text()).includes('Fiquei doente.'));
  await adm.post(`/adm/atrasos/${lib.id}`, { decisao: 'aprovar', resposta: 'Ok, melhoras.' });
  const r = await adriano.post('/professor/relatorios/novo', dados);
  assert.match(r.headers.get('location') || '', /\/revisar$/);
  const rel = await db.get('SELECT id FROM relatorios WHERE aula_id = ?', aula);
  await adriano.post(`/professor/relatorios/${rel.id}/enviar`, {});
  const x = await db.get('SELECT situacao, atrasado FROM relatorios WHERE id = ?', rel.id);
  assert.equal(x.situacao, 'enviado');
  assert.equal(x.atrasado, 1);
  const pg = await (await adriano.req('/professor/relatorios')).text();
  assert.ok(pg.includes('Entregas fora do prazo: 1'));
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
  const login = senha => req('/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: csrf, username: 'miguel', password: senha }) });
  for (let i = 0; i < 5; i++) assert.equal((await login('errada' + i)).status, 401);
  assert.equal((await login('lispector123')).status, 429); // até a senha certa é recusada durante o bloqueio
  await db.run("DELETE FROM login_tentativas");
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

test('relatório semanal único: uma entrega para as aulas da semana, com reposição aprovada pela coordenação', async () => {
  const U = require('../src/util');
  const adm = await entrar('admin');
  const aluno = await id("SELECT id FROM alunos WHERE nome = 'Júlia Alves'");
  const prof = await id("SELECT user_id AS id FROM professores WHERE nome_completo = 'Adriano de Souza'");
  await adm.post('/adm/vinculos', { aluno_id: aluno, professor_id: prof, disciplina: 'Física', valor_hora_responsavel: '60', valor_hora_professor: '40', relatorio_semanal: '1' });
  const v = await id("SELECT id FROM vinculos WHERE disciplina = 'Física' AND relatorio_semanal = 1");
  // 3 aulas de 1h na semana passada (seg, qua, sex)
  const seg = U.addDays(U.semanaDe(U.hoje()).inicio, -7);
  const a1 = await novaAula(v, seg, '14:00', '15:00');
  const a2 = await novaAula(v, U.addDays(seg, 2), '14:00', '15:00');
  const a3 = await novaAula(v, U.addDays(seg, 4), '14:00', '15:00');
  // o prazo da semana passada pode já ter passado: a coordenação libera
  await db.run("INSERT INTO liberacoes (aula_id, professor_id, motivo, prazo, situacao) VALUES (?, ?, 'teste', 'x', 'aprovada')", a1, prof);
  const adriano = await entrar('adriano');
  const lista = await (await adriano.req('/professor/relatorios')).text();
  assert.ok(lista.includes('Escrever relatório da semana'));
  // aula de semanal não aceita relatório individual: vai para o formulário da semana
  const ind = await adriano.req('/professor/relatorios/novo?aula=' + a1);
  assert.match(ind.headers.get('location') || '', /\/professor\/relatorios\/semana\?aula=/);
  assert.ok((await (await adriano.req('/professor/relatorios/semana?aula=' + a1)).text()).includes('CH da semana pela agenda: 3h'));
  // faltou na quarta: reposição com 2 aulas de 1h30 (seg e sex)
  // campos repetidos (uma linha por aula dada)
  const html = await (await adriano.req('/conta/senha')).text();
  const token = html.match(/name="_csrf" value="([^"]+)"/)[1];
  const corpo = new URLSearchParams([['_csrf', token], ['aula_id', String(a1)], ['reposicao_on', '1'], ['reposicao', 'Faltou na quarta; repus com duas aulas de 1h30.'],
    ['r_data', seg], ['r_ini', '14:00'], ['r_fim', '15:30'], ['r_data', U.addDays(seg, 4)], ['r_ini', '14:00'], ['r_fim', '15:30'], ['r_data', ''], ['r_ini', ''], ['r_fim', ''],
    ['assunto', 'cinemática'], ['desenvolvimento', 'exercícios'], ['desempenho', 'bom'], ['aulas_label', 'Aulas 01 a 03 do mês 11']]);
  const r2 = await adriano.req('/professor/relatorios/semana', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: corpo });
  assert.match(r2.headers.get('location') || '', /\/revisar$/);
  const rel = await db.get('SELECT * FROM relatorios WHERE semanal = 1 AND vinculo_id = ?', v);
  assert.equal(rel.ch_minutos, 180);
  assert.equal(rel.valor_responsavel, 180);
  assert.equal((await db.get('SELECT COUNT(*) n FROM aulas WHERE rel_semanal_id = ?', rel.id)).n, 3);
  // a semana não aparece mais como pendente e o PDF/visualização mostra a reposição
  assert.ok(!(await (await adriano.req('/professor/relatorios')).text()).includes('Escrever relatório da semana'));
  assert.ok((await (await adriano.req(`/professor/relatorios/${rel.id}/revisar`)).text()).includes('Faltou na quarta'));
  await adriano.post(`/professor/relatorios/${rel.id}/enviar`, {});
  assert.equal((await db.get('SELECT situacao FROM relatorios WHERE id = ?', rel.id)).situacao, 'aguardando');
  const pai = await entrar('pai.julia');
  assert.equal((await pai.req(`/relatorios/${rel.id}`)).status, 404, 'pais só veem depois da aprovação');
  // coordenação devolve sem resposta: não deixa
  await adm.post(`/adm/reposicoes/${rel.id}`, { decisao: 'devolver' });
  assert.equal((await db.get('SELECT situacao FROM relatorios WHERE id = ?', rel.id)).situacao, 'aguardando');
  assert.ok((await (await adm.req('/adm/reposicoes')).text()).includes('Faltou na quarta'));
  await adm.post(`/adm/reposicoes/${rel.id}`, { decisao: 'aprovar' });
  const fim = await db.get('SELECT situacao, reposicao_situacao FROM relatorios WHERE id = ?', rel.id);
  assert.equal(fim.situacao, 'enviado');
  assert.equal(fim.reposicao_situacao, 'aprovada');
  assert.equal((await db.get("SELECT COUNT(*) n FROM aulas WHERE rel_semanal_id = ? AND status = 'realizada'", rel.id)).n, 3);
  const ver = await (await pai.req(`/relatorios/${rel.id}`)).text();
  assert.ok(ver.includes('RELATÓRIO SEMANAL') && ver.includes('aprovada pela coordenação'));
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
