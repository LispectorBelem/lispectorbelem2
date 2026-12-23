// Consultas e operações compartilhadas entre os portais
const { db } = require('./db');
const U = require('./util');

const SQL_AULAS = `
  SELECT a.*, v.disciplina, v.professor_id, v.aluno_id, v.relatorio_semanal,
         al.nome AS aluno_nome, al.responsavel_id,
         p.nome_completo AS professor_nome,
         COALESCE(a.rel_semanal_id, (SELECT r.id FROM relatorios r WHERE r.aula_id = a.id)) AS relatorio_id,
         (SELECT r.situacao FROM relatorios r WHERE r.id = COALESCE(a.rel_semanal_id, (SELECT r2.id FROM relatorios r2 WHERE r2.aula_id = a.id))) AS relatorio_situacao,
         (SELECT r.id FROM relatorios r WHERE r.cobra_aula_id = a.id) AS cobranca_id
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
  if (dados.remarcacao !== undefined) campos.remarcacao = dados.remarcacao || null;
  if (dados.reposicao !== undefined) campos.reposicao = dados.reposicao || null;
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
  const nums = Array.from({ length: n }, (_, i) => U.pad(antes + 1 + i));
  const lista = nums.length > 1 ? nums.slice(0, -1).join(', ') + ' e ' + nums[nums.length - 1] : nums[0];
  return `${n > 1 ? 'Aulas' : 'Aula'} ${lista} do mês ${mes.slice(5, 7)}`;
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
  if (dados.remarcacao !== undefined) campos.remarcacao = dados.remarcacao || null;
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
  const liberaEm = U.liberacaoAtraso(aula.data);
  return { prazo, texto: U.fmtInstante(prazo), vencido, liberacao, liberaEm, liberaTexto: U.fmtInstante(liberaEm),
    podeEntregar: !vencido || ref >= liberaEm || !!(liberacao && liberacao.situacao === 'aprovada') };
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
    const liberaEm = U.liberacaoAtraso(a.data);
    a.prazoInfo = { prazo, texto: U.fmtInstante(prazo), vencido, liberacao, liberaEm, liberaTexto: U.fmtInstante(liberaEm),
      podeEntregar: !vencido || ref >= liberaEm || !!(liberacao && liberacao.situacao === 'aprovada') };
  }
}

// Aulas com relatório não entregue depois do prazo (sem relatório ou só rascunho).
// semana = início da semana: limita às aulas daquela semana.
async function aulasAtrasadas(ref = U.agora(), semana = null) {
  const ini = semana || U.addDays(U.hoje(), -62), fim = semana ? U.addDays(semana, 6) : U.hoje();
  const aulas = await db.all(`${SQL_AULAS} WHERE a.data BETWEEN ? AND ? AND a.status <> 'cancelada'
    AND NOT EXISTS (SELECT 1 FROM relatorios r WHERE (r.id = a.rel_semanal_id OR r.aula_id = a.id) AND r.situacao <> 'rascunho')
    ORDER BY a.data, a.hora_inicio`, ini, fim);
  if (!aulas.length) return [];
  const sabs = [...new Set(aulas.map(a => U.sabadoDaSemana(a.data)))];
  const comAula = new Set((await db.all(`SELECT DISTINCT v.professor_id || '|' || a.data AS k FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id
    WHERE a.status <> 'cancelada' AND a.data IN (${sabs.map(() => '?').join(',')})`, ...sabs)).map(x => x.k));
  return aulas.filter(a => {
    a.prazo = U.prazoRelatorio(a.data, comAula.has(a.professor_id + '|' + U.sabadoDaSemana(a.data)));
    a.liberaEm = U.liberacaoAtraso(a.data);
    return ref > a.prazo;
  });
}

// Horários livres de verdade na semana: disponibilidade informada menos as aulas já agendadas
async function livresDaSemana(inicioSemana, professorId = null) {
  const fim = U.addDays(inicioSemana, 6);
  const todas = professorId
    ? await db.all('SELECT d.*, p.nome_completo FROM disponibilidades d JOIN professores p ON p.user_id = d.professor_id WHERE d.professor_id = ? ORDER BY d.hora_inicio', professorId)
    : await db.all('SELECT d.*, p.nome_completo FROM disponibilidades d JOIN professores p ON p.user_id = d.professor_id ORDER BY d.hora_inicio, p.nome_completo');
  const disp = todas.filter(d => d.tipo !== 'indisponivel');
  const indisp = todas.filter(d => d.tipo === 'indisponivel');
  const aulas = await listarAulas({ professorId, inicio: inicioSemana, fim, incluirCanceladas: false });
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const data = U.addDays(inicioSemana, i);
    const dow = U.parseDate(data).getUTCDay();
    const livres = [];
    for (const d of disp.filter(x => x.dia_semana === dow)) {
      const ocupados = [...aulas.filter(a => a.data === data && a.professor_id === d.professor_id).map(a => [a.hora_inicio, a.hora_fim]),
        ...indisp.filter(x => x.dia_semana === dow && x.professor_id === d.professor_id).map(x => [x.hora_inicio, x.hora_fim])];
      for (const [ini, f] of U.subtrairHorarios(d.hora_inicio, d.hora_fim, ocupados)) livres.push({ professor_id: d.professor_id, nome: d.nome_completo, inicio: ini, fim: f });
    }
    livres.sort((a, b) => a.inicio.localeCompare(b.inicio));
    const indisponiveis = indisp.filter(x => x.dia_semana === dow).map(x => ({ professor_id: x.professor_id, nome: x.nome_completo, inicio: x.hora_inicio, fim: x.hora_fim, bairro: x.bairro }));
    dias.push({ data, nome: U.DIAS[dow], livres, indisponiveis, aulas: aulas.filter(a => a.data === data) });
  }
  return dias;
}

// Grade de um dia: linhas = horários das aulas, colunas = professores.
// Cada célula: nome do aluno (aula marcada), 'VAGO' (professor disponível e livre) ou 'X' (não disponível/ocupado).
async function gradeDoDia(data, aulasDoDia, professorId = null) {
  const dow = U.parseDate(data).getUTCDay();
  const todas = await db.all(`SELECT d.professor_id, d.hora_inicio, d.hora_fim, d.tipo, d.bairro, p.nome_completo FROM disponibilidades d
    JOIN professores p ON p.user_id = d.professor_id WHERE d.dia_semana = ?${professorId ? ' AND d.professor_id = ?' : ''}`, ...(professorId ? [dow, professorId] : [dow]));
  const disp = todas.filter(d => d.tipo !== 'indisponivel');
  const indisp = todas.filter(d => d.tipo === 'indisponivel');
  const ativas = aulasDoDia.filter(a => a.data === data && a.status !== 'cancelada');
  const profs = new Map();
  for (const a of ativas) profs.set(a.professor_id, a.professor_nome);
  for (const d of todas) profs.set(d.professor_id, d.nome_completo);
  const colunas = [...profs].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  // linhas: horários das aulas e também os horários marcados como INDISPONÍVEL (para aparecer o bairro)
  const faixas = [...new Set([...ativas, ...indisp].map(a => a.hora_inicio + '|' + a.hora_fim))].sort();
  const linhas = faixas.map(f => {
    const [ini, fim] = f.split('|');
    const celulas = colunas.map(c => {
      const aqui = ativas.filter(a => a.professor_id === c.id && a.hora_inicio === ini && a.hora_fim === fim);
      if (aqui.length) return { tipo: 'aula', aulas: aqui };
      if (ativas.some(a => a.professor_id === c.id && a.hora_inicio < fim && a.hora_fim > ini)) return { tipo: 'ocupado' };
      const ind = indisp.find(d => d.professor_id === c.id && d.hora_inicio < fim && d.hora_fim > ini);
      if (ind) return { tipo: 'indisp', bairro: ind.bairro };
      const disponivel = disp.some(d => d.professor_id === c.id && d.hora_inicio <= ini && d.hora_fim >= fim);
      return { tipo: disponivel ? 'vago' : 'indisp' };
    });
    return { ini, fim, celulas };
  });
  return { colunas, linhas };
}

// Confere se uma aula pode ser marcada nas datas pedidas (no máximo 2 consultas ao banco):
// 1) sem choque de horário: nem o aluno nem o professor podem ter outra aula que se sobreponha;
// 2) dentro da disponibilidade do professor e fora dos horários que ele marcou como indisponível.
// Devolve o texto do problema, ou null se estiver tudo certo.
async function checarHorario({ professorId, alunoId, datas, ini, fim, ignorarAulaId = 0, disponibilidade = true }) {
  if (!datas.length) return null;
  const choques = await db.all(`${SQL_AULAS} WHERE a.status <> 'cancelada' AND a.id <> ? AND a.hora_inicio < ? AND a.hora_fim > ?
    AND (v.aluno_id = ? OR v.professor_id = ?) AND a.data IN (${datas.map(() => '?').join(',')}) ORDER BY a.data, a.hora_inicio LIMIT 1`,
    ignorarAulaId || 0, fim, ini, alunoId, professorId, ...datas);
  if (choques.length) {
    const c = choques[0];
    const quando = `${U.diaSemana(c.data).toLowerCase()} ${U.fmtData(c.data)}, das ${U.fmtHora(c.hora_inicio)} às ${U.fmtHora(c.hora_fim)}`;
    if (c.aluno_id === Number(alunoId) && c.professor_id === Number(professorId) && c.hora_inicio === ini && c.hora_fim === fim) return `Aula duplicada: ${c.aluno_nome} já tem aula com ${c.professor_nome} na ${quando}.`;
    return c.aluno_id === Number(alunoId)
      ? `Choque de horário: ${c.aluno_nome} já tem aula de ${c.disciplina} com ${c.professor_nome} na ${quando}. Escolha um horário antes ou depois.`
      : `Choque de horário: ${c.professor_nome} já tem aula com ${c.aluno_nome} na ${quando}. Escolha um horário antes ou depois.`;
  }
  if (!disponibilidade) return null;
  const disp = await db.all('SELECT d.*, p.nome_completo FROM disponibilidades d JOIN professores p ON p.user_id = d.professor_id WHERE d.professor_id = ?', professorId);
  for (const data of datas) {
    const dow = U.parseDate(data).getUTCDay();
    const doDia = disp.filter(d => d.dia_semana === dow);
    const ind = doDia.find(d => d.tipo === 'indisponivel' && d.hora_inicio < fim && d.hora_fim > ini);
    const nome = (disp[0] && disp[0].nome_completo) || 'O professor';
    if (ind) return `${nome} está INDISPONÍVEL na ${U.DIAS[dow].toLowerCase()} das ${U.fmtHora(ind.hora_inicio)} às ${U.fmtHora(ind.hora_fim)}${ind.bairro ? ` (bairro ${ind.bairro})` : ''}. A aula não pode ser marcada nesse horário.`;
    const livres = doDia.filter(d => d.tipo !== 'indisponivel');
    if (!livres.some(d => d.hora_inicio <= ini && d.hora_fim >= fim)) {
      if (!disp.length) return 'Este professor ainda não informou a disponibilidade. Peça para ele preencher em "Disponibilidade" antes de marcar a aula.';
      return livres.length
        ? `Fora da disponibilidade: na ${U.DIAS[dow].toLowerCase()} ${nome} está disponível só ${livres.map(d => `das ${U.fmtHora(d.hora_inicio)} às ${U.fmtHora(d.hora_fim)}`).join(', ')}.`
        : `Fora da disponibilidade: ${nome} não informou horário disponível na ${U.DIAS[dow].toLowerCase()}.`;
    }
  }
  return null;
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
  return db.all(`SELECT f.*, v.disciplina, v.aluno_id, v.professor_id, al.nome AS aluno_nome, p.nome_completo AS professor_nome
    FROM fixas f JOIN vinculos v ON v.id = f.vinculo_id JOIN alunos al ON al.id = v.aluno_id JOIN professores p ON p.user_id = v.professor_id
    ${cond.length ? 'WHERE ' + cond.join(' AND ') : ''} ORDER BY f.ativa DESC, f.dia_semana, f.hora_inicio`, ...args);
}

// Professor confirma o envio do relatório revisado à coordenação
async function enviarRelatorio(rel, atrasado = false) {
  // Com adicional de tempo (reposição), espera a coordenação aprovar a CH antes de valer
  const comReposicao = !!String(rel.reposicao || '').trim();
  const sit = comReposicao ? 'aguardando' : 'enviado';
  // Entregue com atraso: o valor do professor fica retido até o dia 10 do mês seguinte
  await db.run(`UPDATE relatorios SET situacao = ?, enviado_em = ?, atrasado = ?, retido = ?, liberado_em = ?, reposicao_situacao = ?, reposicao_resposta = NULL
    WHERE id = ? AND situacao = 'rascunho'`, sit, U.agoraTexto(), atrasado ? 1 : 0, atrasado ? 1 : 0, atrasado ? liberacaoDoRetido(rel.data) : null,
    comReposicao ? 'pendente' : null, rel.id);
  await transferirCobranca(rel);
  if (!comReposicao) await relatorioValendo(rel);
  return sit;
}
// Dia 10 do mês seguinte ao da aula. Se a entrega foi muito depois, conta a partir do mês anterior à entrega
// (assim o valor nunca cai num contracheque que já fechou).
function liberacaoDoRetido(dataAula) {
  const mesAula = dataAula.slice(0, 7), mesHoje = U.hoje().slice(0, 7);
  const base = mesHoje > U.somarMes(mesAula, 1) ? U.somarMes(mesHoje, -1) : mesAula;
  return U.dataLiberacaoRetido(base + '-01');
}
// Relatório passou a valer: aulas ficam "realizada" e a aula avulsa sai da lista do professor
async function relatorioValendo(rel) {
  if (rel.semanal) await db.run("UPDATE aulas SET status = 'realizada' WHERE rel_semanal_id = ? AND status <> 'cancelada'", rel.id);
  else if (rel.aula_id) await db.run("UPDATE aulas SET status = 'realizada' WHERE id = ?", rel.aula_id);
  await db.run('UPDATE vinculos SET encerrado = 1 WHERE id = ? AND avulsa = 1', rel.vinculo_id);
}
// Se a coordenação já tinha cobrado a aula dos pais (relatório atrasado), o pagamento passa para o relatório
async function transferirCobranca(rel) {
  const ids = rel.semanal ? (await db.all('SELECT id FROM aulas WHERE rel_semanal_id = ?', rel.id)).map(a => a.id) : (rel.aula_id ? [rel.aula_id] : []);
  if (!ids.length) return;
  const cobs = await db.all(`SELECT * FROM relatorios WHERE tipo = 'atraso' AND cobra_aula_id IN (${ids.map(() => '?').join(',')})`, ...ids);
  if (!cobs.length) return;
  const pago = cobs.every(c => c.pago_responsavel);
  const quando = pago ? cobs.map(c => c.pago_responsavel_em || '').sort().pop() || null : null;
  await db.batch([
    ['UPDATE relatorios SET pago_responsavel = ?, pago_responsavel_em = ?, forma_pagamento = ? WHERE id = ?', pago ? 1 : 0, quando, pago ? cobs[0].forma_pagamento : null, rel.id],
    [`DELETE FROM relatorios WHERE id IN (${cobs.map(() => '?').join(',')})`, ...cobs.map(c => c.id)],
  ]);
}
// Relatório não entregue no prazo: a coordenação marca a aula como realizada e o valor
// já vai para o extrato dos pais. O professor só recebe depois de entregar (valor retido).
async function cobrarAtraso(aulaId) {
  const a = await obterAula(aulaId);
  if (!a || a.status === 'cancelada' || a.relatorio_id || a.cobranca_id) return false;
  const v = await db.get('SELECT * FROM vinculos WHERE id = ?', a.vinculo_id);
  const ch = U.chMinutos(a.hora_inicio, a.hora_fim);
  await db.run(`INSERT INTO relatorios (vinculo_id, aula_id, cobra_aula_id, professor_nome, aluno_nome, disciplina, data, hora_inicio, hora_fim, ch_minutos,
      assunto, valor_hora_responsavel, valor_hora_professor, valor_responsavel, valor_professor, tipo, situacao, enviado_em)
    VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'atraso', 'enviado', ?)`,
    v.id, a.id, a.professor_nome, a.aluno_nome, a.disciplina, a.data, a.hora_inicio, a.hora_fim, ch,
    'Aula dada (relatório do professor ainda não entregue)', v.valor_hora_responsavel, v.valor_hora_professor, U.valorPorCH(v.valor_hora_responsavel, ch), U.agoraTexto());
  await db.run("UPDATE aulas SET status = 'realizada' WHERE id = ?", a.id);
  return true;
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
    WHERE al.responsavel_id = ? AND r.situacao = 'enviado' AND r.fora_extrato = 0 AND substr(r.data,1,7) = ?`, responsavelId, mes);
  const porAula = new Map(rels.filter(r => r.aula_id || r.cobra_aula_id).map(r => [r.aula_id || r.cobra_aula_id, r]));
  const porId = new Map(rels.map(r => [r.id, r]));
  const semanaisUsados = new Set();
  const linhas = aulas.map(a => {
    const s = U.situacaoAula(a);
    let r = porAula.get(a.id);
    let situacao = s.texto;
    if (!r && a.rel_semanal_id && porId.has(a.rel_semanal_id)) {
      // Relatório semanal: o valor da semana aparece uma vez só (na primeira aula)
      if (semanaisUsados.has(a.rel_semanal_id)) return { data: a.data, hora_inicio: a.hora_inicio, hora_fim: a.hora_fim, aluno_nome: a.aluno_nome, disciplina: a.disciplina,
        professor_nome: a.professor_nome, situacao: 'Aula dada – incluída no relatório semanal', valor: 0, pago: !!porId.get(a.rel_semanal_id).pago_responsavel, cobrada: false, rel_id: null };
      semanaisUsados.add(a.rel_semanal_id);
      r = porId.get(a.rel_semanal_id);
      situacao = `Aula dada – relatório semanal (CH da semana: ${U.fmtCH(r.ch_minutos)})`;
    }
    const cobradaAdm = r && r.tipo === 'atraso';
    if (cobradaAdm) situacao = 'Aula dada';
    const cobrada = (s.cobrada || cobradaAdm) && !!r;
    return { data: a.data, hora_inicio: a.hora_inicio, hora_fim: a.hora_fim, aluno_nome: a.aluno_nome, disciplina: a.disciplina,
      professor_nome: a.professor_nome, situacao, valor: cobrada ? r.valor_responsavel : 0, pago: r ? !!r.pago_responsavel : false, cobrada, rel_id: cobrada ? r.id : null, ch: r ? r.ch_minutos : 0, vinculo_id: r ? r.vinculo_id : null };
  });
  // Relatórios lançados sem aula na agenda (antigos)
  for (const r of rels.filter(r => !r.aula_id && !r.cobra_aula_id && !semanaisUsados.has(r.id) && !aulas.some(a => a.rel_semanal_id === r.id))) {
    linhas.push({ data: r.data, hora_inicio: r.hora_inicio, hora_fim: r.hora_fim, aluno_nome: r.aluno_nome, disciplina: r.disciplina,
      professor_nome: r.professor_nome, situacao: 'Aula dada', valor: r.valor_responsavel, pago: !!r.pago_responsavel, cobrada: true, rel_id: r.id, ch: r.ch_minutos, vinculo_id: r.vinculo_id });
  }
  linhas.sort((a, b) => (a.data + a.hora_inicio).localeCompare(b.data + b.hora_inicio));
  const cobrado = linhas.reduce((s, l) => s + l.valor, 0);
  const pagoMarcado = linhas.filter(l => l.pago).reduce((s, l) => s + l.valor, 0);
  // Pagamentos registrados (parciais ou totais) do mês de referência
  const pagamentos = await db.all('SELECT * FROM pagamentos_resp WHERE responsavel_id = ? AND mes = ? ORDER BY data, id', responsavelId, mes);
  const recebido = pagamentos.reduce((s, p) => s + p.valor, 0);
  const pago = Math.round((pagoMarcado + recebido) * 100) / 100;
  const saldo = Math.round((cobrado - pago) * 100) / 100;
  return { linhas, cobrado, pago, pagoMarcado, pagamentos, recebido, aberto: Math.max(0, saldo), credito: Math.max(0, -saldo) };
}

