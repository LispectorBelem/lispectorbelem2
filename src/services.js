// Consultas e operações compartilhadas entre os portais
const { db } = require('./db');
const U = require('./util');

const SQL_AULAS = `
  SELECT a.*, v.disciplina, v.professor_id, v.aluno_id, v.relatorio_semanal,
         al.nome AS aluno_nome, al.responsavel_id,
         p.nome_completo AS professor_nome,
         COALESCE(a.rel_semanal_id, (SELECT r.id FROM relatorios r WHERE r.aula_id = a.id)) AS relatorio_id,
         (SELECT r.situacao FROM relatorios r WHERE r.id = COALESCE(a.rel_semanal_id, (SELECT r2.id FROM relatorios r2 WHERE r2.aula_id = a.id))) AS relatorio_situacao
  FROM aulas a
  JOIN vinculos v ON v.id = a.vinculo_id
  JOIN alunos al ON al.id = v.aluno_id
  JOIN professores p ON p.user_id = v.professor_id`;

async function listarAulas({ professorId, alunoId, responsavelId, inicio, fim, incluirCanceladas = true, cobranca } = {}) {
  const cond = [], args = [];
  if (professorId) { cond.push('v.professor_id = ?'); args.push(professorId); }
  if (alunoId) { cond.push('v.aluno_id = ?'); args.push(alunoId); }
  if (responsavelId) { cond.push('al.responsavel_id = ?'); args.push(responsavelId); }
  if (inicio) { cond.push('a.data >= ?'); args.push(inicio); }
  if (fim) { cond.push('a.data <= ?'); args.push(fim); }
  if (!incluirCanceladas) cond.push("a.status <> 'cancelada'");
  if (cobranca === 'pendente') cond.push("a.status = 'cancelada' AND a.fora_prazo = 1 AND a.cobranca = 'pendente'");
  if (cobranca === 'resolvida') cond.push("a.status = 'cancelada' AND a.fora_prazo = 1 AND a.cobranca IN ('cobrada','abonada')");
  const where = cond.length ? ' WHERE ' + cond.join(' AND ') : '';
  return (await db.all(`${SQL_AULAS}${where} ORDER BY a.data, a.hora_inicio`, ...args));
}

async function obterAula(id) {
  return (await db.get(`${SQL_AULAS} WHERE a.id = ?`, id));
}

// Período (semana ou mês) a partir de parâmetros da URL
function periodo(query) {
  const ref = /^\d{4}-\d{2}-\d{2}$/.test(query.ref || '') ? query.ref : U.hoje();
  const modo = query.modo === 'mes' ? 'mes' : query.modo === 'dia' ? 'dia' : 'semana';
  const r = modo === 'mes' ? U.mesDe(ref) : modo === 'dia' ? { inicio: ref, fim: ref } : U.semanaDe(ref);
  const anterior = modo === 'mes' ? U.addDays(r.inicio, -1) : U.addDays(r.inicio, modo === 'dia' ? -1 : -7);
  const proximo = modo === 'mes' ? U.addDays(r.fim, 1) : U.addDays(r.inicio, modo === 'dia' ? 1 : 7);
  return { ...r, modo, ref, anterior, proximo };
}

async function vinculosDoProfessor(professorId) {
  return (await db.all(`
    SELECT v.*, al.nome AS aluno_nome FROM vinculos v JOIN alunos al ON al.id = v.aluno_id
    WHERE v.professor_id = ? ORDER BY al.nome, v.disciplina`, professorId));
}

// Grava (ou atualiza) um relatório e calcula os valores conforme o vínculo
// Novo relatório do professor nasce como rascunho; só vale (e gera cobrança) depois de enviado.
async function salvarRelatorio({ id, vinculo, professorNome, dados, situacao = 'enviado' }) {
  const ch = U.chMinutos(dados.hora_inicio, dados.hora_fim);
  const vr = U.valorPorCH(vinculo.valor_hora_responsavel, ch);
  const vp = U.valorPorCH(vinculo.valor_hora_professor, ch);
  const aluno = (await db.get('SELECT nome FROM alunos WHERE id = ?', vinculo.aluno_id));
  const campos = {
    vinculo_id: vinculo.id,
    aula_id: dados.aula_id || null,
    professor_nome: professorNome,
    aluno_nome: aluno.nome,
    disciplina: dados.disciplina || vinculo.disciplina,
    data: dados.data,
    hora_inicio: dados.hora_inicio,
    hora_fim: dados.hora_fim,
    ch_minutos: ch,
    aulas_label: dados.aulas_label || null,
    assunto: dados.assunto || '',
    desenvolvimento: dados.desenvolvimento || '',
    desempenho: dados.desempenho || '',
    valor_hora_responsavel: vinculo.valor_hora_responsavel,
    valor_hora_professor: vinculo.valor_hora_professor,
    valor_responsavel: vr,
    valor_professor: vp,
  };
  let relId = id;
  if (id) {
    const sets = Object.keys(campos).map(k => `${k} = @${k}`).join(', ');
      (await db.run(`UPDATE relatorios SET ${sets}, atualizado_em = datetime('now','-3 hours') WHERE id = @id`, { ...campos, id }));
    } else {
      campos.situacao = situacao;
      if (situacao === 'enviado') campos.enviado_em = U.agoraTexto();
      const cols = Object.keys(campos);
      relId = (await db.run(`INSERT INTO relatorios (${cols.join(',')}) VALUES (${cols.map(c => '@' + c).join(',')})`, campos)).lastInsertRowid;
    }
  if (campos.aula_id && situacao === 'enviado' && !id) await db.run("UPDATE aulas SET status = 'realizada' WHERE id = ?", campos.aula_id);
  return relId;
}

// ---------- Relatório semanal único ----------
// Aulas que o relatório semanal cobre: [{ data, ini, fim }]
function itensSemanal(rel) { try { return JSON.parse(rel.aulas_json || '[]'); } catch (e) { return []; } }
const textoItens = U.textoItens;
// Lê as linhas (data, início, fim) do formulário. Devolve { itens } ou { erro }.
function lerItens(b) {
  const ds = [].concat(b.r_data || []), is = [].concat(b.r_ini || []), fs = [].concat(b.r_fim || []);
  const itens = [];
  for (let i = 0; i < Math.min(ds.length, 10); i++) {
    const d = String(ds[i] || ''), ini = String(is[i] || ''), fim = String(fs[i] || '');
    if (!d && !ini && !fim) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{2}:\d{2}$/.test(ini) || !/^\d{2}:\d{2}$/.test(fim) || fim <= ini) return { erro: 'Confira as aulas dadas: cada linha precisa de data, início e fim (fim depois do início).' };
    itens.push({ data: d, ini, fim });
  }
  if (!itens.length) return { erro: 'Informe pelo menos uma aula dada.' };
  itens.sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
  return { itens };
}
// Aulas da agenda de um vínculo numa semana que ainda não têm relatório (para o relatório semanal)
async function aulasDaSemanaSemRelatorio(vinculoId, data) {
  const sem = U.semanaDe(data);
  return (await db.all(`${SQL_AULAS} WHERE a.vinculo_id = ? AND a.data BETWEEN ? AND ? AND a.status <> 'cancelada'
    AND a.rel_semanal_id IS NULL AND NOT EXISTS (SELECT 1 FROM relatorios r WHERE r.aula_id = a.id) ORDER BY a.data, a.hora_inicio`, vinculoId, sem.inicio, sem.fim));
}
async function aulasDoRelatorioSemanal(relId) {
  return db.all(`${SQL_AULAS} WHERE a.rel_semanal_id = ? ORDER BY a.data, a.hora_inicio`, relId);
}
// Sugestão de cabeçalho para a semana: "Aulas 04 a 06 do mês 12"
async function rotuloSemanal(vinculoId, primeira, n) {
  const mes = primeira.slice(0, 7);
  const antes = (await db.get("SELECT COUNT(*) n FROM aulas WHERE vinculo_id = ? AND substr(data,1,7) = ? AND data < ? AND status <> 'cancelada'", vinculoId, mes, primeira)).n;
  return n > 1 ? `Aulas ${U.pad(antes + 1)} a ${U.pad(antes + n)} do mês ${mes.slice(5, 7)}` : `Aula ${U.pad(antes + 1)} do mês ${mes.slice(5, 7)}`;
}
async function salvarRelatorioSemanal({ id, vinculo, professorNome, itens, dados, aulaIds = [] }) {
  const ch = itens.reduce((s, x) => s + U.chMinutos(x.ini, x.fim), 0);
  const aluno = await db.get('SELECT nome FROM alunos WHERE id = ?', vinculo.aluno_id);
  const campos = {
    vinculo_id: vinculo.id, professor_nome: professorNome, aluno_nome: aluno.nome, disciplina: dados.disciplina || vinculo.disciplina,
    data: itens[0].data, hora_inicio: itens[0].ini, hora_fim: itens[0].fim, ch_minutos: ch,
    aulas_label: dados.aulas_label || null, assunto: dados.assunto || '', desenvolvimento: dados.desenvolvimento || '', desempenho: dados.desempenho || '',
    valor_hora_responsavel: vinculo.valor_hora_responsavel, valor_hora_professor: vinculo.valor_hora_professor,
    valor_responsavel: U.valorPorCH(vinculo.valor_hora_responsavel, ch), valor_professor: U.valorPorCH(vinculo.valor_hora_professor, ch),
    semanal: 1, aulas_json: JSON.stringify(itens), reposicao: dados.reposicao || null,
  };
  if (id) {
    await db.run(`UPDATE relatorios SET ${Object.keys(campos).map(k => `${k} = @${k}`).join(', ')}, atualizado_em = datetime('now','-3 hours') WHERE id = @id`, { ...campos, id });
    return id;
  }
  campos.situacao = 'rascunho';
  const cols = Object.keys(campos);
  const relId = (await db.run(`INSERT INTO relatorios (${cols.join(',')}) VALUES (${cols.map(c => '@' + c).join(',')})`, campos)).lastInsertRowid;
  if (aulaIds.length) await db.run(`UPDATE aulas SET rel_semanal_id = ? WHERE rel_semanal_id IS NULL AND id IN (${aulaIds.map(() => '?').join(',')})`, relId, ...aulaIds);
  return relId;
}