// Quanto cada responsável ainda deve (todas as aulas valendo, menos o que foi pago).
// Usado nas listas para o valor "Em aberto" ser sempre o mesmo do extrato.
const SQL_DEVENDO = `MAX(0, COALESCE((SELECT SUM(r.valor_responsavel) FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos al ON al.id = v.aluno_id
    WHERE al.responsavel_id = u.id AND r.situacao = 'enviado' AND r.fora_extrato = 0 AND r.pago_responsavel = 0), 0)
  - COALESCE((SELECT SUM(p.valor) FROM pagamentos_resp p WHERE p.responsavel_id = u.id), 0))`;
async function totalAReceber() {
  const r = await db.get(`SELECT COALESCE(SUM(${SQL_DEVENDO}), 0) AS n FROM users u WHERE u.role = 'responsavel'`);
  return Math.round(r.n * 100) / 100;
}

// Contracheque do professor (prestador de serviços) no mês.
// Valor do mês − valor retido do mês (relatórios entregues com atraso) + retido do mês anterior liberado − adiantamentos.
async function contracheque(professorId, mes) {
  const prof = await db.get('SELECT p.*, u.email, u.telefone FROM professores p JOIN users u ON u.id = p.user_id WHERE p.user_id = ?', professorId);
  const linhas = await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id
    WHERE v.professor_id = ? AND r.situacao = 'enviado' AND r.fora_contracheque = 0 AND r.tipo <> 'atraso' AND substr(r.data,1,7) = ? ORDER BY r.data, r.hora_inicio`, professorId, mes);
  const liberadas = await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id
    WHERE v.professor_id = ? AND r.situacao = 'enviado' AND r.fora_contracheque = 0 AND r.retido = 1 AND substr(r.liberado_em,1,7) = ? AND substr(r.data,1,7) < ?
    ORDER BY r.data`, professorId, mes, mes);
  const adiantamentos = await db.all('SELECT * FROM adiantamentos WHERE professor_id = ? AND substr(data,1,7) = ? ORDER BY data, id', professorId, mes);
  const total = linhas.reduce((s, x) => s + x.valor_professor, 0);
  const retidas = linhas.filter(x => x.retido);
  const retido = retidas.reduce((s, x) => s + x.valor_professor, 0);
  const liberado = liberadas.reduce((s, x) => s + x.valor_professor, 0);
  const adiantado = adiantamentos.reduce((s, x) => s + x.valor, 0);
  const liquido = total - retido + liberado - adiantado;
  const pago = [...linhas.filter(x => !x.retido), ...liberadas].filter(x => x.pago_professor).reduce((s, x) => s + x.valor_professor, 0);
  const ch = linhas.reduce((s, x) => s + x.ch_minutos, 0);
  return { prof, linhas, liberadas, adiantamentos, total, retido, liberado, adiantado, liquido, pago, aPagar: Math.max(0, liquido - pago), ch };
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
  const todasDisp = (await db.all('SELECT * FROM disponibilidades WHERE professor_id = ? ORDER BY hora_inicio', professorId));
  const disp = todasDisp.filter(d => d.tipo !== 'indisponivel');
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
    const ocupados = [...[...doDia, ...minhas.filter(a => a.data === data)].map(a => [a.hora_inicio, a.hora_fim]),
      ...todasDisp.filter(d => d.tipo === 'indisponivel' && d.dia_semana === dow).map(d => [d.hora_inicio, d.hora_fim])];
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

module.exports = { SQL_DEVENDO, totalAReceber, aulasAtrasadas, cobrarAtraso, relatorioValendo, checarHorario, aulasDoRelatorioSemanal, rotuloSemanal, itensSemanal, textoItens, lerItens, aulasDaSemanaSemRelatorio, salvarRelatorioSemanal, gradeDoDia, gradeAlunoParaProfessor, sugerirRotulo, listarAulas, obterAula, periodo, vinculosDoProfessor, salvarRelatorio, enviarRelatorio, prazoDaAula, prazosDasAulas, livresDaSemana, gerarAulasFixas, suspenderFixas, reativarFixas, confirmarFixas, listarFixas, cobrarFalta, extratoResponsavel, contracheque };