// Prazo de entrega do relatório de uma aula e se há liberação da coordenação
async function prazoDaAula(aula, ref = U.agora()) {
  const sab = U.sabadoDaSemana(aula.data);
  const temSabado = await db.get(`SELECT 1 AS x FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id
    WHERE v.professor_id = ? AND a.data = ? AND a.status <> 'cancelada' LIMIT 1`, aula.professor_id, sab);
  const prazo = U.prazoRelatorio(aula.data, !!temSabado);
  const liberacao = await db.get('SELECT * FROM liberacoes WHERE aula_id = ? ORDER BY id DESC LIMIT 1', aula.id);
  const vencido = ref > prazo;
  return { prazo, texto: U.fmtInstante(prazo), vencido, liberacao, podeEntregar: !vencido || (liberacao && liberacao.situacao === 'aprovada') };
}

// O mesmo para várias aulas de um professor, com só 2 consultas ao banco
async function prazosDasAulas(aulas, professorId, ref = U.agora()) {
  if (!aulas.length) return;
  const sabs = [...new Set(aulas.map(a => U.sabadoDaSemana(a.data)))];
  const comAula = new Set((await db.all(`SELECT DISTINCT a.data FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id
    WHERE v.professor_id = ? AND a.status <> 'cancelada' AND a.data IN (${sabs.map(() => '?').join(',')})`, professorId, ...sabs)).map(x => x.data));
  const libs = await db.all(`SELECT * FROM liberacoes WHERE aula_id IN (${aulas.map(() => '?').join(',')}) ORDER BY id`, ...aulas.map(a => a.id));
  for (const a of aulas) {
    const prazo = U.prazoRelatorio(a.data, comAula.has(U.sabadoDaSemana(a.data)));
    const liberacao = libs.filter(l => l.aula_id === a.id).pop();
    const vencido = ref > prazo;
    a.prazoInfo = { prazo, texto: U.fmtInstante(prazo), vencido, liberacao, podeEntregar: !vencido || (liberacao && liberacao.situacao === 'aprovada') };
  }
}

// Horários livres de verdade na semana: disponibilidade informada menos as aulas já agendadas
async function livresDaSemana(inicioSemana, professorId = null) {
  const fim = U.addDays(inicioSemana, 6);
  const disp = professorId
    ? await db.all('SELECT d.*, p.nome_completo FROM disponibilidades d JOIN professores p ON p.user_id = d.professor_id WHERE d.professor_id = ? ORDER BY d.hora_inicio', professorId)
    : await db.all('SELECT d.*, p.nome_completo FROM disponibilidades d JOIN professores p ON p.user_id = d.professor_id ORDER BY d.hora_inicio, p.nome_completo');
  const aulas = await listarAulas({ professorId, inicio: inicioSemana, fim, incluirCanceladas: false });
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const data = U.addDays(inicioSemana, i);
    const dow = U.parseDate(data).getUTCDay();
    const livres = [];
    for (const d of disp.filter(x => x.dia_semana === dow)) {
      const ocupados = aulas.filter(a => a.data === data && a.professor_id === d.professor_id).map(a => [a.hora_inicio, a.hora_fim]);
      for (const [ini, f] of U.subtrairHorarios(d.hora_inicio, d.hora_fim, ocupados)) livres.push({ professor_id: d.professor_id, nome: d.nome_completo, inicio: ini, fim: f });
    }
    livres.sort((a, b) => a.inicio.localeCompare(b.inicio));
    dias.push({ data, nome: U.DIAS[dow], livres, aulas: aulas.filter(a => a.data === data) });
  }
  return dias;
}

// Grade de um dia: linhas = horários das aulas, colunas = professores.
// Cada célula: nome do aluno (aula marcada), 'VAGO' (professor disponível e livre) ou 'X' (não disponível/ocupado).
async function gradeDoDia(data, aulasDoDia, professorId = null) {
  const dow = U.parseDate(data).getUTCDay();
  const disp = await db.all(`SELECT d.professor_id, d.hora_inicio, d.hora_fim, p.nome_completo FROM disponibilidades d
    JOIN professores p ON p.user_id = d.professor_id WHERE d.dia_semana = ?${professorId ? ' AND d.professor_id = ?' : ''}`, ...(professorId ? [dow, professorId] : [dow]));
  const ativas = aulasDoDia.filter(a => a.data === data && a.status !== 'cancelada');
  const profs = new Map();
  for (const a of ativas) profs.set(a.professor_id, a.professor_nome);
  for (const d of disp) profs.set(d.professor_id, d.nome_completo);
  const colunas = [...profs].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  const faixas = [...new Set(ativas.map(a => a.hora_inicio + '|' + a.hora_fim))].sort();
  const linhas = faixas.map(f => {
    const [ini, fim] = f.split('|');
    const celulas = colunas.map(c => {
      const aqui = ativas.filter(a => a.professor_id === c.id && a.hora_inicio === ini && a.hora_fim === fim);
      if (aqui.length) return { tipo: 'aula', aulas: aqui };
      const ocupado = ativas.some(a => a.professor_id === c.id && a.hora_inicio < fim && a.hora_fim > ini);
      const disponivel = disp.some(d => d.professor_id === c.id && d.hora_inicio <= ini && d.hora_fim >= fim);
      return { tipo: !ocupado && disponivel ? 'vago' : 'x' };
    });
    return { ini, fim, celulas };
  });
  return { colunas, linhas };
}

// ---------- Aulas fixas ----------
// Cria na agenda as próximas 8 semanas de cada aula fixa ativa, numa consulta só.
// Roda sozinho de tempos em tempos (e na hora, quando a coordenação mexe numa aula fixa).
const SEMANAS_A_FRENTE = 8;
let ultimaGeracao = 0;
async function gerarAulasFixas(forcar = false) {
  if (!forcar && Date.now() - ultimaGeracao < 30 * 60 * 1000) return;
  ultimaGeracao = Date.now();
  const hoje = U.hoje(), ate = U.addDays(hoje, SEMANAS_A_FRENTE * 7);
  await db.run(`WITH RECURSIVE dias(d) AS (SELECT ? UNION ALL SELECT date(d, '+1 day') FROM dias WHERE d < ?)
    INSERT INTO aulas (vinculo_id, data, hora_inicio, hora_fim, status, observacao, fixa_id, fixa_data)
    SELECT f.vinculo_id, dias.d, f.hora_inicio, f.hora_fim, CASE WHEN f.confirmada = 1 THEN 'confirmada' ELSE 'nao_confirmada' END,
      f.observacao, f.id, dias.d
    FROM fixas f JOIN dias ON CAST(strftime('%w', dias.d) AS INTEGER) = f.dia_semana
    WHERE f.ativa = 1 AND dias.d >= f.inicio
      AND NOT EXISTS (SELECT 1 FROM aulas a WHERE a.fixa_id = f.id AND a.fixa_data = dias.d)`, hoje, ate);
}
const FUTURAS = "data >= ? AND status IN ('nao_confirmada','confirmada')";
async function suspenderFixas(ids, userId) {
  if (!ids.length) return;
  const marc = ids.map(() => '?').join(',');
  await db.batch([
    [`UPDATE fixas SET ativa = 0 WHERE id IN (${marc})`, ...ids],
    [`UPDATE aulas SET status = 'cancelada', suspensa = 1, cancelado_por = ?, cancelado_em = datetime('now','-3 hours')
      WHERE fixa_id IN (${marc}) AND ${FUTURAS}`, userId, ...ids, U.hoje()],
  ]);
}
async function reativarFixas(ids) {
  if (!ids.length) return;
  const marc = ids.map(() => '?').join(',');
  await db.batch([
    [`DELETE FROM aulas WHERE fixa_id IN (${marc}) AND suspensa = 1 AND data >= ?`, ...ids, U.hoje()],
    [`UPDATE fixas SET ativa = 1, inicio = ? WHERE id IN (${marc})`, U.hoje(), ...ids],
  ]);
  await gerarAulasFixas(true);
}
async function confirmarFixas(ids) {
  if (!ids.length) return;
  const marc = ids.map(() => '?').join(',');
  await db.batch([
    [`UPDATE fixas SET confirmada = 1 WHERE id IN (${marc})`, ...ids],
    [`UPDATE aulas SET status = 'confirmada' WHERE fixa_id IN (${marc}) AND data >= ? AND status = 'nao_confirmada'`, ...ids, U.hoje()],
  ]);
}
async function listarFixas({ professorId, alunoId } = {}) {
  const cond = [], args = [];
  if (professorId) { cond.push('v.professor_id = ?'); args.push(professorId); }
  if (alunoId) { cond.push('v.aluno_id = ?'); args.push(alunoId); }
  return db.all(`SELECT f.*, v.disciplina, v.aluno_id, al.nome AS aluno_nome, p.nome_completo AS professor_nome
    FROM fixas f JOIN vinculos v ON v.id = f.vinculo_id JOIN alunos al ON al.id = v.aluno_id JOIN professores p ON p.user_id = v.professor_id
    ${cond.length ? 'WHERE ' + cond.join(' AND ') : ''} ORDER BY f.ativa DESC, f.dia_semana, f.hora_inicio`, ...args);
}

// Professor confirma o envio do relatório revisado à coordenação
async function enviarRelatorio(rel, atrasado = false) {
  if (rel.semanal) {
    // Com reposição/mudança de horário, espera a coordenação aprovar antes de valer
    const comReposicao = !!String(rel.reposicao || '').trim();
    await db.run("UPDATE relatorios SET situacao = ?, enviado_em = ?, atrasado = ?, reposicao_situacao = ?, reposicao_resposta = NULL WHERE id = ? AND situacao = 'rascunho'",
      comReposicao ? 'aguardando' : 'enviado', U.agoraTexto(), atrasado ? 1 : 0, comReposicao ? 'pendente' : null, rel.id);
    if (!comReposicao) await db.run("UPDATE aulas SET status = 'realizada' WHERE rel_semanal_id = ?", rel.id);
    return comReposicao ? 'aguardando' : 'enviado';
  }
  await db.run("UPDATE relatorios SET situacao = 'enviado', enviado_em = ?, atrasado = ? WHERE id = ? AND situacao = 'rascunho'", U.agoraTexto(), atrasado ? 1 : 0, rel.id);
  if (rel.aula_id) await db.run("UPDATE aulas SET status = 'realizada' WHERE id = ?", rel.aula_id);
}

// Aula cancelada fora do prazo e sem atestado: vira cobrança (como aula dada)
async function cobrarFalta(aulaId) {
  const a = await obterAula(aulaId);
  if (!a || a.status !== 'cancelada' || a.relatorio_id) return false;
  const v = await db.get('SELECT * FROM vinculos WHERE id = ?', a.vinculo_id);
  const ch = U.chMinutos(a.hora_inicio, a.hora_fim);
  await db.run(`INSERT INTO relatorios (vinculo_id, aula_id, professor_nome, aluno_nome, disciplina, data, hora_inicio, hora_fim, ch_minutos,
      assunto, valor_hora_responsavel, valor_hora_professor, valor_responsavel, valor_professor, tipo, situacao, enviado_em)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'falta', 'enviado', ?)`,
    v.id, a.id, a.professor_nome, a.aluno_nome, a.disciplina, a.data, a.hora_inicio, a.hora_fim, ch,
    'Aula cancelada fora do prazo, sem atestado médico (cobrada como aula dada)',
    v.valor_hora_responsavel, v.valor_hora_professor, U.valorPorCH(v.valor_hora_responsavel, ch), U.valorPorCH(v.valor_hora_professor, ch), U.agoraTexto());
  await db.run("UPDATE aulas SET cobranca = 'cobrada' WHERE id = ?", a.id);
  return true;
}

// Extrato do mês para o responsável: todas as aulas, com a situação e o valor cobrado
async function extratoResponsavel(responsavelId, mes) {
  const { inicio, fim } = U.mesDe(mes + '-01');
  const aulas = await listarAulas({ responsavelId, inicio, fim });
  const rels = await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos al ON al.id = v.aluno_id
    WHERE al.responsavel_id = ? AND r.situacao = 'enviado' AND substr(r.data,1,7) = ?`, responsavelId, mes);
  const porAula = new Map(rels.filter(r => r.aula_id).map(r => [r.aula_id, r]));
  const porId = new Map(rels.map(r => [r.id, r]));
  const semanaisUsados = new Set();
  const linhas = aulas.map(a => {
    const s = U.situacaoAula(a);
    let r = porAula.get(a.id);
    let situacao = s.texto;
    if (!r && a.rel_semanal_id && porId.has(a.rel_semanal_id)) {
      // Relatório semanal: o valor da semana aparece uma vez só (na primeira aula)
      if (semanaisUsados.has(a.rel_semanal_id)) return { data: a.data, hora_inicio: a.hora_inicio, hora_fim: a.hora_fim, aluno_nome: a.aluno_nome, disciplina: a.disciplina,
        professor_nome: a.professor_nome, situacao: 'Aula dada – incluída no relatório semanal', valor: 0, pago: !!porId.get(a.rel_semanal_id).pago_responsavel, cobrada: false };
      semanaisUsados.add(a.rel_semanal_id);
      r = porId.get(a.rel_semanal_id);
      situacao = `Aula dada – relatório semanal (CH da semana: ${U.fmtCH(r.ch_minutos)})`;
    }
    return { data: a.data, hora_inicio: a.hora_inicio, hora_fim: a.hora_fim, aluno_nome: a.aluno_nome, disciplina: a.disciplina,
      professor_nome: a.professor_nome, situacao, valor: s.cobrada && r ? r.valor_responsavel : 0, pago: r ? !!r.pago_responsavel : false, cobrada: s.cobrada && !!r };
  });
  // Relatórios lançados sem aula na agenda (antigos)
  for (const r of rels.filter(r => !r.aula_id && !semanaisUsados.has(r.id) && !aulas.some(a => a.rel_semanal_id === r.id))) {
    linhas.push({ data: r.data, hora_inicio: r.hora_inicio, hora_fim: r.hora_fim, aluno_nome: r.aluno_nome, disciplina: r.disciplina,
      professor_nome: r.professor_nome, situacao: 'Aula dada', valor: r.valor_responsavel, pago: !!r.pago_responsavel, cobrada: true });
  }
  linhas.sort((a, b) => (a.data + a.hora_inicio).localeCompare(b.data + b.hora_inicio));
  const cobrado = linhas.reduce((s, l) => s + l.valor, 0);
  const pago = linhas.filter(l => l.pago).reduce((s, l) => s + l.valor, 0);
  return { linhas, cobrado, pago, aberto: cobrado - pago };
}

// Contracheque do professor (prestador de serviços) no mês
async function contracheque(professorId, mes) {
  const prof = await db.get('SELECT p.*, u.email, u.telefone FROM professores p JOIN users u ON u.id = p.user_id WHERE p.user_id = ?', professorId);
  const linhas = await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id
    WHERE v.professor_id = ? AND r.situacao = 'enviado' AND substr(r.data,1,7) = ? ORDER BY r.data, r.hora_inicio`, professorId, mes);
  const total = linhas.reduce((s, x) => s + x.valor_professor, 0);
  const pago = linhas.filter(x => x.pago_professor).reduce((s, x) => s + x.valor_professor, 0);
  const ch = linhas.reduce((s, x) => s + x.ch_minutos, 0);
  return { prof, linhas, total, pago, aPagar: total - pago, ch };
}

/**
 * Grade semanal de um aluno vista por um professor.
 * Aulas do próprio professor aparecem com detalhes; aulas com outros professores
 * aparecem apenas como "Indisponível" (sem revelar quem dá a aula).
 * As disponibilidades do professor aparecem como "Disponível" quando o aluno está livre.
 */
async function gradeAlunoParaProfessor(alunoId, professorId, inicioSemana) {
  const fim = U.addDays(inicioSemana, 6);
  const aulas = await listarAulas({ alunoId, inicio: inicioSemana, fim, incluirCanceladas: false });
  const disp = (await db.all('SELECT * FROM disponibilidades WHERE professor_id = ? ORDER BY hora_inicio', professorId));
  const minhas = await listarAulas({ professorId, inicio: inicioSemana, fim, incluirCanceladas: false });
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const data = U.addDays(inicioSemana, i);
    const dow = U.parseDate(data).getUTCDay();
    const doDia = aulas.filter(a => a.data === data);
    const itens = doDia.map(a => a.professor_id === professorId
      ? { tipo: 'minha', inicio: a.hora_inicio, fim: a.hora_fim, texto: `Sua aula – ${a.disciplina}`, status: a.status }
      : { tipo: 'indisponivel', inicio: a.hora_inicio, fim: a.hora_fim, texto: 'Indisponível' });
    // Disponível = horário que o professor informou, menos as aulas já marcadas (dele ou do aluno)
    const ocupados = [...doDia, ...minhas.filter(a => a.data === data)].map(a => [a.hora_inicio, a.hora_fim]);
    for (const d of disp.filter(d => d.dia_semana === dow)) {
      for (const [ini, fimL] of U.subtrairHorarios(d.hora_inicio, d.hora_fim, ocupados)) itens.push({ tipo: 'disponivel', inicio: ini, fim: fimL, texto: 'Disponível' });
    }
    itens.sort((a, b) => a.inicio.localeCompare(b.inicio));
    dias.push({ data, nome: U.DIAS[dow], itens });
  }
  return dias;
}

// Sugestão do cabeçalho "Aula 03 do mês 11" (contagem do mês para o mesmo aluno e professor)
async function sugerirRotulo(vinculoId, data) {
  const mes = data.slice(0, 7);
  const n = (await db.get("SELECT COUNT(*) n FROM relatorios WHERE vinculo_id = ? AND substr(data,1,7) = ?", vinculoId, mes)).n + 1;
  return `Aula ${U.pad(n)} do mês ${mes.slice(5, 7)}`;
}

module.exports = { aulasDoRelatorioSemanal, rotuloSemanal, itensSemanal, textoItens, lerItens, aulasDaSemanaSemRelatorio, salvarRelatorioSemanal, gradeDoDia, gradeAlunoParaProfessor, sugerirRotulo, listarAulas, obterAula, periodo, vinculosDoProfessor, salvarRelatorio, enviarRelatorio, prazoDaAula, prazosDasAulas, livresDaSemana, gerarAulasFixas, suspenderFixas, reativarFixas, confirmarFixas, listarFixas, cobrarFalta, extratoResponsavel, contracheque };
