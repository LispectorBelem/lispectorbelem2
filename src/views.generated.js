// Arquivo gerado por scripts/build-views.js. Não edite: altere views/*.ejs e rode npm run build.
/* eslint-disable */
module.exports = {
  "admin/agenda": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  professorId = __locals.professorId,
  professorI = __locals.professorI,
  per = __locals.per,
  I = __locals.I,
  U = __locals.U,
  professores = __locals.professores,
  aulas = __locals.aulas,
  vinculos = __locals.vinculos,
  csrf = __locals.csrf,
  alunos = __locals.alunos,
  fixas = __locals.fixas,
  f = __locals.f,
  voltarPar = __locals.voltarPar,
  mostrarAlun = __locals.mostrarAlun,
  grade = __locals.grade,
  dat = __locals.dat,
  se = __locals.se,
  inici = __locals.inici,
  fi = __locals.fi,
  subtitul = __locals.subtitul,
  mostr = __locals.mostr,
  semNa = __locals.semNa,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  volta = __locals.volta;
    ; __append( include('../partials/topo', { titulo: 'Agenda' }) )
    ; __append("\n")
    ;  const extra = professorId ? '&professor=' + professorId : ''; const aqui = '/adm/agenda?modo=' + per.modo + '&ref=' + per.ref + extra; 
    ; __append("\n<div class=\"cab\">\n  <div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('agenda', 26) )
    ; __append("</span><div><h1>Agenda de aulas</h1><small>")
    ; __append(escapeFn( per.modo === 'mes' ? U.fmtMes(per.inicio.slice(0, 7)) : per.modo === 'dia' ? U.diaSemana(per.inicio) + ', ' + U.fmtData(per.inicio) : 'Semana de ' + U.fmtData(per.inicio) + ' a ' + U.fmtData(per.fim) ))
    ; __append("</small></div></div>\n  <a class=\"btn btn-ver\" href=\"#nova-aula\" onclick=\"var d=document.getElementById('nova-aula');d.open=true;d.scrollIntoView({behavior:'smooth'});return false\">")
    ; __append( I('mais', 20) )
    ; __append(" Nova aula</a>\n</div>\n")
    ; __append( include('../partials/periodo', { per, extra }) )
    ; __append("\n<form method=\"get\" class=\"acoes\" style=\"margin-bottom:14px\">\n  <input type=\"hidden\" name=\"modo\" value=\"")
    ; __append(escapeFn( per.modo ))
    ; __append("\"><input type=\"hidden\" name=\"ref\" value=\"")
    ; __append(escapeFn( per.ref ))
    ; __append("\">\n  <select name=\"professor\" onchange=\"this.form.submit()\" style=\"max-width:320px\"><option value=\"\">Todos os professores</option>\n    ")
    ;  for (const p of professores) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\" ")
    ; __append(escapeFn( professorId === p.id ? 'selected' : '' ))
    ; __append(">")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</option>")
    ;  } 
    ; __append("</select>\n</form>\n<details class=\"cartao\" id=\"nova-aula\" ")
    ; __append(escapeFn( !aulas.length ? 'open' : '' ))
    ; __append(">\n  <summary><strong>+ Agendar aula</strong></summary>\n  <script>if (location.hash === '#nova-aula') document.getElementById('nova-aula').open = true;</script>\n  ")
    ;  if (!vinculos.length) { 
    ; __append("<p class=\"aviso aviso-info\" style=\"margin-top:12px\">Primeiro vincule um professor a um aluno (na ficha do aluno).</p>")
    ;  } else { 
    ; __append("\n  <form method=\"post\" action=\"/adm/aulas\" style=\"margin-top:12px\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <label>Aluno – professor – disciplina<select name=\"vinculo_id\" id=\"vinc\" required><option value=\"\">Escolha…</option>\n      <option value=\"avulsa\">➕ AULA AVULSA (escolher aluno e professor só para esta aula)</option>\n      ")
    ;  for (const v of vinculos) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( v.id ))
    ; __append("\">")
    ; __append(escapeFn( v.aluno_nome ))
    ; __append(" – ")
    ; __append(escapeFn( v.professor_nome ))
    ; __append(" – ")
    ; __append(escapeFn( v.disciplina ))
    ; __append(escapeFn( v.avulsa ? ' (avulsa)' : '' ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n    <div id=\"caixa-avulsa\" class=\"cartao\" style=\"background:#fffaf0;display:none\">\n      <p class=\"dica\" style=\"margin-top:0\">Aula avulsa: o professor fica com o aluno só para esta aula. Depois que ele entregar o relatório, o aluno sai da lista dele.</p>\n      <div class=\"linha\">\n        <label>Aluno<select name=\"av_aluno_id\"><option value=\"\">Escolha…</option>")
    ;  for (const a of alunos) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( a.nome ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n        <label>Professor<select name=\"av_professor_id\"><option value=\"\">Escolha…</option>")
    ;  for (const p of professores) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\">")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n        <label>Disciplina<input name=\"av_disciplina\"></label>\n      </div>\n      <div class=\"linha\">\n        <label>Responsável paga (R$/h)<input name=\"av_valor_responsavel\" inputmode=\"decimal\"></label>\n        <label>Professor recebe (R$/h)<input name=\"av_valor_professor\" inputmode=\"decimal\"></label>\n      </div>\n    </div>\n    <div class=\"linha\">\n      <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( per.ref ))
    ; __append("\" required></label>\n      <label>Início<input type=\"time\" name=\"hora_inicio\" required></label>\n      <label>Fim<input type=\"time\" name=\"hora_fim\" required></label>\n      <label>Repetir por (semanas)<input type=\"number\" name=\"repetir\" min=\"1\" max=\"52\" value=\"1\"></label>\n      <label>Situação<select name=\"status\"><option value=\"nao_confirmada\">Não confirmada</option><option value=\"confirmada\">Confirmada</option></select></label>\n    </div>\n    <label>Observação<input name=\"observacao\"></label>\n    <label class=\"check\" style=\"display:flex;gap:8px;align-items:center;font-weight:600\"><input type=\"checkbox\" name=\"fixa\" value=\"1\" style=\"width:auto\">\n      Aula fixa: repetir toda semana neste mesmo dia e horário, sem data para acabar (você suspende quando quiser)</label>\n    <p class=\"dica\">A aula só é marcada se o horário estiver dentro da disponibilidade do professor e se nem o aluno nem o professor tiverem outra aula no mesmo horário.</p>\n    <button class=\"btn btn-pri\">Agendar</button>\n  </form>\n  <script>\n    (function () {\n      const s = document.getElementById('vinc'), c = document.getElementById('caixa-avulsa');\n      const f = () => { const av = s.value === 'avulsa'; c.style.display = av ? '' : 'none'; c.querySelectorAll('select,input[name=av_disciplina]').forEach(e => { e.required = av; }); };\n      s.addEventListener('change', f); f();\n    })();\n  </script>\n  ")
    ;  } 
    ; __append("\n</details>\n<details class=\"cartao\" ")
    ; __append(escapeFn( fixas.some(f => f.ativa && !f.confirmada) ? 'open' : '' ))
    ; __append(">\n  <summary><strong>Aulas fixas (")
    ; __append(escapeFn( fixas.filter(f => f.ativa).length ))
    ; __append(" ativas)</strong></summary>\n  <p class=\"dica\">Aulas fixas se renovam sozinhas toda semana (a agenda sempre mostra as próximas 8 semanas). Para parar, clique em Suspender.</p>\n  ")
    ; __append( include('../partials/fixas', { fixas, voltarPara: aqui, mostrarAluno: true }) )
    ; __append("\n</details>\n")
    ;  if (grade) { 
    ; __append( include('../partials/planilha-dia', { grade, data: per.inicio }) )
    ; __append("<h2>Alunos do dia</h2>")
    ;  } 
    ; __append("\n")
    ;  if (per.modo === 'semana' && aulas.length) { 
    ; __append( include('../partials/planilha', { aulas, sem: { inicio: per.inicio, fim: per.fim }, titulo: 'Agenda semanal', subtitulo: professorId ? (professores.find(p => p.id === professorId) || {}).nome_completo : 'Todos os professores', mostra: 'ambos', semNav: true }) )
    ; __append("<h2>Aulas da semana: confirmar, cancelar, remarcar</h2>")
    ;  } 
    ; __append("\n<div class=\"cartao\">\n")
    ;  if (!aulas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula neste período.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Data</th><th>Horário</th><th>Professor</th><th>Aluno</th><th>Disciplina</th><th>Situação</th><th>Ações</th></tr>\n  ")
    ;  for (const a of aulas) { 
    ; __append("\n    <tr>\n      <td>")
    ; __append(escapeFn( U.diaSemana(a.data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("</td>\n      <td>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.disciplina ))
    ;  if (a.fixa_id) { 
    ; __append(" <span class=\"tag tag-realizada\" style=\"font-size:.7rem\">fixa</span>")
    ;  } 
    ;  if (a.observacao) { 
    ; __append("<br><small>")
    ; __append(escapeFn( a.observacao ))
    ; __append("</small>")
    ;  } 
    ; __append("\n        ")
    ;  if (a.recusada_em && a.status !== 'cancelada') { 
    ; __append("<br><span class=\"tag tag-aberto\" style=\"background:#fde8e8;color:var(--vermelho)\">Recusada pelo professor</span>")
    ;  if (a.recusa_motivo) { 
    ; __append("<br><small>Motivo: ")
    ; __append(escapeFn( a.recusa_motivo ))
    ; __append("</small>")
    ;  } 
    ; __append("\n        ")
    ;  } else if (a.ciente_em) { 
    ; __append("<br><small style=\"color:var(--ok)\">✓ Professor ciente</small>")
    ;  } 
    ; __append("</td>\n      <td>")
    ; __append( include('../partials/status', { s: a.status }) )
    ; __append("</td>\n      <td><div class=\"acoes\">\n        ")
    ;  for (const [st, rot] of [['confirmada','Confirmar'],['nao_confirmada','Desconfirmar'],['cancelada','Cancelar'],['realizada','Realizada']]) { if (st === a.status) continue; if (st === 'nao_confirmada' && a.status !== 'confirmada') continue; 
    ; __append("\n          <form method=\"post\" action=\"/adm/aulas/")
    ; __append(escapeFn( a.id ))
    ; __append("/status\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"status\" value=\"")
    ; __append(escapeFn( st ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( aqui ))
    ; __append("\"><button class=\"btn btn-peq ")
    ; __append(escapeFn( st === 'cancelada' ? 'btn-perigo' : '' ))
    ; __append("\">")
    ; __append(escapeFn( rot ))
    ; __append("</button></form>\n        ")
    ;  } 
    ; __append("\n        ")
    ;  if (a.status === 'confirmada' || a.status === 'nao_confirmada') { 
    ; __append("\n          <form method=\"post\" action=\"/adm/aulas/")
    ; __append(escapeFn( a.id ))
    ; __append("/status\" onsubmit=\"return confirm('Registrar cancelamento pelos pais FORA do prazo? Sem atestado, a aula será cobrada.')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"status\" value=\"cancelada_fora\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( aqui ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Cancelada fora do prazo</button></form>\n        ")
    ;  } 
    ; __append("\n        ")
    ;  if (a.status === 'cancelada' && a.fora_prazo) { 
    ; __append("<small>")
    ; __append(escapeFn( a.cobranca === 'cobrada' ? 'Fora do prazo: cobrada' : a.cobranca === 'abonada' ? 'Fora do prazo: atestado aceito' : 'Fora do prazo: decidir em Cancelamentos' ))
    ; __append("</small>")
    ;  } 
    ; __append("\n        ")
    ;  if (a.relatorio_id && a.relatorio_situacao === 'enviado') { 
    ; __append("<a class=\"btn btn-peq\" href=\"/relatorios/")
    ; __append(escapeFn( a.relatorio_id ))
    ; __append("\">Relatório</a>")
    ;  } 
    ; __append("\n        <details><summary class=\"btn btn-peq\">Remarcar</summary>\n          <form method=\"post\" action=\"/adm/aulas/")
    ; __append(escapeFn( a.id ))
    ; __append("\" style=\"margin-top:6px;min-width:220px\">\n            <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( aqui ))
    ; __append("\">\n            <input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( a.data ))
    ; __append("\" required><div class=\"linha\"><input type=\"time\" name=\"hora_inicio\" value=\"")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("\" required><input type=\"time\" name=\"hora_fim\" value=\"")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("\" required></div>\n            <input name=\"observacao\" value=\"")
    ; __append(escapeFn( a.observacao || '' ))
    ; __append("\" placeholder=\"Observação\"><button class=\"btn btn-peq btn-pri\" style=\"margin-top:6px\">Salvar</button>\n          </form></details>\n        ")
    ; __append( include('../partials/excluir', { tipo: 'aula', id: a.id, aviso: 'Excluir esta aula da agenda?', voltar: aqui }) )
    ; __append("\n      </div></td>\n    </tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/aluno-form": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  a = __locals.a,
  erro = __locals.erro,
  fixas = __locals.fixas,
  f = __locals.f,
  csrf = __locals.csrf,
  voltarPar = __locals.voltarPar,
  mostrarAlun = __locals.mostrarAlun,
  aulasSemana = __locals.aulasSemana,
  aula = __locals.aula,
  sem = __locals.sem,
  subtitul = __locals.subtitul,
  mostr = __locals.mostr,
  navBas = __locals.navBas,
  responsaveis = __locals.responsaveis,
  vinculos = __locals.vinculos,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  rotul = __locals.rotul,
  professores = __locals.professores;
    ; __append( include('../partials/topo', { titulo: 'Aluno' }) )
    ; __append("\n")
    ;  const editando = !!a.id; 
    ; __append("\n<div class=\"cab\"><h1>")
    ; __append(escapeFn( editando ? a.nome : 'Cadastrar aluno' ))
    ; __append("</h1><a class=\"btn\" href=\"/adm/alunos\">Voltar</a></div>\n")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n")
    ;  if (editando && typeof fixas !== 'undefined') { 
    ; __append("\n<div class=\"cartao\">\n  <div class=\"cab\"><h2 style=\"margin:0\">Aulas fixas do aluno</h2>\n    ")
    ;  if (fixas.length) { 
    ; __append("<div class=\"acoes\">\n      ")
    ;  if (fixas.some(f => f.ativa && !f.confirmada)) { 
    ; __append("<form method=\"post\" action=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("/fixas/confirmar\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-pri\">Confirmar todas</button></form>")
    ;  } 
    ; __append("\n      ")
    ;  if (fixas.some(f => f.ativa)) { 
    ; __append("<form method=\"post\" action=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("/fixas/suspender\" onsubmit=\"return confirm('Suspender TODAS as aulas fixas deste aluno? As próximas aulas serão canceladas.')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Suspender todas</button></form>")
    ;  } 
    ; __append("\n      ")
    ;  if (fixas.some(f => !f.ativa)) { 
    ; __append("<form method=\"post\" action=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("/fixas/reativar\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq\">Reativar todas</button></form>")
    ;  } 
    ; __append("\n    </div>")
    ;  } 
    ; __append("</div>\n  ")
    ; __append( include('../partials/fixas', { fixas, voltarPara: '/adm/alunos/' + a.id, mostrarAluno: false }) )
    ; __append("\n  <p class=\"dica\">Para criar uma aula fixa, use a Agenda e marque \"Aula fixa\".</p>\n</div>\n")
    ;  } 
    ; __append("\n")
    ;  if (editando && typeof aulasSemana !== 'undefined') { 
    ; __append( include('../partials/planilha', { aulas: aulasSemana, sem, titulo: 'Agenda semanal do aluno', subtitulo: a.nome, mostra: 'professor', navBase: '?' }) )
    ;  } 
    ; __append("\n<div class=\"dois\">\n<form method=\"post\" action=\"/adm/alunos/")
    ; __append(escapeFn( editando ? a.id : 'novo' ))
    ; __append("\" class=\"cartao\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <h2 style=\"margin-top:0\">DADOS DO ALUNO</h2>\n  <label>Conta do responsável\n    <select name=\"responsavel_id\" required><option value=\"\">Escolha…</option>\n      ")
    ;  for (const r of responsaveis) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( r.id ))
    ; __append("\" ")
    ; __append(escapeFn( Number(a.responsavel_id) === r.id ? 'selected' : '' ))
    ; __append(">")
    ; __append(escapeFn( r.nome ))
    ; __append("</option>")
    ;  } 
    ; __append("\n    </select></label>\n  <label>Nome do responsável<input name=\"nome_responsavel\" value=\"")
    ; __append(escapeFn( a.nome_responsavel || '' ))
    ; __append("\" required></label>\n  <label>Nome do aluno<input name=\"nome\" value=\"")
    ; __append(escapeFn( a.nome || '' ))
    ; __append("\" required></label>\n  <div class=\"linha\"><label>Escola<input name=\"escola\" value=\"")
    ; __append(escapeFn( a.escola || '' ))
    ; __append("\"></label><label>Ano/Série<input name=\"ano_serie\" value=\"")
    ; __append(escapeFn( a.ano_serie || '' ))
    ; __append("\"></label></div>\n  <label>Endereço<input name=\"endereco\" value=\"")
    ; __append(escapeFn( a.endereco || '' ))
    ; __append("\"></label>\n  <label>Disciplinas<input name=\"disciplinas\" value=\"")
    ; __append(escapeFn( a.disciplinas || '' ))
    ; __append("\"></label>\n  <fieldset><legend>Aluno neurodivergente</legend><div class=\"opcoes\">\n    <label><input type=\"radio\" name=\"neurodivergente\" value=\"1\" ")
    ; __append(escapeFn( Number(a.neurodivergente) ? 'checked' : '' ))
    ; __append(">Sim</label>\n    <label><input type=\"radio\" name=\"neurodivergente\" value=\"0\" ")
    ; __append(escapeFn( !Number(a.neurodivergente) ? 'checked' : '' ))
    ; __append(">Não</label></div></fieldset>\n  <button class=\"btn btn-pri\">Salvar</button>\n</form>\n")
    ;  if (editando) { 
    ; __append("\n<div>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Professores e valores</h2>\n    <p class=\"dica\">Valor por hora cobrado do responsável e repassado ao professor. Cada relatório calcula: valor/hora × CH.</p>\n    ")
    ;  for (const v of vinculos) { 
    ; __append("\n      <form method=\"post\" action=\"/adm/vinculos/")
    ; __append(escapeFn( v.id ))
    ; __append("\" class=\"linha\" style=\"align-items:end;border-bottom:1px solid var(--borda);padding-bottom:8px;margin-bottom:8px\">\n        <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n        <label>")
    ; __append(escapeFn( v.professor_nome ))
    ; __append("<input name=\"disciplina\" value=\"")
    ; __append(escapeFn( v.disciplina ))
    ; __append("\"></label>\n        <label>Responsável paga (R$/h)<input name=\"valor_hora_responsavel\" inputmode=\"decimal\" value=\"")
    ; __append(escapeFn( v.valor_hora_responsavel ))
    ; __append("\"></label>\n        <label>Professor recebe (R$/h)<input name=\"valor_hora_professor\" inputmode=\"decimal\" value=\"")
    ; __append(escapeFn( v.valor_hora_professor ))
    ; __append("\"></label>\n        <label class=\"check\" style=\"display:flex;gap:6px;align-items:center;font-weight:600\"><input type=\"checkbox\" name=\"relatorio_semanal\" value=\"1\" style=\"width:auto\" ")
    ; __append(escapeFn( v.relatorio_semanal ? 'checked' : '' ))
    ; __append("> Relatório semanal único</label>\n        <div class=\"acoes\" style=\"margin-bottom:12px\"><button class=\"btn btn-peq\">Salvar</button></div>\n      </form>\n      <div style=\"margin:-4px 0 12px\">")
    ; __append( include('../partials/excluir', { tipo: 'vinculo', id: v.id, aviso: 'Remover este professor do aluno? Aulas e relatórios desse vínculo também serão apagados.', rotulo: 'Remover vínculo' }) )
    ; __append("</div>\n    ")
    ;  } 
    ; __append("\n    <form method=\"post\" action=\"/adm/vinculos\" class=\"cartao\" style=\"background:#f8f9fc\">\n      <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"aluno_id\" value=\"")
    ; __append(escapeFn( a.id ))
    ; __append("\">\n      <h3 style=\"margin-top:0\">Vincular professor</h3>\n      <div class=\"linha\">\n        <label>Professor<select name=\"professor_id\" required><option value=\"\">Escolha…</option>")
    ;  for (const p of professores) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\">")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n        <label>Disciplina<input name=\"disciplina\" required></label>\n      </div>\n      <div class=\"linha\">\n        <label>Responsável paga (R$/h)<input name=\"valor_hora_responsavel\" inputmode=\"decimal\" required></label>\n        <label>Professor recebe (R$/h)<input name=\"valor_hora_professor\" inputmode=\"decimal\" required></label>\n      </div>\n      <label class=\"check\" style=\"display:flex;gap:8px;align-items:center;font-weight:600\"><input type=\"checkbox\" name=\"relatorio_semanal\" value=\"1\" style=\"width:auto\">\n        Relatório semanal único: o professor faz um relatório só para todas as aulas da semana deste aluno (e pode pedir à coordenação para registrar reposição ou mudança de horário)</label>\n      <button class=\"btn btn-pri\">Vincular</button>\n    </form>\n  </div>\n  <div class=\"cartao\">")
    ; __append( include('../partials/excluir', { tipo: 'aluno', id: a.id, aviso: 'Excluir este aluno? Aulas e relatórios também serão apagados.', rotulo: 'Excluir aluno' }) )
    ; __append("</div>\n</div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/alunos": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  lista = __locals.lista,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Alunos' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('alunos', 26) )
    ; __append("</span><div><h1>Alunos</h1><small>Quem aprende na Lispector</small></div></div><a class=\"btn btn-pri\" href=\"/adm/alunos/novo\">+ Cadastrar aluno</a></div>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum aluno cadastrado.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Aluno</th><th>Responsável</th><th>Escola</th><th>Ano/Série</th><th>Neurodiv.</th><th>Telefone do responsável</th><th></th></tr>\n  ")
    ;  for (const a of lista) { 
    ; __append("\n    <tr><td><a href=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( a.nome ))
    ; __append("</a></td><td>")
    ; __append(escapeFn( a.resp_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.escola ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.ano_serie ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.neurodivergente ? 'Sim' : 'Não' ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.resp_telefone || '—' ))
    ; __append("</td>\n      <td class=\"acoes\"><a class=\"btn btn-peq\" href=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("\">Abrir</a>\n        ")
    ; __append( include('../partials/excluir', { tipo: 'aluno', id: a.id, aviso: 'Excluir o aluno ' + a.nome + '? Aulas e relatórios dele também serão apagados.' }) )
    ; __append("</td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/atestados": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  ab = __locals.ab,
  lista = __locals.lista,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Atestados' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('doc', 26) )
    ; __append("</span><div><h1>Atestados recebidos</h1><small>Acompanhe relatórios, atrasos e situações que precisam de decisão.</small></div></div></div>\n")
    ; __append( include('../partials/abas-pend', { aba: 'atestados' }) )
    ; __append("\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum atestado recebido.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Recebido em</th><th>Enviado por</th><th>Aluno</th><th>Período</th><th>Observação</th><th></th></tr>\n  ")
    ;  for (const a of lista) { 
    ; __append("\n    <tr><td>")
    ; __append(escapeFn( U.fmtData(a.criado_em.slice(0,10)) ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.enviado_por ))
    ; __append(" <small>(")
    ; __append(escapeFn( a.role === 'professor' ? 'professor' : 'responsável' ))
    ; __append(")</small></td><td>")
    ; __append(escapeFn( a.aluno_nome || '—' ))
    ; __append("</td>\n      <td>")
    ; __append(escapeFn( a.data_inicio ? U.fmtData(a.data_inicio) : '' ))
    ; __append(escapeFn( a.data_fim ? ' a ' + U.fmtData(a.data_fim) : '' ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.descricao ))
    ; __append("</td>\n      <td class=\"acoes\"><a class=\"btn btn-peq\" href=\"/arquivos/atestado/")
    ; __append(escapeFn( a.id ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Abrir</a>")
    ; __append( include('../partials/excluir', { tipo: 'atestado', id: a.id, aviso: 'Excluir este atestado?' }) )
    ; __append("</td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/atrasos": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  ab = __locals.ab,
  aulas = __locals.aulas,
  U = __locals.U,
  csrf = __locals.csrf,
  porProfessor = __locals.porProfessor;
    ; __append( include('../partials/topo', { titulo: 'Atrasos' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('relogio', 26) )
    ; __append("</span><div><h1>Relatórios fora do prazo</h1><small>Acompanhe relatórios, atrasos e situações que precisam de decisão.</small></div></div></div>\n")
    ; __append( include('../partials/abas-pend', { aba: 'atrasos' }) )
    ; __append("\n<div class=\"aviso aviso-info\">Os relatórios da semana fecham no sábado às 14h (às 21h para quem tem aula no sábado). O relatório atrasado é liberado sozinho na segunda-feira às 10h, e o professor recebe o aviso \"RELATÓRIO EM ATRASO LIBERADO\".\n  Se a aula aconteceu, toque em <strong>Marcar como realizada</strong>: o valor vai para o extrato dos pais e o professor <strong>não</strong> é avisado. O valor do professor fica retido e entra no saldo dele no dia 10 do mês seguinte.</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Aulas sem relatório depois do prazo</h2>\n  ")
    ;  if (!aulas.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório atrasado.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Aula</th><th>Professor(a)</th><th>Aluno</th><th>Prazo era</th><th></th></tr>\n    ")
    ;  for (const a of aulas) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.diaSemana(a.data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append("<br><small>")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("</small></td><td>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("<br><small>")
    ; __append(escapeFn( a.disciplina ))
    ; __append("</small></td><td>")
    ; __append(escapeFn( U.fmtInstante(a.prazo) ))
    ; __append("</td>\n        <td>")
    ;  if (a.cobranca_id) { 
    ; __append("<span class=\"tag tag-pago\">Realizada: já está no extrato</span>\n          ")
    ;  } else { 
    ; __append("<form method=\"post\" action=\"/adm/atrasos/")
    ; __append(escapeFn( a.id ))
    ; __append("/realizada\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-pri\">Marcar como realizada</button></form>")
    ;  } 
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Atrasos por professor</h2>\n  ")
    ;  if (!porProfessor.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório entregue com atraso.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Professor</th><th class=\"num\">Relatórios entregues com atraso</th><th>Último</th></tr>\n    ")
    ;  for (const x of porProfessor) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( x.nome_completo ))
    ; __append("</td><td class=\"num\"><b>")
    ; __append(escapeFn( x.n ))
    ; __append("</b></td><td>")
    ; __append(escapeFn( x.ultimo ? U.fmtData(String(x.ultimo).slice(0,10)) : '' ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/busca": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  q = __locals.q,
  I = __locals.I,
  vazio = __locals.vazio,
  alunos = __locals.alunos,
  professores = __locals.professores,
  pais = __locals.pais;
    ; __append( include('../partials/topo', { titulo: 'Busca', q }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('busca', 26) )
    ; __append("</span><div><h1>Busca</h1><small>")
    ; __append(escapeFn( vazio ? 'Digite pelo menos 2 letras no campo de busca.' : 'Resultados para "' + q + '"' ))
    ; __append("</small></div></div></div>\n")
    ;  if (!vazio) { 
    ; __append("\n<div class=\"dois\">\n  <div class=\"cartao\"><div class=\"cartao-cab\"><h2>")
    ; __append( I('alunos', 22) )
    ; __append("Alunos (")
    ; __append(escapeFn( alunos.length ))
    ; __append(")</h2></div>\n    ")
    ;  if (!alunos.length) { 
    ; __append("<p class=\"vazio\">Nenhum aluno encontrado.</p>")
    ;  } 
    ; __append("\n    ")
    ;  for (const a of alunos) { 
    ; __append("<a class=\"resultado\" href=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("\"><span class=\"avatar\">")
    ; __append( I('alunos', 18) )
    ; __append("</span><span><b>")
    ; __append(escapeFn( a.nome ))
    ; __append("</b><br><small>")
    ; __append(escapeFn( a.ano_serie || '' ))
    ; __append(" · Responsável: ")
    ; __append(escapeFn( a.resp_nome ))
    ; __append("</small></span></a>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\"><div class=\"cartao-cab\"><h2>")
    ; __append( I('professores', 22) )
    ; __append("Professores (")
    ; __append(escapeFn( professores.length ))
    ; __append(")</h2></div>\n    ")
    ;  if (!professores.length) { 
    ; __append("<p class=\"vazio\">Nenhum professor encontrado.</p>")
    ;  } 
    ; __append("\n    ")
    ;  for (const p of professores) { 
    ; __append("<a class=\"resultado\" href=\"/adm/professores/")
    ; __append(escapeFn( p.id ))
    ; __append("\"><span class=\"avatar\">")
    ; __append( I('professores', 18) )
    ; __append("</span><span><b>")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</b><br><small>")
    ; __append(escapeFn( p.disciplinas || '' ))
    ; __append("</small></span></a>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\"><div class=\"cartao-cab\"><h2>")
    ; __append( I('pais', 22) )
    ; __append("Pais e responsáveis (")
    ; __append(escapeFn( pais.length ))
    ; __append(")</h2></div>\n    ")
    ;  if (!pais.length) { 
    ; __append("<p class=\"vazio\">Nenhum responsável encontrado.</p>")
    ;  } 
    ; __append("\n    ")
    ;  for (const u of pais) { 
    ; __append("<a class=\"resultado\" href=\"/adm/responsaveis/")
    ; __append(escapeFn( u.id ))
    ; __append("\"><span class=\"avatar\">")
    ; __append( I('pais', 18) )
    ; __append("</span><span><b>")
    ; __append(escapeFn( u.nome ))
    ; __append("</b><br><small>")
    ; __append(escapeFn( u.telefone || '' ))
    ; __append("</small></span></a>")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ;  } 
    ; __append("\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/cancelamentos": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  ab = __locals.ab,
  pendentes = __locals.pendentes,
  atestados = __locals.atestados,
  x = __locals.x,
  U = __locals.U,
  csrf = __locals.csrf,
  resolvidos = __locals.resolvidos;
    ; __append( include('../partials/topo', { titulo: 'Cancelamentos' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('cancelar', 26) )
    ; __append("</span><div><h1>Cancelamentos fora do prazo</h1><small>Acompanhe relatórios, atrasos e situações que precisam de decisão.</small></div></div></div>\n")
    ; __append( include('../partials/abas-pend', { aba: 'cancelamentos' }) )
    ; __append("\n<div class=\"aviso aviso-info\">Regra: aula cancelada pelos pais fora do prazo <strong>sem atestado médico</strong> é cobrada como aula dada (o professor também recebe).\n  <strong>Com atestado</strong>, a aula não é cobrada e é remarcada.</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Esperando decisão</h2>\n  ")
    ;  if (!pendentes.length) { 
    ; __append("<p class=\"vazio\">Nenhum cancelamento esperando decisão.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Aula</th><th>Aluno</th><th>Professor</th><th>Cancelada em</th><th>Atestado</th><th>Decisão</th></tr>\n    ")
    ;  for (const a of pendentes) { const ats = atestados.filter(x => x.aula_id === a.id); 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.diaSemana(a.data).slice(0,3) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append("<br>")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("<br><small>")
    ; __append(escapeFn( a.disciplina ))
    ; __append("</small></td><td>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.cancelado_em ? U.fmtData(a.cancelado_em.slice(0,10)) + ' ' + a.cancelado_em.slice(11,16) : '' ))
    ; __append("</td>\n        <td>")
    ;  if (ats.length) { for (const at of ats) { 
    ; __append("<a href=\"/arquivos/atestado/")
    ; __append(escapeFn( at.id ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Ver atestado</a><br>")
    ;  } } else { 
    ; __append("<small>Nenhum enviado</small>")
    ;  } 
    ; __append("</td>\n        <td><div class=\"acoes\">\n          <form method=\"post\" action=\"/adm/cancelamentos/")
    ; __append(escapeFn( a.id ))
    ; __append("/cobrar\" onsubmit=\"return confirm('Cobrar esta aula como aula dada?')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Cobrar (sem atestado)</button></form>\n          <details><summary class=\"btn btn-peq\">Aceitar atestado e remarcar</summary>\n            <form method=\"post\" action=\"/adm/cancelamentos/")
    ; __append(escapeFn( a.id ))
    ; __append("/abonar\" style=\"margin-top:6px;min-width:220px\">\n              <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n              <small>Nova data (opcional; pode remarcar depois pela agenda)</small>\n              <input type=\"date\" name=\"data\"><div class=\"linha\"><input type=\"time\" name=\"hora_inicio\" value=\"")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("\"><input type=\"time\" name=\"hora_fim\" value=\"")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("\"></div>\n              <button class=\"btn btn-peq btn-pri\" style=\"margin-top:6px\">Não cobrar</button>\n            </form></details>\n        </div></td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Decididos (últimos 60 dias)</h2>\n  ")
    ;  if (!resolvidos.length) { 
    ; __append("<p class=\"vazio\">Nada por aqui.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Aula</th><th>Aluno</th><th>Professor</th><th>Decisão</th></tr>\n    ")
    ;  for (const a of resolvidos) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append(" ")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.cobranca === 'cobrada' ? 'Cobrada' : 'Atestado aceito (não cobrada)' ))
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/config": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  csrf = __locals.csrf,
  cfg = __locals.cfg;
    ; __append( include('../partials/topo', { titulo: 'Configurações' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('config', 26) )
    ; __append("</span><div><h1>Configurações</h1><small>Ajustes da organização</small></div></div></div>\n<form method=\"post\" action=\"/adm/config\" class=\"cartao\" style=\"max-width:640px\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <h2 style=\"margin-top:0\">Página de Solicitações (responsáveis)</h2>\n  <label>WhatsApp da empresa (com DDI e DDD, só números)<input name=\"whatsapp_numero\" value=\"")
    ; __append(escapeFn( cfg.whatsapp_numero ))
    ; __append("\" placeholder=\"5591985750140\"></label>\n  <label>Mensagem pronta do WhatsApp<textarea name=\"whatsapp_mensagem\" rows=\"3\">")
    ; __append(escapeFn( cfg.whatsapp_mensagem ))
    ; __append("</textarea></label>\n  <label>Texto exibido na página<textarea name=\"texto_solicitacoes\" rows=\"3\">")
    ; __append(escapeFn( cfg.texto_solicitacoes ))
    ; __append("</textarea></label>\n  <h2>Página de Pagamentos (responsáveis)</h2>\n  <label>Chave PIX (CNPJ da empresa)<input name=\"pagamento_cnpj\" value=\"")
    ; __append(escapeFn( cfg.pagamento_cnpj || '' ))
    ; __append("\" placeholder=\"00.000.000/0001-00\"></label>\n  <label>Nome do favorecido<input name=\"pagamento_favorecido\" value=\"")
    ; __append(escapeFn( cfg.pagamento_favorecido || '' ))
    ; __append("\"></label>\n  <label>Aviso sobre o comprovante<textarea name=\"pagamento_texto\" rows=\"3\">")
    ; __append(escapeFn( cfg.pagamento_texto || '' ))
    ; __append("</textarea></label>\n  <button class=\"btn btn-pri\">Salvar</button>\n</form>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/disponibilidades": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  sem = __locals.sem,
  professores = __locals.professores,
  professorId = __locals.professorId,
  dias = __locals.dias,
  navBas = __locals.navBas,
  mostrarNom = __locals.mostrarNom,
  mostrarAula = __locals.mostrarAula;
    ; __append( include('../partials/topo', { titulo: 'Disponibilidades' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('relogio', 26) )
    ; __append("</span><div><h1>Disponibilidade dos professores</h1><small>Horários livres, ocupados e indisponíveis</small></div></div></div>\n<form method=\"get\" class=\"acoes\" style=\"margin-bottom:14px\">\n  <input type=\"hidden\" name=\"ref\" value=\"")
    ; __append(escapeFn( sem.inicio ))
    ; __append("\">\n  <select name=\"professor\" onchange=\"this.form.submit()\" style=\"max-width:320px\"><option value=\"\">Todos os professores</option>\n    ")
    ;  for (const p of professores) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\" ")
    ; __append(escapeFn( professorId === p.id ? 'selected' : '' ))
    ; __append(">")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</option>")
    ;  } 
    ; __append("</select>\n</form>\n<div class=\"cartao\">\n  ")
    ; __append( include('../partials/livres', { dias, sem, navBase: '?' + (professorId ? 'professor=' + professorId + '&' : ''), mostrarNome: true, mostrarAulas: !!professorId }) )
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/financeiro": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  U = __locals.U,
  mes = __locals.mes,
  I = __locals.I,
  c = __locals.c,
  atual = __locals.atual,
  pendente = __locals.pendente,
  meses = __locals.meses,
  csrf = __locals.csrf,
  lancamentos = __locals.lancamentos,
  tip = __locals.tip,
  avis = __locals.avis,
  volta = __locals.volta,
  responsaveis = __locals.responsaveis,
  professores = __locals.professores;
    ; __append( include('../partials/topo', { titulo: 'Financeiro' }) )
    ; __append("\n<div class=\"cab\">\n  <div><h1 style=\"margin-bottom:2px\">Financeiro e caixa</h1><small>Acompanhe recebimentos, repasses e o saldo do mês em um só lugar.</small></div>\n  <div class=\"acoes\">\n    <a class=\"btn\" href=\"?mes=")
    ; __append(escapeFn( U.somarMes(mes, -1) ))
    ; __append("\">")
    ; __append( I('agenda', 18) )
    ; __append(" ")
    ; __append(escapeFn( U.fmtMes(U.somarMes(mes, -1)).split(' de ')[0].replace(/^./, c => c.toUpperCase()) ))
    ; __append("</a>\n    <span class=\"btn btn-pri\">")
    ; __append( I('agenda', 18) )
    ; __append(" ")
    ; __append(escapeFn( U.fmtMes(mes).replace(/^./, c => c.toUpperCase()) ))
    ; __append("</span>\n    <a class=\"btn\" href=\"?mes=")
    ; __append(escapeFn( U.somarMes(mes, 1) ))
    ; __append("\" aria-label=\"Próximo mês\">›</a>\n  </div>\n</div>\n<div class=\"grade kpis\">\n  <div class=\"kpi\"><span class=\"kpi-rot\">Recebido</span><b>")
    ; __append(escapeFn( U.fmtMoeda(atual.entradas) ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('dinheiro', 16) )
    ; __append(" entrou em ")
    ; __append(escapeFn( U.fmtMes(mes).split(' de ')[0] ))
    ; __append("</span></div>\n  <div class=\"kpi k-ciano\"><span class=\"kpi-rot\">A receber</span><b>")
    ; __append(escapeFn( U.fmtMoeda(pendente.receber) ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('relogio', 16) )
    ; __append(" dos pais (em aberto)</span></div>\n  <div class=\"kpi k-escuro\"><span class=\"kpi-rot\">Repassado</span><b>")
    ; __append(escapeFn( U.fmtMoeda(atual.repasses) ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('check', 16) )
    ; __append(" aos professores no mês</span></div>\n  <div class=\"kpi k-vermelho\"><span class=\"kpi-rot\">A repassar</span><b>")
    ; __append(escapeFn( U.fmtMoeda(pendente.pagar) ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('relogio', 16) )
    ; __append(" pendente</span></div>\n</div>\n<section class=\"hero\" style=\"min-height:0\">\n  <div class=\"hero-txt\" style=\"max-width:none\">\n    <span class=\"sobretitulo\">Caixa de ")
    ; __append(escapeFn( U.fmtMes(mes) ))
    ; __append("</span>\n    <h2 style=\"color:#fff;margin:6px 0 0;font-size:1.3rem\">Saldo do mês</h2>\n    <h1 style=\"margin:2px 0 6px\">")
    ; __append(escapeFn( U.fmtMoeda(atual.saldo) ))
    ; __append("</h1>\n    <p>Entradas ")
    ; __append(escapeFn( U.fmtMoeda(atual.entradas) ))
    ; __append(" · Saídas ")
    ; __append(escapeFn( U.fmtMoeda(atual.saidas) ))
    ;  if (atual.crescimento !== null) { 
    ; __append(" · Entradas ")
    ; __append(escapeFn( atual.crescimento >= 0 ? '▲' : '▼' ))
    ; __append(" ")
    ; __append(escapeFn( Math.abs(atual.crescimento * 100).toFixed(0) ))
    ; __append("% em relação ao mês anterior")
    ;  } 
    ; __append("</p>\n    <div class=\"acoes\">\n      <a class=\"btn btn-ver\" href=\"#lancar\" onclick=\"document.querySelector('#lancar select[name=tipo]').value='entrada'\">")
    ; __append( I('mais', 18) )
    ; __append(" Lançar entrada</a>\n      <a class=\"btn\" href=\"#lancar\" onclick=\"document.querySelector('#lancar select[name=tipo]').value='saida'\">— Lançar saída</a>\n      <a class=\"btn\" style=\"background:transparent;color:#fff;border-color:rgba(255,255,255,.5)\" href=\"#lancar\">")
    ; __append( I('menu', 18) )
    ; __append(" Ver lançamentos</a>\n    </div>\n  </div>\n</section>\n<div class=\"dois\">\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Entradas do mês, por forma</h2>\n    <table>\n      ")
    ;  for (const [k, rot] of Object.entries(U.FORMAS)) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( rot ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(atual.porForma[k]) ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n      <tfoot><tr><td>Total que entrou</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(atual.entradas) ))
    ; __append("</td></tr></tfoot>\n    </table>\n  </div>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Saídas do mês</h2>\n    <table>\n      <tr><td>Pagamentos aos professores</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(atual.repasses) ))
    ; __append("</td></tr>\n      <tr><td>Outras despesas</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(atual.despesas) ))
    ; __append("</td></tr>\n      <tfoot><tr><td>Total que saiu</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(atual.saidas) ))
    ; __append("</td></tr></tfoot>\n    </table>\n    <p class=\"dica\">Ainda a receber dos pais: <strong>")
    ; __append(escapeFn( U.fmtMoeda(pendente.receber) ))
    ; __append("</strong> · Ainda a pagar aos professores: <strong>")
    ; __append(escapeFn( U.fmtMoeda(pendente.pagar) ))
    ; __append("</strong></p>\n  </div>\n</div>\n\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Crescimento mês a mês (últimos 12 meses)</h2>\n  ")
    ;  const W = 760; const H = 250; const esq = 64; const base = 210; const topo = 14; const larg = (W - esq - 10) / meses.length;
     const max = Math.max(1, ...meses.map(x => Math.max(x.entradas, x.saidas)));
     const passo = Math.pow(10, Math.floor(Math.log10(max))); const teto = Math.ceil(max / passo) * passo;
     const y = v => base - (v / teto) * (base - topo); const bw = Math.max(8, Math.min(22, larg / 2 - 4)); 
    ; __append("\n  ")
    ;  if (!meses.some(x => x.entradas || x.saidas)) { 
    ; __append("<p class=\"vazio\">Ainda não há entradas nem saídas registradas. O gráfico aparece quando você der baixa nos pagamentos.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"legenda\"><span class=\"e\">Entradas</span><span class=\"s\">Saídas</span></div>\n  <svg class=\"grafico\" viewBox=\"0 0 ")
    ; __append(escapeFn( W ))
    ; __append(" ")
    ; __append(escapeFn( H ))
    ; __append("\" role=\"img\" aria-label=\"Entradas e saídas por mês\">\n    ")
    ;  for (let i = 0; i <= 4; i++) { const v = teto * i / 4; 
    ; __append("\n      <line class=\"grade-linha\" x1=\"")
    ; __append(escapeFn( esq ))
    ; __append("\" x2=\"")
    ; __append(escapeFn( W - 10 ))
    ; __append("\" y1=\"")
    ; __append(escapeFn( y(v) ))
    ; __append("\" y2=\"")
    ; __append(escapeFn( y(v) ))
    ; __append("\"></line>\n      <text x=\"")
    ; __append(escapeFn( esq - 6 ))
    ; __append("\" y=\"")
    ; __append(escapeFn( y(v) + 4 ))
    ; __append("\" text-anchor=\"end\">")
    ; __append(escapeFn( v >= 1000 ? (v / 1000).toLocaleString('pt-BR') + ' mil' : v.toLocaleString('pt-BR') ))
    ; __append("</text>\n    ")
    ;  } 
    ; __append("\n    ")
    ;  meses.forEach((x, i) => { const cx = esq + larg * i + larg / 2; 
    ; __append("\n      <g>\n        <title>")
    ; __append(escapeFn( U.fmtMes(x.m) ))
    ; __append(" – Entradas: ")
    ; __append(escapeFn( U.fmtMoeda(x.entradas) ))
    ; __append(" · Saídas: ")
    ; __append(escapeFn( U.fmtMoeda(x.saidas) ))
    ; __append("</title>\n        <rect x=\"")
    ; __append(escapeFn( cx - larg / 2 ))
    ; __append("\" y=\"")
    ; __append(escapeFn( topo ))
    ; __append("\" width=\"")
    ; __append(escapeFn( larg ))
    ; __append("\" height=\"")
    ; __append(escapeFn( base - topo ))
    ; __append("\" fill=\"transparent\"></rect>\n        ")
    ;  if (x.entradas > 0) { 
    ; __append("<path class=\"barra-e\" d=\"M")
    ; __append(escapeFn( cx - bw - 1 ))
    ; __append(",")
    ; __append(escapeFn( base ))
    ; __append(" V")
    ; __append(escapeFn( y(x.entradas) + 4 ))
    ; __append(" q0,-4 4,-4 h")
    ; __append(escapeFn( bw - 8 ))
    ; __append(" q4,0 4,4 V")
    ; __append(escapeFn( base ))
    ; __append(" Z\"></path>")
    ;  } 
    ; __append("\n        ")
    ;  if (x.saidas > 0) { 
    ; __append("<path class=\"barra-s\" d=\"M")
    ; __append(escapeFn( cx + 1 ))
    ; __append(",")
    ; __append(escapeFn( base ))
    ; __append(" V")
    ; __append(escapeFn( y(x.saidas) + 4 ))
    ; __append(" q0,-4 4,-4 h")
    ; __append(escapeFn( bw - 8 ))
    ; __append(" q4,0 4,4 V")
    ; __append(escapeFn( base ))
    ; __append(" Z\"></path>")
    ;  } 
    ; __append("\n        <text x=\"")
    ; __append(escapeFn( cx ))
    ; __append("\" y=\"")
    ; __append(escapeFn( base + 16 ))
    ; __append("\" text-anchor=\"middle\" ")
    ; __append( x.m === mes ? 'style="font-weight:700;fill:var(--texto)"' : '' )
    ; __append(">")
    ; __append(escapeFn( U.fmtMesCurto(x.m) ))
    ; __append("</text>\n      </g>\n    ")
    ;  }) 
    ; __append("\n    <line x1=\"")
    ; __append(escapeFn( esq ))
    ; __append("\" x2=\"")
    ; __append(escapeFn( W - 10 ))
    ; __append("\" y1=\"")
    ; __append(escapeFn( base ))
    ; __append("\" y2=\"")
    ; __append(escapeFn( base ))
    ; __append("\" stroke=\"var(--suave)\"></line>\n  </svg>\n  ")
    ;  } 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Mês</th><th class=\"num\">Entradas</th><th class=\"num\">Saídas</th><th class=\"num\">Saldo</th><th class=\"num\">Crescimento das entradas</th></tr>\n    ")
    ;  for (const x of meses.slice().reverse()) { 
    ; __append("\n      <tr><td><a href=\"?mes=")
    ; __append(escapeFn( x.m ))
    ; __append("\">")
    ; __append(escapeFn( U.fmtMes(x.m) ))
    ; __append("</a></td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.entradas) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.saidas) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.saldo) ))
    ; __append("</td>\n        <td class=\"num\">")
    ;  if (x.crescimento === null) { 
    ; __append("–")
    ;  } else { 
    ; __append("<span class=\"")
    ; __append(escapeFn( x.crescimento >= 0 ? 'cresce' : 'cai' ))
    ; __append("\">")
    ; __append(escapeFn( x.crescimento >= 0 ? '▲' : '▼' ))
    ; __append(" ")
    ; __append(escapeFn( Math.abs(x.crescimento * 100).toFixed(0) ))
    ; __append("%</span>")
    ;  } 
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n</div>\n\n<div class=\"cartao\" id=\"lancar\">\n  <h2 style=\"margin-top:0\">Outras entradas e saídas do mês</h2>\n  <p class=\"dica\">Os pagamentos das aulas entram aqui sozinhos quando você dá baixa. Use este quadro para o resto (ex.: aluguel, material, outra receita).</p>\n  <form method=\"post\" action=\"/adm/lancamentos\" class=\"linha\" style=\"align-items:end\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <label>Tipo<select name=\"tipo\"><option value=\"saida\">Saída (despesa)</option><option value=\"entrada\">Entrada</option></select></label>\n    <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( mes === U.hoje().slice(0,7) ? U.hoje() : mes + '-01' ))
    ; __append("\" required></label>\n    <label>Descrição<input name=\"descricao\" required></label>\n    <label>Valor (R$)<input name=\"valor\" inputmode=\"decimal\" required placeholder=\"0,00\"></label>\n    <label>Forma (entradas)<select name=\"forma\">")
    ;  for (const [k, v] of Object.entries(U.FORMAS)) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( k ))
    ; __append("\">")
    ; __append(escapeFn( v ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n    <div style=\"margin-bottom:12px\"><button class=\"btn btn-pri\">Lançar</button></div>\n  </form>\n  ")
    ;  if (lancamentos.length) { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Tipo</th><th>Descrição</th><th class=\"num\">Valor</th><th></th></tr>\n    ")
    ;  for (const l of lancamentos) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(l.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( l.tipo === 'entrada' ? 'Entrada' + (l.forma ? ' · ' + U.FORMAS[l.forma] : '') : 'Saída' ))
    ; __append("</td><td>")
    ; __append(escapeFn( l.descricao ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(l.valor) ))
    ; __append("</td>\n        <td>")
    ; __append( include('../partials/excluir', { tipo: 'lancamento', id: l.id, aviso: 'Excluir este lançamento?', voltar: '/adm/financeiro?mes=' + mes }) )
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n\n<div class=\"dois\">\n  <div class=\"cartao\"><h2 style=\"margin-top:0\">Responsáveis</h2>\n    ")
    ;  if (!responsaveis.length) { 
    ; __append("<p class=\"vazio\">Nada lançado ainda.</p>")
    ;  } else { 
    ; __append("\n    <div class=\"tabela-wrap\"><table><tr><th>Responsável</th><th class=\"num\">Em aberto</th><th class=\"num\">Pago</th><th></th></tr>\n      ")
    ;  for (const x of responsaveis) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( x.nome ))
    ;  if (x.telefone) { 
    ; __append("<br><small>")
    ; __append(escapeFn( x.telefone ))
    ; __append("</small>")
    ;  } 
    ; __append("<br><a href=\"/adm/extrato/")
    ; __append(escapeFn( x.id ))
    ; __append("\" style=\"font-size:.85rem\">Extrato</a></td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.devendo) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.pago) ))
    ; __append("</td>\n        <td>")
    ;  if (x.devendo > 0) { 
    ; __append("<form method=\"post\" action=\"/adm/financeiro/quitar\" onsubmit=\"return confirm('Dar baixa em todas as aulas em aberto de ")
    ; __append(escapeFn( x.nome ))
    ; __append("?')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"responsavel\"><input type=\"hidden\" name=\"id\" value=\"")
    ; __append(escapeFn( x.id ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"/adm/financeiro?mes=")
    ; __append(escapeFn( mes ))
    ; __append("\">\n          <select name=\"forma\" style=\"width:auto;padding:2px 4px;font-size:.8rem\">")
    ;  for (const [k, v] of Object.entries(U.FORMAS)) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( k ))
    ; __append("\">")
    ; __append(escapeFn( v ))
    ; __append("</option>")
    ;  } 
    ; __append("</select>\n          <button class=\"btn btn-peq\">Baixa em tudo</button></form>")
    ;  } 
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    </table></div>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\"><h2 style=\"margin-top:0\">Professores</h2>\n    ")
    ;  if (!professores.length) { 
    ; __append("<p class=\"vazio\">Nada lançado ainda.</p>")
    ;  } else { 
    ; __append("\n    <div class=\"tabela-wrap\"><table><tr><th>Professor</th><th class=\"num\">CH</th><th class=\"num\">A pagar</th><th class=\"num\">Pago</th><th></th></tr>\n      ")
    ;  for (const x of professores) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( x.nome_completo ))
    ; __append("<br><a href=\"/adm/contracheque/")
    ; __append(escapeFn( x.id ))
    ; __append("?mes=")
    ; __append(escapeFn( mes ))
    ; __append("\" style=\"font-size:.85rem\">Contracheque</a></td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(x.ch) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.a_repassar) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.repassado) ))
    ; __append("</td>\n        <td>")
    ;  if (x.a_repassar > 0) { 
    ; __append("<form method=\"post\" action=\"/adm/financeiro/quitar\" onsubmit=\"return confirm('Marcar todo o saldo de ")
    ; __append(escapeFn( x.nome_completo ))
    ; __append(" como pago?')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"professor\"><input type=\"hidden\" name=\"id\" value=\"")
    ; __append(escapeFn( x.id ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"/adm/financeiro?mes=")
    ; __append(escapeFn( mes ))
    ; __append("\"><button class=\"btn btn-peq\">Pagar tudo</button></form>")
    ;  } 
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    </table></div>")
    ;  } 
    ; __append("\n  </div>\n</div>\n<p class=\"dica\">Para dar baixa aula por aula (escolhendo PIX, cartão ou boleto), use a página <a href=\"/adm/relatorios\">Relatórios</a>.</p>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/painel": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  totais = __locals.totais,
  U = __locals.U,
  aulas = __locals.aulas,
  proxima = __locals.proxima,
  compact = __locals.compact,
  text = __locals.text;
    ; __append( include('../partials/topo', { titulo: 'Painel' }) )
    ; __append("\n<section class=\"hero\">\n  <div class=\"hero-foto\" style=\"background-image:url('/img/foto-painel.jpg')\"></div>\n  <div class=\"hero-txt\">\n    <span class=\"sobretitulo\">Painel principal</span>\n    <h1>Gestão completa<br>da <em>Lispector</em></h1>\n    <p>Tudo em um só lugar: aulas, pessoas, relatórios e financeiro.</p>\n    <a class=\"btn btn-ver\" href=\"/adm/agenda#nova-aula\">")
    ; __append( I('mais', 20) )
    ; __append(" Nova aula</a>\n  </div>\n</section>\n<nav class=\"atalhos\" aria-label=\"Atalhos\">\n  <a class=\"atalho\" href=\"/adm/agenda\">")
    ; __append( I('agenda', 30) )
    ; __append("Agenda</a>\n  <a class=\"atalho\" href=\"/adm/professores\">")
    ; __append( I('professores', 30) )
    ; __append("Professores</a>\n  <a class=\"atalho\" href=\"/adm/alunos\">")
    ; __append( I('alunos', 30) )
    ; __append("Alunos</a>\n  <a class=\"atalho\" href=\"/adm/responsaveis\">")
    ; __append( I('pais', 30) )
    ; __append("<span>Pais<br><small>apenas cadastro</small></span></a>\n  <a class=\"atalho\" href=\"/adm/relatorios\">")
    ; __append( I('relatorios', 30) )
    ; __append("Relatórios</a>\n  <a class=\"atalho\" href=\"/adm/financeiro\">")
    ; __append( I('financeiro', 30) )
    ; __append("Financeiro</a>\n</nav>\n<div class=\"grade kpis\">\n  <a class=\"kpi\" href=\"/adm/agenda\" style=\"text-decoration:none\"><span class=\"kpi-rot\">Aulas a confirmar</span><b>")
    ; __append(escapeFn( totais.naoConfirmadas ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('relogio', 16) )
    ; __append(" de hoje em diante</span></a>\n  <a class=\"kpi k-vermelho\" href=\"/adm/atrasos\" style=\"text-decoration:none\"><span class=\"kpi-rot\">Relatórios atrasados</span>")
    ;  if (totais.atrasos) { 
    ; __append("<span class=\"kpi-ic\">")
    ; __append( I('alerta', 22) )
    ; __append("</span>")
    ;  } 
    ; __append("<b>")
    ; __append(escapeFn( totais.atrasos ))
    ; __append("</b><span class=\"kpi-pe\" ")
    ; __append( totais.atrasos ? 'style="color:var(--vermelho)"' : '' )
    ; __append(">")
    ; __append( I('alerta', 16) )
    ; __append(" ")
    ; __append(escapeFn( totais.atrasos ? 'precisam de atenção' : 'tudo em dia' ))
    ; __append("</span></a>\n  <a class=\"kpi k-ciano\" href=\"/adm/financeiro\" style=\"text-decoration:none\"><span class=\"kpi-rot\">A receber</span><b>")
    ; __append(escapeFn( U.fmtMoeda(totais.aReceber) ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('dinheiro', 16) )
    ; __append(" dos pais (em aberto)</span></a>\n  <a class=\"kpi k-escuro\" href=\"/adm/financeiro\" style=\"text-decoration:none\"><span class=\"kpi-rot\">A repassar</span><b>")
    ; __append(escapeFn( U.fmtMoeda(totais.aRepassar) ))
    ; __append("</b><span class=\"kpi-pe\">")
    ; __append( I('doc', 16) )
    ; __append(" aos professores</span></a>\n</div>\n<div class=\"painel-grade\">\n  <div class=\"cartao\">\n    <div class=\"cartao-cab\"><h2>")
    ; __append( I('agenda', 22) )
    ; __append("Aulas desta semana</h2><a class=\"link-seta\" href=\"/adm/agenda\">Ver agenda completa ")
    ; __append( I('seta', 18) )
    ; __append("</a></div>\n    ")
    ;  const proximas = aulas.filter(a => a.data >= U.hoje()); const mostrar = (proximas.length ? proximas : aulas).slice(0, 10); 
    ; __append("\n    ")
    ;  if (!mostrar.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula agendada nesta semana.</p>")
    ;  } else { 
    ; __append("\n    <ul class=\"lista-aulas\">\n      ")
    ;  for (const a of mostrar) { 
    ; __append("\n        <li><span class=\"hora\">")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("<small>")
    ; __append(escapeFn( U.diaSemana(a.data).slice(0,3) ))
    ; __append(" ")
    ; __append(escapeFn( U.fmtData(a.data).slice(0,5) ))
    ; __append("</small></span>\n          <span class=\"oque\"><b>")
    ; __append(escapeFn( a.disciplina ))
    ; __append("</b><small>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append(" · ")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</small></span>\n          ")
    ; __append( include('../partials/status', { s: a.status }) )
    ; __append("</li>\n      ")
    ;  } 
    ; __append("\n    </ul>\n    ")
    ;  if (aulas.length > mostrar.length) { 
    ; __append("<p class=\"dica\" style=\"margin:8px 0 0\">E mais ")
    ; __append(escapeFn( aulas.length - mostrar.length ))
    ; __append(" aula(s) na semana.</p>")
    ;  } 
    ; __append("\n    ")
    ;  } 
    ; __append("\n  </div>\n  <div>\n    <div class=\"cartao\">\n      <div class=\"cartao-cab\"><h2>")
    ; __append( I('pendencias', 22) )
    ; __append("Pendências</h2><a class=\"link-seta\" href=\"/adm/pendencias\">Ver todas ")
    ; __append( I('seta', 18) )
    ; __append("</a></div>\n      <div class=\"pend-grade\">\n        <a class=\"pend\" href=\"/adm/cancelamentos\"><span class=\"bola b-verm\">")
    ; __append( I('cancelar', 18) )
    ; __append("</span>Cancelamentos<span class=\"n ")
    ; __append(escapeFn( totais.cancelamentos ? '' : 'zero' ))
    ; __append("\">")
    ; __append(escapeFn( totais.cancelamentos ))
    ; __append("</span></a>\n        <a class=\"pend\" href=\"/adm/atrasos\"><span class=\"bola b-lar\">")
    ; __append( I('relogio', 18) )
    ; __append("</span>Atrasos<span class=\"n ")
    ; __append(escapeFn( totais.atrasos ? '' : 'zero' ))
    ; __append("\">")
    ; __append(escapeFn( totais.atrasos ))
    ; __append("</span></a>\n        <a class=\"pend\" href=\"/adm/reposicoes\"><span class=\"bola b-azul\">")
    ; __append( I('repor', 18) )
    ; __append("</span>Reposições<span class=\"n ")
    ; __append(escapeFn( totais.reposicoes ? '' : 'zero' ))
    ; __append("\">")
    ; __append(escapeFn( totais.reposicoes ))
    ; __append("</span></a>\n        <a class=\"pend\" href=\"/adm/atestados\"><span class=\"bola b-roxo\">")
    ; __append( I('doc', 18) )
    ; __append("</span>Atestados<span class=\"n ")
    ; __append(escapeFn( totais.atestados ? '' : 'zero' ))
    ; __append("\">")
    ; __append(escapeFn( totais.atestados ))
    ; __append("</span></a>\n      </div>\n    </div>\n    <div class=\"cartao\">\n      <div class=\"cartao-cab\"><h2>")
    ; __append( I('painel', 22) )
    ; __append("Acesso rápido</h2></div>\n      <div class=\"pend-grade\">\n        <a class=\"pend\" href=\"/adm/agenda#nova-aula\">")
    ; __append( I('mais', 18) )
    ; __append("Nova aula<span style=\"margin-left:auto\">")
    ; __append( I('seta', 16) )
    ; __append("</span></a>\n        <a class=\"pend\" href=\"/adm/agenda\">")
    ; __append( I('agenda', 18) )
    ; __append("Abrir agenda<span style=\"margin-left:auto\">")
    ; __append( I('seta', 16) )
    ; __append("</span></a>\n        <a class=\"pend\" href=\"/adm/financeiro#lancar\">")
    ; __append( I('dinheiro', 18) )
    ; __append("Lançar no caixa<span style=\"margin-left:auto\">")
    ; __append( I('seta', 16) )
    ; __append("</span></a>\n        <a class=\"pend\" href=\"/adm/responsaveis\">")
    ; __append( I('doc', 18) )
    ; __append("Tirar extrato<span style=\"margin-left:auto\">")
    ; __append( I('seta', 16) )
    ; __append("</span></a>\n      </div>\n    </div>\n  </div>\n</div>\n")
    ; __append( include('../partials/push', { compacto: true, texto: 'Receba uma notificação no celular quando um professor <strong>recusar uma aula</strong> e a lista de <strong>relatórios não entregues</strong> no sábado, mesmo com o site fechado.' }) )
    ; __append("\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/pendencias": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  pend = __locals.pend,
  ab = __locals.ab,
  atrasos = __locals.atrasos,
  U = __locals.U,
  cancelamentos = __locals.cancelamentos,
  reposicoes = __locals.reposicoes,
  atestados = __locals.atestados;
    ; __append( include('../partials/topo', { titulo: 'Pendências' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('pendencias', 26) )
    ; __append("</span><div><h1>Relatórios e pendências</h1><small>Situações que precisam da sua decisão.</small></div></div></div>\n")
    ; __append( include('../partials/abas-pend', { pend, aba: '' }) )
    ; __append("\n<div class=\"dois\">\n  <div class=\"cartao\">\n    <div class=\"cartao-cab\"><h2>")
    ; __append( I('relogio', 22) )
    ; __append("Relatórios atrasados</h2><a class=\"link-seta\" href=\"/adm/atrasos\">Abrir ")
    ; __append( I('seta', 18) )
    ; __append("</a></div>\n    ")
    ;  if (!atrasos.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório atrasado.</p>")
    ;  } else { 
    ; __append("<ul class=\"lista-aulas\">\n      ")
    ;  for (const a of atrasos) { 
    ; __append("<li><span class=\"hora\">")
    ; __append(escapeFn( U.fmtData(a.data).slice(0,5) ))
    ; __append("</span><span class=\"oque\"><b>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</b><small>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append(" · ")
    ; __append(escapeFn( a.disciplina ))
    ; __append(" · prazo era ")
    ; __append(escapeFn( U.fmtInstante(a.prazo) ))
    ; __append("</small></span></li>")
    ;  } 
    ; __append("\n    </ul>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\">\n    <div class=\"cartao-cab\"><h2>")
    ; __append( I('cancelar', 22) )
    ; __append("Cancelamentos fora do prazo</h2><a class=\"link-seta\" href=\"/adm/cancelamentos\">Abrir ")
    ; __append( I('seta', 18) )
    ; __append("</a></div>\n    ")
    ;  if (!cancelamentos.length) { 
    ; __append("<p class=\"vazio\">Nada para decidir.</p>")
    ;  } else { 
    ; __append("<ul class=\"lista-aulas\">\n      ")
    ;  for (const a of cancelamentos) { 
    ; __append("<li><span class=\"hora\">")
    ; __append(escapeFn( U.fmtData(a.data).slice(0,5) ))
    ; __append("</span><span class=\"oque\"><b>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</b><small>")
    ; __append(escapeFn( a.disciplina ))
    ; __append(" · ")
    ; __append(escapeFn( a.professor_nome ))
    ; __append(" · ")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("</small></span></li>")
    ;  } 
    ; __append("\n    </ul>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\">\n    <div class=\"cartao-cab\"><h2>")
    ; __append( I('repor', 22) )
    ; __append("Reposições para aprovar</h2><a class=\"link-seta\" href=\"/adm/reposicoes\">Abrir ")
    ; __append( I('seta', 18) )
    ; __append("</a></div>\n    ")
    ;  if (!reposicoes.length) { 
    ; __append("<p class=\"vazio\">Nada para aprovar.</p>")
    ;  } else { 
    ; __append("<ul class=\"lista-aulas\">\n      ")
    ;  for (const r of reposicoes) { 
    ; __append("<li><span class=\"hora\">")
    ; __append(escapeFn( U.fmtData(r.data).slice(0,5) ))
    ; __append("</span><span class=\"oque\"><b>")
    ; __append(escapeFn( r.professor_nome ))
    ; __append("</b><small>")
    ; __append(escapeFn( r.aluno_nome ))
    ; __append(" · CH ")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</small></span></li>")
    ;  } 
    ; __append("\n    </ul>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\">\n    <div class=\"cartao-cab\"><h2>")
    ; __append( I('doc', 22) )
    ; __append("Atestados recentes</h2><a class=\"link-seta\" href=\"/adm/atestados\">Abrir ")
    ; __append( I('seta', 18) )
    ; __append("</a></div>\n    ")
    ;  if (!atestados.length) { 
    ; __append("<p class=\"vazio\">Nenhum atestado nos últimos 7 dias.</p>")
    ;  } else { 
    ; __append("<ul class=\"lista-aulas\">\n      ")
    ;  for (const a of atestados) { 
    ; __append("<li><span class=\"hora\">")
    ; __append(escapeFn( U.fmtData(a.criado_em.slice(0,10)).slice(0,5) ))
    ; __append("</span><span class=\"oque\"><b>")
    ; __append(escapeFn( a.enviado_por ))
    ; __append("</b><small>")
    ; __append(escapeFn( a.descricao || 'Atestado' ))
    ; __append("</small></span><a class=\"btn btn-peq\" href=\"/arquivos/atestado/")
    ; __append(escapeFn( a.id ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Ver</a></li>")
    ;  } 
    ; __append("\n    </ul>")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/professor-form": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  p = __locals.p,
  erro = __locals.erro,
  csrf = __locals.csrf,
  vinculos = __locals.vinculos,
  U = __locals.U,
  disp = __locals.disp,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  rotul = __locals.rotul;
    ; __append( include('../partials/topo', { titulo: 'Professor' }) )
    ; __append("\n")
    ;  const editando = !!p.id; 
    ; __append("\n<div class=\"cab\"><h1>")
    ; __append(escapeFn( editando ? p.nome_completo : 'Cadastrar professor' ))
    ; __append("</h1><a class=\"btn\" href=\"/adm/professores\">Voltar</a></div>\n")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n<div class=\"dois\">\n<form method=\"post\" action=\"/adm/professores/")
    ; __append(escapeFn( editando ? p.id : 'novo' ))
    ; __append("?_csrf=")
    ; __append(escapeFn( csrf ))
    ; __append("\" enctype=\"multipart/form-data\" class=\"cartao\">\n  ")
    ;  if (editando) { 
    ; __append("<div class=\"perfil-topo\"><img class=\"foto\" src=\"/arquivos/foto/")
    ; __append(escapeFn( p.id ))
    ; __append("\" alt=\"Foto\"></div>")
    ;  } 
    ; __append("\n  <label>Nome completo (aparece fixo nos relatórios)<input name=\"nome_completo\" value=\"")
    ; __append(escapeFn( p.nome_completo || '' ))
    ; __append("\" required></label>\n  <div class=\"linha\">\n    <label>Usuário (login)<input name=\"username\" value=\"")
    ; __append(escapeFn( p.username || '' ))
    ; __append("\" required autocomplete=\"off\"></label>\n    <label>")
    ; __append(escapeFn( editando ? 'Nova senha (deixe em branco para manter)' : 'Senha inicial' ))
    ; __append("<input type=\"text\" name=\"senha\" ")
    ; __append(escapeFn( editando ? '' : 'required' ))
    ; __append(" minlength=\"6\" autocomplete=\"off\"></label>\n  </div>\n  <label>Disciplinas<input name=\"disciplinas\" value=\"")
    ; __append(escapeFn( p.disciplinas || '' ))
    ; __append("\"></label>\n  <div class=\"linha\">\n    <label>Aniversário<input type=\"date\" name=\"aniversario\" value=\"")
    ; __append(escapeFn( p.aniversario || '' ))
    ; __append("\"></label>\n    <label>Telefone<input name=\"telefone\" value=\"")
    ; __append(escapeFn( p.telefone || '' ))
    ; __append("\"></label>\n  </div>\n  <label>E-mail<input type=\"email\" name=\"email\" value=\"")
    ; __append(escapeFn( p.email || '' ))
    ; __append("\"></label>\n  <label>Foto<input type=\"file\" name=\"foto\" accept=\".jpg,.jpeg,.png,.webp\"></label>\n  <p class=\"dica\">No primeiro acesso o professor é obrigado a trocar a senha.</p>\n  <button class=\"btn btn-pri\">Salvar</button>\n</form>\n")
    ;  if (editando) { 
    ; __append("\n<div>\n  <div class=\"cartao\"><h2 style=\"margin-top:0\">Alunos vinculados</h2>\n    ")
    ;  if (!vinculos || !vinculos.length) { 
    ; __append("<p class=\"vazio\">Nenhum. Vincule pela ficha do aluno.</p>")
    ;  } else { 
    ; __append("\n    <table><tr><th>Aluno</th><th>Disciplina</th><th class=\"num\">Resp./h</th><th class=\"num\">Prof./h</th></tr>\n      ")
    ;  for (const v of vinculos) { 
    ; __append("<tr><td><a href=\"/adm/alunos/")
    ; __append(escapeFn( v.aluno_id ))
    ; __append("\">")
    ; __append(escapeFn( v.aluno_nome ))
    ; __append("</a>")
    ;  if (v.avulsa) { 
    ; __append(" <small>(avulsa")
    ; __append(escapeFn( v.encerrado ? ', concluída' : '' ))
    ; __append(")</small>")
    ;  } 
    ; __append("</td><td>")
    ; __append(escapeFn( v.disciplina ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(v.valor_hora_responsavel) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(v.valor_hora_professor) ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    </table>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\"><h2 style=\"margin-top:0\">Disponibilidade</h2>\n    ")
    ;  if (!disp || !disp.length) { 
    ; __append("<p class=\"vazio\">O professor ainda não informou horários.</p>")
    ;  } else { 
    ; __append("\n    <table>")
    ;  for (const d of disp) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( U.DIAS[d.dia_semana] ))
    ; __append("</td><td>")
    ; __append(escapeFn( d.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( d.hora_fim ))
    ; __append("</td><td>")
    ;  if (d.tipo === 'indisponivel') { 
    ; __append("<b class=\"txt-indisp\">INDISPONÍVEL</b>")
    ;  if (d.bairro) { 
    ; __append(" <small>(")
    ; __append(escapeFn( d.bairro ))
    ; __append(")</small>")
    ;  } 
    ;  } else { 
    ; __append("<span style=\"color:var(--ok)\">Disponível</span>")
    ;  } 
    ; __append("</td><td class=\"num\">")
    ; __append( include('../partials/excluir', { tipo: 'disponibilidade', id: d.id, aviso: 'Remover este horário?', rotulo: 'Remover' }) )
    ; __append("</td></tr>")
    ;  } 
    ; __append("</table>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\">")
    ; __append( include('../partials/excluir', { tipo: 'professor', id: p.id, aviso: 'Excluir este professor? Vínculos, aulas e relatórios dele também serão apagados.', rotulo: 'Excluir professor' }) )
    ; __append("</div>\n</div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/professores": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  lista = __locals.lista,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Professores' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('professores', 26) )
    ; __append("</span><div><h1>Professores</h1><small>Quem ensina na Lispector</small></div></div><a class=\"btn btn-pri\" href=\"/adm/professores/novo\">+ Cadastrar professor</a></div>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum professor cadastrado.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th></th><th>Nome completo</th><th>Login</th><th>Disciplinas</th><th>Aniversário</th><th>Telefone</th><th></th></tr>\n  ")
    ;  for (const p of lista) { 
    ; __append("\n    <tr><td><img class=\"foto\" style=\"width:40px;height:40px;border-width:1px\" src=\"/arquivos/foto/")
    ; __append(escapeFn( p.id ))
    ; __append("\" alt=\"\"></td>\n      <td><a href=\"/adm/professores/")
    ; __append(escapeFn( p.id ))
    ; __append("\">")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</a></td><td>")
    ; __append(escapeFn( p.username ))
    ; __append("</td><td>")
    ; __append(escapeFn( p.disciplinas ))
    ; __append("</td>\n      <td>")
    ; __append(escapeFn( p.aniversario ? U.fmtData(p.aniversario).slice(0,5) : '' ))
    ; __append("</td><td>")
    ; __append(escapeFn( p.telefone || '' ))
    ; __append("</td>\n      <td class=\"acoes\"><a class=\"btn btn-peq\" href=\"/adm/professores/")
    ; __append(escapeFn( p.id ))
    ; __append("\">Editar</a>\n        ")
    ; __append( include('../partials/excluir', { tipo: 'professor', id: p.id, aviso: 'Excluir o professor ' + p.nome_completo + '? Os vínculos, aulas e relatórios dele também serão apagados.' }) )
    ; __append("</td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/relatorios": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  ab = __locals.ab,
  professores = __locals.professores,
  query = __locals.query,
  alunos = __locals.alunos,
  lista = __locals.lista,
  U = __locals.U,
  csrf = __locals.csrf,
  ro = __locals.ro,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  rotul = __locals.rotul,
  volta = __locals.volta;
    ; __append( include('../partials/topo', { titulo: 'Relatórios' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('doc', 26) )
    ; __append("</span><div><h1>Relatórios e pendências</h1><small>Acompanhe relatórios, atrasos e situações que precisam de decisão.</small></div></div></div>\n")
    ; __append( include('../partials/abas-pend', { aba: 'relatorios' }) )
    ; __append("\n<form method=\"get\" class=\"cartao linha\" style=\"align-items:end\">\n  <label>Professor<select name=\"professor\"><option value=\"\">Todos</option>")
    ;  for (const p of professores) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\" ")
    ; __append(escapeFn( Number(query.professor) === p.id ? 'selected' : '' ))
    ; __append(">")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n  <label>Aluno<select name=\"aluno\"><option value=\"\">Todos</option>")
    ;  for (const a of alunos) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( a.id ))
    ; __append("\" ")
    ; __append(escapeFn( Number(query.aluno) === a.id ? 'selected' : '' ))
    ; __append(">")
    ; __append(escapeFn( a.nome ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n  <label>Mês<input type=\"month\" name=\"mes\" value=\"")
    ; __append(escapeFn( query.mes || '' ))
    ; __append("\"></label>\n  <div style=\"margin-bottom:12px\"><button class=\"btn\">Filtrar</button></div>\n</form>\n")
    ;  const voltarAqui = '/adm/relatorios?' + new URLSearchParams(Object.entries(query).filter(([k]) => ['professor','aluno','mes'].includes(k))).toString(); 
    ; __append("\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Data</th><th>Professor</th><th>Aluno</th><th>Disciplina</th><th class=\"num\">CH</th><th class=\"num\">Responsável</th><th class=\"num\">Professor</th><th></th></tr>\n  ")
    ;  for (const r of lista) { 
    ; __append("\n    <tr><td>")
    ; __append(escapeFn( U.fmtData(r.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.professor_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.disciplina ))
    ;  if (r.atrasado) { 
    ; __append("<br><small style=\"color:var(--vermelho)\">Entregue fora do prazo</small>")
    ;  } 
    ;  if (r.tipo === 'falta') { 
    ; __append("<br><small>Cancelada fora do prazo (cobrada)</small>")
    ;  } 
    ;  if (r.tipo === 'atraso') { 
    ; __append("<br><small style=\"color:var(--vermelho)\">Cobrada pela coordenação (relatório ainda não entregue)</small>")
    ;  } 
    ;  if (r.semanal) { 
    ; __append("<br><small>Relatório semanal</small>")
    ;  } 
    ;  if (r.retido) { 
    ; __append("<br><small>Valor do professor retido até ")
    ; __append(escapeFn( U.fmtData(r.liberado_em) ))
    ; __append("</small>")
    ;  } 
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</td>\n      <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(r.valor_responsavel) ))
    ;  if (r.fora_extrato) { 
    ; __append("<br><small style=\"color:var(--vermelho)\">Fora do extrato</small>")
    ;  } 
    ; __append("<br>\n        <form method=\"post\" action=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/pago\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"responsavel\"><input type=\"hidden\" name=\"valor\" value=\"")
    ; __append(escapeFn( r.pago_responsavel ? 0 : 1 ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( voltarAqui ))
    ; __append("\">\n          ")
    ;  if (r.pago_responsavel) { 
    ; __append("\n            <span class=\"tag tag-pago\">Pago")
    ; __append(escapeFn( r.forma_pagamento ? ' · ' + U.FORMAS[r.forma_pagamento] : '' ))
    ; __append("</span><br><button class=\"link-sec\" style=\"border:0;background:none;cursor:pointer;font-size:.8rem\" title=\"Voltar para em aberto\">desfazer</button>\n          ")
    ;  } else { 
    ; __append("\n            <span class=\"tag tag-aberto\">Em aberto</span><br>\n            <select name=\"forma\" style=\"width:auto;padding:2px 4px;font-size:.8rem\">")
    ;  for (const [k, v] of Object.entries(U.FORMAS)) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( k ))
    ; __append("\">")
    ; __append(escapeFn( v ))
    ; __append("</option>")
    ;  } 
    ; __append("</select>\n            <button class=\"btn btn-peq\">Dar baixa</button>\n          ")
    ;  } 
    ; __append("</form></td>\n      <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(r.valor_professor) ))
    ;  if (r.fora_contracheque) { 
    ; __append("<br><small style=\"color:var(--vermelho)\">Fora do contracheque</small>")
    ;  } 
    ; __append("<br>\n        <form method=\"post\" action=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/pago\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"professor\"><input type=\"hidden\" name=\"valor\" value=\"")
    ; __append(escapeFn( r.pago_professor ? 0 : 1 ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( voltarAqui ))
    ; __append("\">\n          <button class=\"tag ")
    ; __append(escapeFn( r.pago_professor ? 'tag-pago' : 'tag-aberto' ))
    ; __append("\" style=\"border:0;cursor:pointer\" title=\"Clique para alternar\">")
    ; __append(escapeFn( r.pago_professor ? 'Repassado' : 'A repassar' ))
    ; __append("</button></form></td>\n      <td><div class=\"acoes\">")
    ;  for (const [onde, campo, rot] of [['extrato', 'fora_extrato', 'extrato dos pais'], ['contracheque', 'fora_contracheque', 'contracheque']]) { if (onde === 'contracheque' && r.tipo === 'atraso') continue; 
    ; __append("\n          <form method=\"post\" action=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/incluir\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"onde\" value=\"")
    ; __append(escapeFn( onde ))
    ; __append("\"><input type=\"hidden\" name=\"valor\" value=\"")
    ; __append(escapeFn( r[campo] ? 'dentro' : 'fora' ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( voltarAqui ))
    ; __append("\">\n            <button class=\"btn btn-peq\" title=\"Sem aviso automático\">")
    ; __append(escapeFn( r[campo] ? '➕ Colocar no ' + rot : '➖ Tirar do ' + rot ))
    ; __append("</button></form>\n        ")
    ;  } 
    ; __append("\n        <a class=\"btn btn-peq\" href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("\">Ver</a><a class=\"btn btn-peq\" href=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Editar</a>\n        ")
    ; __append( include('../partials/excluir', { tipo: 'relatorio', id: r.id, aviso: 'Excluir esta aula dada? O relatório e o valor saem do contracheque e do extrato. O professor não é avisado.', rotulo: 'Excluir aula dada', voltar: voltarAqui }) )
    ; __append("</div></td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/reposicoes": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  ab = __locals.ab,
  pendentes = __locals.pendentes,
  a = __locals.a,
  dat = __locals.dat,
  fi = __locals.fi,
  s = __locals.s,
  y = __locals.y,
  U = __locals.U,
  csrf = __locals.csrf,
  historico = __locals.historico;
    ; __append( include('../partials/topo', { titulo: 'Reposições' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('repor', 26) )
    ; __append("</span><div><h1>Adicional de tempo (reposição)</h1><small>Acompanhe relatórios, atrasos e situações que precisam de decisão.</small></div></div></div>\n")
    ; __append( include('../partials/abas-pend', { aba: 'reposicoes' }) )
    ; __append("\n<div class=\"aviso aviso-info\">Aqui chegam os relatórios em que o professor informou <strong>adicional de tempo</strong>. Você decide se aprova a CH. O relatório só vale (e só entra nos valores) depois que você aprovar. Se devolver, o professor corrige e envia de novo.</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Aguardando sua decisão (")
    ; __append(escapeFn( pendentes.length ))
    ; __append(")</h2>\n  ")
    ;  if (!pendentes.length) { 
    ; __append("<p class=\"vazio\">Nada para aprovar agora.</p>")
    ;  } 
    ; __append("\n  ")
    ;  for (const x of pendentes) { const itens = JSON.parse(x.aulas_json || '[]'); const agendadas = x.agenda.map(a => ({ data: a.data, ini: a.hora_inicio, fim: a.hora_fim })); const chAg = agendadas.reduce((s, y) => s + U.chMinutos(y.ini, y.fim), 0); 
    ; __append("\n  <div class=\"cartao\" style=\"background:#fffaf0\">\n    <h3 style=\"margin-top:0\">")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append(" – ")
    ; __append(escapeFn( x.disciplina ))
    ; __append(" · Prof. ")
    ; __append(escapeFn( x.professor_nome ))
    ; __append("</h3>\n    <div class=\"linha\" style=\"align-items:start\">\n      <div><strong>Na agenda (CH ")
    ; __append(escapeFn( U.fmtCH(chAg) ))
    ; __append(")</strong><ul>")
    ;  for (const t of U.textoItens(agendadas)) { 
    ; __append("<li>")
    ; __append(escapeFn( t ))
    ; __append("</li>")
    ;  } 
    ; __append("</ul></div>\n      <div><strong>Aulas que o professor deu (CH ")
    ; __append(escapeFn( U.fmtCH(x.ch_minutos) ))
    ; __append(")</strong><ul>")
    ;  for (const t of U.textoItens(itens)) { 
    ; __append("<li>")
    ; __append(escapeFn( t ))
    ; __append("</li>")
    ;  } 
    ; __append("</ul></div>\n    </div>\n    <p><strong>Explicação do professor:</strong> ")
    ; __append(escapeFn( x.reposicao ))
    ; __append("</p>\n    <p class=\"dica\">Valor para o responsável: ")
    ; __append(escapeFn( U.fmtMoeda(x.valor_responsavel) ))
    ; __append(" · Professor recebe: ")
    ; __append(escapeFn( U.fmtMoeda(x.valor_professor) ))
    ; __append("</p>\n    <form method=\"post\" action=\"/adm/reposicoes/")
    ; __append(escapeFn( x.id ))
    ; __append("\">\n      <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n      <input name=\"resposta\" placeholder=\"Resposta ao professor (obrigatória para devolver)\">\n      <div class=\"acoes\" style=\"margin-top:6px\">\n        <button class=\"btn btn-pri\" name=\"decisao\" value=\"aprovar\">Aprovar</button>\n        <button class=\"btn btn-perigo\" name=\"decisao\" value=\"devolver\">Devolver para correção</button>\n        <a class=\"btn\" href=\"/relatorios/")
    ; __append(escapeFn( x.id ))
    ; __append("\">Ver relatório</a>\n        <a class=\"btn\" href=\"/adm/relatorios/")
    ; __append(escapeFn( x.id ))
    ; __append("/editar\">Corrigir eu mesma</a>\n      </div>\n    </form>\n  </div>\n  ")
    ;  } 
    ; __append("\n</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Já decididas</h2>\n  ")
    ;  if (!historico.length) { 
    ; __append("<p class=\"vazio\">Nenhuma ainda.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Professor</th><th>Aluno</th><th>CH</th><th>Decisão</th><th></th></tr>\n    ")
    ;  for (const x of historico) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.professor_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( U.fmtCH(x.ch_minutos) ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( x.reposicao_situacao === 'aprovada' ? 'Aprovada' : 'Devolvida' ))
    ;  if (x.reposicao_resposta) { 
    ; __append("<br><small>")
    ; __append(escapeFn( x.reposicao_resposta ))
    ; __append("</small>")
    ;  } 
    ; __append("</td>\n        <td><a href=\"/relatorios/")
    ; __append(escapeFn( x.id ))
    ; __append("\">Ver</a></td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/responsaveis": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  lista = __locals.lista,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Responsáveis' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('pais', 26) )
    ; __append("</span><div><h1>Pais e responsáveis</h1><small>Apenas cadastro, feito pela gestão: pais não entram no site</small></div></div><a class=\"btn btn-pri\" href=\"/adm/responsaveis/novo\">+ Cadastrar responsável</a></div>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum responsável cadastrado.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Nome</th><th>Alunos</th><th>Telefone</th><th class=\"num\">Qtd.</th><th class=\"num\">Em aberto</th><th></th></tr>\n  ")
    ;  for (const u of lista) { 
    ; __append("\n    <tr><td><a href=\"/adm/responsaveis/")
    ; __append(escapeFn( u.id ))
    ; __append("\">")
    ; __append(escapeFn( u.nome ))
    ; __append("</a></td><td>")
    ; __append(escapeFn( u.alunos_nomes || '—' ))
    ; __append("</td><td>")
    ; __append(escapeFn( u.telefone || '' ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( u.n_alunos ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(u.devendo) ))
    ; __append("</td>\n      <td class=\"acoes\"><a class=\"btn btn-peq\" href=\"/adm/responsaveis/")
    ; __append(escapeFn( u.id ))
    ; __append("\">Editar</a><a class=\"btn btn-peq\" href=\"/adm/extrato/")
    ; __append(escapeFn( u.id ))
    ; __append("\">Extrato</a>\n        ")
    ; __append( include('../partials/excluir', { tipo: 'responsavel', id: u.id, aviso: 'Excluir ' + u.nome + '? Os alunos dele, aulas e relatórios também serão apagados.' }) )
    ; __append("</td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "admin/responsavel-form": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  u = __locals.u,
  erro = __locals.erro,
  aulasSemana = __locals.aulasSemana,
  aula = __locals.aula,
  sem = __locals.sem,
  subtitul = __locals.subtitul,
  mostr = __locals.mostr,
  navBas = __locals.navBas,
  csrf = __locals.csrf,
  alunos = __locals.alunos,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  rotul = __locals.rotul;
    ; __append( include('../partials/topo', { titulo: 'Responsável' }) )
    ; __append("\n")
    ;  const editando = !!u.id; 
    ; __append("\n<div class=\"cab\"><h1>")
    ; __append(escapeFn( editando ? u.nome : 'Cadastrar responsável' ))
    ; __append("</h1><a class=\"btn\" href=\"/adm/responsaveis\">Voltar</a></div>\n")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n")
    ;  if (editando && typeof aulasSemana !== 'undefined') { 
    ; __append( include('../partials/planilha', { aulas: aulasSemana, sem, titulo: 'Agenda semanal dos alunos', subtitulo: 'Responsável: ' + u.nome, mostra: 'ambos', navBase: '?' }) )
    ;  } 
    ; __append("\n<div class=\"dois\">\n<form method=\"post\" action=\"/adm/responsaveis/")
    ; __append(escapeFn( editando ? u.id : 'novo' ))
    ; __append("\" class=\"cartao\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <label>Nome<input name=\"nome\" value=\"")
    ; __append(escapeFn( u.nome || '' ))
    ; __append("\" required></label>\n  <div class=\"linha\">\n    <label>Telefone<input name=\"telefone\" value=\"")
    ; __append(escapeFn( u.telefone || '' ))
    ; __append("\"></label>\n    <label>E-mail<input type=\"email\" name=\"email\" value=\"")
    ; __append(escapeFn( u.email || '' ))
    ; __append("\"></label>\n  </div>\n  <p class=\"dica\">Pais e responsáveis não entram no site: o cadastro é só para a gestão.</p>\n  <div class=\"acoes\"><button class=\"btn btn-pri\">Salvar</button>")
    ;  if (editando) { 
    ; __append("<a class=\"btn\" href=\"/adm/extrato/")
    ; __append(escapeFn( u.id ))
    ; __append("\">Ver extrato</a>")
    ;  } 
    ; __append("</div>\n</form>\n")
    ;  if (editando) { 
    ; __append("\n<div class=\"cartao\"><div class=\"cab\"><h2 style=\"margin:0\">Alunos</h2><a class=\"btn btn-peq\" href=\"/adm/alunos/novo?responsavel=")
    ; __append(escapeFn( u.id ))
    ; __append("\">+ Aluno</a></div>\n  ")
    ;  if (!alunos || !alunos.length) { 
    ; __append("<p class=\"vazio\">Nenhum aluno cadastrado para este responsável.</p>")
    ;  } else { 
    ; __append("\n  <table>")
    ;  for (const a of alunos) { 
    ; __append("<tr><td><a href=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( a.nome ))
    ; __append("</a></td><td>")
    ; __append(escapeFn( a.ano_serie ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("</table>")
    ;  } 
    ; __append("\n  <div style=\"margin-top:14px\">")
    ; __append( include('../partials/excluir', { tipo: 'responsavel', id: u.id, aviso: 'Excluir este responsável? Alunos, aulas e relatórios também serão apagados.', rotulo: 'Excluir responsável' }) )
    ; __append("</div>\n</div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "atestados": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  acao = __locals.acao,
  csrf = __locals.csrf,
  alunos = __locals.alunos,
  lista = __locals.lista,
  U = __locals.U;
    ; __append( include('partials/topo', { titulo: 'Atestados' }) )
    ; __append("\n<h1>Atestados</h1>\n<div class=\"dois\">\n  <form method=\"post\" action=\"")
    ; __append(escapeFn( acao ))
    ; __append("?_csrf=")
    ; __append(escapeFn( csrf ))
    ; __append("\" enctype=\"multipart/form-data\" class=\"cartao\">\n    <h2 style=\"margin-top:0\">Enviar atestado</h2>\n    ")
    ;  if (alunos) { 
    ; __append("\n      <label>Aluno(a)\n        <select name=\"aluno_id\" required>\n          ")
    ;  for (const a of alunos) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( a.nome ))
    ; __append("</option>")
    ;  } 
    ; __append("\n        </select>\n      </label>\n    ")
    ;  } 
    ; __append("\n    <div class=\"linha\">\n      <label>De<input type=\"date\" name=\"data_inicio\"></label>\n      <label>Até<input type=\"date\" name=\"data_fim\"></label>\n    </div>\n    <label>Observação<textarea name=\"descricao\" rows=\"3\" placeholder=\"Opcional\"></textarea></label>\n    <label>Arquivo (PDF ou foto, até 4 MB)<input type=\"file\" name=\"arquivo\" accept=\".pdf,.jpg,.jpeg,.png,.webp,.heic\" required></label>\n    <button class=\"btn btn-pri\">Enviar à coordenação</button>\n  </form>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Enviados</h2>\n    ")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum atestado enviado.</p>")
    ;  } else { 
    ; __append("\n    <div class=\"tabela-wrap\"><table>\n      <tr><th>Enviado em</th>")
    ;  if (alunos) { 
    ; __append("<th>Aluno</th>")
    ;  } 
    ; __append("<th>Período</th><th></th></tr>\n      ")
    ;  for (const a of lista) { 
    ; __append("\n        <tr><td>")
    ; __append(escapeFn( U.fmtData(a.criado_em.slice(0,10)) ))
    ; __append("</td>")
    ;  if (alunos) { 
    ; __append("<td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</td>")
    ;  } 
    ; __append("\n          <td>")
    ; __append(escapeFn( a.data_inicio ? U.fmtData(a.data_inicio) : '' ))
    ; __append(escapeFn( a.data_fim ? ' a ' + U.fmtData(a.data_fim) : '' ))
    ; __append("</td>\n          <td><a href=\"/arquivos/atestado/")
    ; __append(escapeFn( a.id ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Ver arquivo</a></td></tr>\n      ")
    ;  } 
    ; __append("\n    </table></div>\n    ")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "contracheque": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  cc = __locals.cc,
  user = __locals.user,
  base = __locals.base,
  U = __locals.U,
  mes = __locals.mes,
  liberado = __locals.liberado,
  liberaTexto = __locals.liberaTexto,
  empresa = __locals.empresa,
  cnpj = __locals.cnpj,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  volta = __locals.volta,
  csrf = __locals.csrf;
    ; __append( include('partials/topo', { titulo: 'Contracheque' }) )
    ; __append("\n")
    ;  const p = cc.prof; const adm = user.role === 'admin'; 
    ; __append("\n<div class=\"cab nao-imprimir\">\n  <h1>Contracheque</h1>\n  <div class=\"acoes\">\n    <div class=\"nav-per\"><a href=\"")
    ; __append(escapeFn( base ))
    ; __append("mes=")
    ; __append(escapeFn( U.somarMes(mes, -1) ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( mes.slice(5) ))
    ; __append("/")
    ; __append(escapeFn( mes.slice(0,4) ))
    ; __append("</strong><a href=\"")
    ; __append(escapeFn( base ))
    ; __append("mes=")
    ; __append(escapeFn( U.somarMes(mes, 1) ))
    ; __append("\">›</a></div>\n    ")
    ;  if (liberado) { 
    ; __append("<button type=\"button\" class=\"btn btn-pri\" onclick=\"window.print()\">Imprimir / salvar em PDF</button>")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ;  if (!liberado) { 
    ; __append("\n  <div class=\"cartao\"><p class=\"vazio\">O contracheque de ")
    ; __append(escapeFn( U.fmtMes(mes) ))
    ; __append(" fica disponível em <strong>")
    ; __append(escapeFn( liberaTexto ))
    ; __append("</strong> (último dia do mês às 20h).</p>\n  <p style=\"text-align:center\"><a class=\"btn\" href=\"/professor/saldo\">Ver meu saldo</a></p></div>\n")
    ;  } else { 
    ; __append("\n<div class=\"doc\">\n  <div class=\"doc-cab\">\n    <img src=\"/img/logo.png\" alt=\"Lispector\">\n    <div class=\"doc-id\"><strong>Demonstrativo de pagamento</strong>Prestação de serviços de aulas particulares<br>Referência: ")
    ; __append(escapeFn( U.fmtMes(mes) ))
    ; __append("</div>\n  </div>\n  <div class=\"doc-dados\">\n    <div><small>Contratante</small><br><strong>")
    ; __append(escapeFn( empresa ))
    ; __append("</strong><br>CNPJ ")
    ; __append(escapeFn( cnpj ))
    ; __append("</div>\n    <div><small>Prestador(a) de serviços</small><br><strong>")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</strong>")
    ;  if (p.email) { 
    ; __append("<br>")
    ; __append(escapeFn( p.email ))
    ;  } 
    ; __append("</div>\n  </div>\n  <h3>Aulas do mês</h3>\n  ")
    ;  if (!cc.linhas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula neste mês.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Horário</th><th>Aluno</th><th>Disciplina</th><th class=\"num\">CH</th><th class=\"num\">Valor/hora</th><th class=\"num\">Valor</th><th>Situação</th></tr>\n    ")
    ;  for (const x of cc.linhas) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.semanal ? 'Semana' : x.hora_inicio + '–' + x.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( x.disciplina ))
    ;  if (x.tipo === 'falta') { 
    ; __append("<br><small>Cancelada fora do prazo (paga como aula dada)</small>")
    ;  } 
    ; __append("</td>\n        <td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(x.ch_minutos) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_hora_professor) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_professor) ))
    ; __append("</td>\n        <td>")
    ;  if (x.retido) { 
    ; __append("<b class=\"txt-indisp\">Valor retido</b><br><small>Relatório entregue com atraso. Saldo liberado em ")
    ; __append(escapeFn( U.fmtData(x.liberado_em) ))
    ; __append("</small>\n          ")
    ;  } else { 
    ; __append(escapeFn( x.pago_professor ? 'Pago' + (x.pago_professor_em ? ' em ' + U.fmtData(x.pago_professor_em.slice(0,10)) : '') : 'A pagar' ))
    ;  } 
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n    <tfoot><tr><td colspan=\"4\">")
    ; __append(escapeFn( cc.linhas.length ))
    ; __append(" relatório(s)</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(cc.ch) ))
    ; __append("</td><td></td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(cc.total) ))
    ; __append("</td><td></td></tr></tfoot>\n  </table></div>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  if (cc.liberadas.length) { 
    ; __append("\n  <h3>Valor retido de meses anteriores, liberado neste mês</h3>\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data da aula</th><th>Aluno</th><th>Disciplina</th><th class=\"num\">Valor</th></tr>\n    ")
    ;  for (const x of cc.liberadas) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.disciplina ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_professor) ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  if (cc.adiantamentos.length || adm) { 
    ; __append("\n  <h3>Adiantamentos</h3>\n  ")
    ;  if (!cc.adiantamentos.length) { 
    ; __append("<p class=\"dica\">Nenhum adiantamento neste mês.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Descrição</th><th class=\"num\">Valor</th>")
    ;  if (adm) { 
    ; __append("<th class=\"nao-imprimir\"></th>")
    ;  } 
    ; __append("</tr>\n    ")
    ;  for (const x of cc.adiantamentos) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.descricao || 'Adiantamento' ))
    ; __append("</td><td class=\"num\">– ")
    ; __append(escapeFn( U.fmtMoeda(x.valor) ))
    ; __append("</td>\n      ")
    ;  if (adm) { 
    ; __append("<td class=\"nao-imprimir\">")
    ; __append( include('partials/excluir', { tipo: 'adiantamento', id: x.id, aviso: 'Excluir este adiantamento?', voltar: base + 'mes=' + mes }) )
    ; __append("</td>")
    ;  } 
    ; __append("</tr>")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  } 
    ; __append("\n  <table class=\"resumo-cc\" style=\"margin-top:14px\">\n    <tr><td>Valor das aulas do mês</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(cc.total) ))
    ; __append("</td></tr>\n    ")
    ;  if (cc.retido) { 
    ; __append("<tr><td>(–) Valor retido (relatórios com atraso)</td><td class=\"num\">– ")
    ; __append(escapeFn( U.fmtMoeda(cc.retido) ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    ")
    ;  if (cc.liberado) { 
    ; __append("<tr><td>(+) Valor retido do mês anterior, liberado</td><td class=\"num\">+ ")
    ; __append(escapeFn( U.fmtMoeda(cc.liberado) ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    ")
    ;  if (cc.adiantado) { 
    ; __append("<tr><td>(–) Adiantamentos</td><td class=\"num\">– ")
    ; __append(escapeFn( U.fmtMoeda(cc.adiantado) ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    <tr class=\"total\"><td><b>Total a receber</b></td><td class=\"num\"><b>")
    ; __append(escapeFn( U.fmtMoeda(cc.liquido) ))
    ; __append("</b></td></tr>\n    <tr><td>Já pago</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(cc.pago) ))
    ; __append("</td></tr>\n  </table>\n  <div class=\"assinaturas\"><div>")
    ; __append(escapeFn( empresa ))
    ; __append("</div><div>")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</div></div>\n</div>\n")
    ;  if (adm) { 
    ; __append("\n<form method=\"post\" action=\"/adm/adiantamentos\" class=\"cartao nao-imprimir\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"professor_id\" value=\"")
    ; __append(escapeFn( p.user_id ))
    ; __append("\">\n  <h2 style=\"margin-top:0\">Lançar adiantamento para ")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</h2>\n  <div class=\"linha\">\n    <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( U.hoje().slice(0,7) === mes ? U.hoje() : mes + '-01' ))
    ; __append("\" required></label>\n    <label>Valor (R$)<input name=\"valor\" inputmode=\"decimal\" required></label>\n    <label>Descrição<input name=\"descricao\" placeholder=\"Ex.: adiantamento pedido pela professora\"></label>\n  </div>\n  <p class=\"dica\">O adiantamento é descontado no contracheque do mês da data informada.</p>\n  <button class=\"btn btn-pri\">Lançar adiantamento</button>\n</form>\n")
    ;  } 
    ; __append("\n")
    ;  } 
    ; __append("\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "erro": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titulo = __locals.titulo,
  mensagem = __locals.mensagem;
    ; __append( include('partials/topo', { titulo }) )
    ; __append("\n<div class=\"cartao centro\">\n  <h1>")
    ; __append(escapeFn( titulo ))
    ; __append("</h1>\n  ")
    ;  if (mensagem) { 
    ; __append("<p>")
    ; __append(escapeFn( mensagem ))
    ; __append("</p>")
    ;  } 
    ; __append("\n  <p><a class=\"btn\" href=\"/\">Voltar ao início</a></p>\n</div>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "extrato": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  resp = __locals.resp,
  base = __locals.base,
  U = __locals.U,
  mes = __locals.mes,
  linkWhats = __locals.linkWhats,
  ex = __locals.ex,
  csrf = __locals.csrf,
  removidos = __locals.removidos,
  ajustes = __locals.ajustes;
    ; __append( include('partials/topo', { titulo: 'Extrato do mês' }) )
    ; __append("\n<div class=\"cab nao-imprimir\">\n  <div><h1>Extrato dos pais</h1><small><a href=\"/adm/responsaveis/")
    ; __append(escapeFn( resp.id ))
    ; __append("\">")
    ; __append(escapeFn( resp.nome ))
    ; __append("</a></small></div>\n  <div class=\"acoes\">\n    <div class=\"nav-per\"><a href=\"")
    ; __append(escapeFn( base ))
    ; __append("mes=")
    ; __append(escapeFn( U.somarMes(mes, -1) ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( mes.slice(5) ))
    ; __append("/")
    ; __append(escapeFn( mes.slice(0,4) ))
    ; __append("</strong><a href=\"")
    ; __append(escapeFn( base ))
    ; __append("mes=")
    ; __append(escapeFn( U.somarMes(mes, 1) ))
    ; __append("\">›</a></div>\n    <button type=\"button\" class=\"btn btn-pri\" onclick=\"window.print()\">Imprimir / salvar em PDF</button>\n    ")
    ;  if (linkWhats) { 
    ; __append("<a class=\"btn btn-whats-peq\" href=\"")
    ; __append(escapeFn( linkWhats ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Enviar resumo no WhatsApp</a>")
    ;  } 
    ; __append("\n  </div>\n</div>\n<div class=\"doc\">\n  <div class=\"doc-cab\">\n    <img src=\"/img/logo.png\" alt=\"Lispector\">\n    <div class=\"doc-id\"><strong>Extrato de aulas</strong>Referência: ")
    ; __append(escapeFn( U.fmtMes(mes) ))
    ; __append("<br>Responsável: ")
    ; __append(escapeFn( resp.nome ))
    ; __append("</div>\n  </div>\n  ")
    ;  if (!ex.linhas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula neste mês.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Horário</th><th>Aluno</th><th>Disciplina</th><th>Professor(a)</th><th>Situação</th><th class=\"num\">Valor cobrado</th><th class=\"nao-imprimir\"></th></tr>\n    ")
    ;  for (const l of ex.linhas) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.diaSemana(l.data).slice(0,3) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(l.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( l.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( l.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( l.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( l.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( l.professor_nome ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( l.situacao ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( l.cobrada ? U.fmtMoeda(l.valor) + (l.pago ? ' (pago)' : '') : '–' ))
    ; __append("</td>\n        <td class=\"nao-imprimir\">")
    ;  if (l.rel_id) { 
    ; __append("\n          <details class=\"corrigir\"><summary class=\"btn btn-peq\">Corrigir</summary>\n            <form method=\"post\" action=\"/adm/extrato/")
    ; __append(escapeFn( resp.id ))
    ; __append("/linha/")
    ; __append(escapeFn( l.rel_id ))
    ; __append("\">\n              <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"mes\" value=\"")
    ; __append(escapeFn( mes ))
    ; __append("\">\n              <label>Novo valor (R$)<input name=\"valor\" inputmode=\"decimal\" value=\"")
    ; __append(escapeFn( String(l.valor).replace('.', ',') ))
    ; __append("\"></label>\n              <label>Motivo da correção<input name=\"motivo\" required placeholder=\"Ex.: erro na hora do lançamento\"></label>\n              <div class=\"acoes\">\n                <button class=\"btn btn-peq btn-pri\" name=\"acao\" value=\"valor\">Salvar valor</button>\n                <button class=\"btn btn-peq\" name=\"acao\" value=\"recalcular\" title=\"Usa o valor por hora que está hoje no cadastro do aluno\">Recalcular pelo valor atual</button>\n                <button class=\"btn btn-peq btn-perigo\" name=\"acao\" value=\"excluir\">Excluir do extrato</button>\n              </div>\n            </form>\n          </details>\n        ")
    ;  } 
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  if (ex.pagamentos.length) { 
    ; __append("\n  <h3>Pagamentos recebidos</h3>\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Forma</th><th>Observação</th><th class=\"num\">Valor</th><th class=\"nao-imprimir\"></th></tr>\n    ")
    ;  for (const p of ex.pagamentos) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(p.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( U.FORMAS[p.forma] || p.forma || '' ))
    ; __append("</td><td>")
    ; __append(escapeFn( p.obs || '' ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(p.valor) ))
    ; __append("</td>\n        <td class=\"nao-imprimir\"><details class=\"corrigir\"><summary class=\"btn btn-peq btn-perigo\">Excluir</summary>\n          <form method=\"post\" action=\"/adm/extrato/")
    ; __append(escapeFn( resp.id ))
    ; __append("/pagamento/")
    ; __append(escapeFn( p.id ))
    ; __append("/excluir\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n            <label>Motivo<input name=\"motivo\" required placeholder=\"Ex.: lançado em duplicidade\"></label><button class=\"btn btn-peq btn-perigo\">Excluir pagamento</button></form></details></td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n  <div class=\"doc-total\"><span>Total cobrado: <b>")
    ; __append(escapeFn( U.fmtMoeda(ex.cobrado) ))
    ; __append("</b></span><span>Pago: <b>")
    ; __append(escapeFn( U.fmtMoeda(ex.pago) ))
    ; __append("</b></span><span>Em aberto: <b>")
    ; __append(escapeFn( U.fmtMoeda(ex.aberto) ))
    ; __append("</b></span>")
    ;  if (ex.credito) { 
    ; __append("<span>Crédito: <b>")
    ; __append(escapeFn( U.fmtMoeda(ex.credito) ))
    ; __append("</b></span>")
    ;  } 
    ; __append("</div>\n  <p class=\"dica\" style=\"margin-top:16px\">Regra: cancelamento sem custo até as 12h do dia (aulas à tarde) ou até o dia anterior (aulas pela manhã). Aulas canceladas fora do prazo e sem atestado médico são cobradas como aula dada. Com atestado, a aula é remarcada e não é cobrada.</p>\n</div>\n\n<div class=\"dois nao-imprimir\">\n  <form method=\"post\" action=\"/adm/extrato/")
    ; __append(escapeFn( resp.id ))
    ; __append("/pagamento\" class=\"cartao\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"mes\" value=\"")
    ; __append(escapeFn( mes ))
    ; __append("\">\n    <h2 style=\"margin-top:0\">Registrar pagamento</h2>\n    <p class=\"dica\">Use quando o responsável pagar <strong>uma parte</strong> (ex.: metade) ou <strong>tudo</strong>. O saldo em aberto é recalculado na hora.</p>\n    <div class=\"linha\">\n      <label>Valor pago (R$)<input name=\"valor\" inputmode=\"decimal\" required placeholder=\"")
    ; __append(escapeFn( ex.aberto ? String(ex.aberto).replace('.', ',') : '0,00' ))
    ; __append("\"></label>\n      <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( U.hoje() ))
    ; __append("\" required></label>\n      <label>Forma<select name=\"forma\">")
    ;  for (const [k, v] of Object.entries(U.FORMAS)) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( k ))
    ; __append("\">")
    ; __append(escapeFn( v ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n    </div>\n    <label>Observação (opcional)<input name=\"obs\" placeholder=\"Ex.: metade do mês\"></label>\n    <div class=\"acoes\"><button class=\"btn btn-pri\">Registrar pagamento</button>\n      ")
    ;  if (ex.aberto > 0) { 
    ; __append("<button type=\"button\" class=\"btn\" onclick=\"this.form.valor.value='")
    ; __append(escapeFn( String(ex.aberto).replace('.', ',') ))
    ; __append("'\">Pagou tudo (")
    ; __append(escapeFn( U.fmtMoeda(ex.aberto) ))
    ; __append(")</button>\n      <button type=\"button\" class=\"btn\" onclick=\"this.form.valor.value='")
    ; __append(escapeFn( String(Math.round(ex.aberto * 50) / 100).replace('.', ',') ))
    ; __append("'\">Pagou metade</button>")
    ;  } 
    ; __append("</div>\n  </form>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Correções deste mês</h2>\n    ")
    ;  if (removidos.length) { 
    ; __append("\n      <h3>Itens excluídos do extrato</h3>\n      <table>")
    ;  for (const r of removidos) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( U.fmtData(r.data) ))
    ; __append(" · ")
    ; __append(escapeFn( r.aluno_nome ))
    ; __append(" (")
    ; __append(escapeFn( r.disciplina ))
    ; __append(")</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(r.valor_responsavel) ))
    ; __append("</td>\n        <td><form method=\"post\" action=\"/adm/extrato/")
    ; __append(escapeFn( resp.id ))
    ; __append("/linha/")
    ; __append(escapeFn( r.id ))
    ; __append("\" class=\"acoes\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"acao\" value=\"voltar\">\n          <input name=\"motivo\" required placeholder=\"Motivo\" style=\"width:140px;margin:0\"><button class=\"btn btn-peq\">Colocar de volta</button></form></td></tr>")
    ;  } 
    ; __append("</table>\n    ")
    ;  } 
    ; __append("\n    ")
    ;  if (!ajustes.length) { 
    ; __append("<p class=\"vazio\">Nenhuma correção neste mês.</p>")
    ;  } else { 
    ; __append("\n      <h3>Histórico</h3>\n      <ul class=\"historico\">")
    ;  for (const a of ajustes) { 
    ; __append("<li><small>")
    ; __append(escapeFn( U.fmtData(a.criado_em.slice(0,10)) ))
    ; __append(" ")
    ; __append(escapeFn( a.criado_em.slice(11,16) ))
    ; __append("</small><br>")
    ; __append(escapeFn( a.descricao ))
    ; __append("<br><small>Motivo: ")
    ; __append(escapeFn( a.motivo ))
    ; __append("</small></li>")
    ;  } 
    ; __append("</ul>\n    ")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "login": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  chei = __locals.chei,
  erro = __locals.erro,
  csrf = __locals.csrf,
  I = __locals.I,
  username = __locals.username,
  whatsappLink = __locals.whatsappLink,
  U = __locals.U;
    ; __append( include('partials/topo', { titulo: 'Entrar', cheio: true }) )
    ; __append("\n<div class=\"entrar\">\n  <div class=\"entrar-foto\" role=\"img\" aria-label=\"Professora acompanhando dois alunos nos estudos\">\n    <div class=\"entrar-frase\">\n      <h2>Aprender fica mais leve com acompanhamento de verdade.</h2>\n      <hr>\n      <span>Lispector Belém · Aulas particulares e Reforço Escolar</span>\n    </div>\n  </div>\n  <div class=\"entrar-caixa\">\n    <img src=\"/img/logo.png\" alt=\"Lispector – Aulas particulares e Reforço Escolar\" class=\"logo-grande\">\n    <h1>Entrar na plataforma</h1>\n    <p class=\"sub\">Acesse com seu usuário e senha para continuar.</p>\n    ")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n    <form method=\"post\" action=\"/login\">\n      <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n      <label>Usuário<span class=\"campo-ic\">")
    ; __append( I('usuario', 20) )
    ; __append("<input name=\"username\" value=\"")
    ; __append(escapeFn( username ))
    ; __append("\" autocomplete=\"username\" required autofocus placeholder=\"Digite seu usuário\"></span></label>\n      <label>Senha<span class=\"campo-ic\"><svg class=\"ic\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 10.5V7.5a4 4 0 0 1 8 0v3\"/></svg><input type=\"password\" name=\"password\" autocomplete=\"current-password\" required placeholder=\"Digite sua senha\"></span></label>\n      <p style=\"text-align:right;margin:-4px 0 16px\"><a href=\"")
    ; __append(escapeFn( whatsappLink() ))
    ; __append("\" target=\"_blank\" rel=\"noopener\" style=\"font-weight:700;text-decoration:none\">Esqueci minha senha</a></p>\n      <button class=\"btn btn-pri largo\">Entrar ")
    ; __append( I('seta', 20) )
    ; __append("</button>\n    </form>\n    <div class=\"perfis-entrar\" aria-label=\"Quem usa a plataforma\">\n      <div><span class=\"bola\">")
    ; __append( I('relatorios', 22) )
    ; __append("</span>Gestão</div>\n      <div><span class=\"bola\">")
    ; __append( I('livro', 22) )
    ; __append("</span>Professor</div>\n    </div>\n  </div>\n  <div class=\"entrar-rodape\"><span>© ")
    ; __append(escapeFn( U.hoje().slice(0, 4) ))
    ; __append(" Lispector. Todos os direitos reservados.</span><span>Aulas particulares e Reforço Escolar</span></div>\n</div>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "partials/abas-pend": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
pend = __locals.pend,
  pen = __locals.pen,
  aba = __locals.aba,
  ab = __locals.ab,
  I = __locals.I;
    ;  const p = typeof pend !== 'undefined' && pend ? pend : {}; const atual = typeof aba !== 'undefined' ? aba : '';
   const abas = [['/adm/relatorios','Relatórios','doc','relatorios','b-azul',0],['/adm/atrasos','Atrasos','relogio','atrasos','b-lar',p.atrasos],['/adm/cancelamentos','Cancelamentos','cancelar','cancelamentos','b-verm',p.cancelamentos],['/adm/reposicoes','Reposições','repor','reposicoes','b-azul',p.reposicoes],['/adm/atestados','Atestados','doc','atestados','b-roxo',p.atestados]]; 
    ; __append("\n<nav class=\"abas nao-imprimir\" aria-label=\"Relatórios e pendências\">\n  ")
    ;  for (const [href, rot, ic, k, cor, n] of abas) { 
    ; __append("\n    <a class=\"aba ")
    ; __append(escapeFn( atual === k ? 'ativa' : '' ))
    ; __append("\" href=\"")
    ; __append(escapeFn( href ))
    ; __append("\"><span class=\"bola ")
    ; __append(escapeFn( cor ))
    ; __append("\">")
    ; __append( I(ic, 20) )
    ; __append("</span>")
    ; __append(escapeFn( rot ))
    ;  if (n) { 
    ; __append("<span class=\"n\">")
    ; __append(escapeFn( n ))
    ; __append("</span>")
    ;  } 
    ; __append("</a>\n  ")
    ;  } 
    ; __append("\n</nav>\n")
  return __output;

},
  "partials/excluir": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
tipo = __locals.tipo,
  id = __locals.id,
  aviso = __locals.aviso,
  csrf = __locals.csrf,
  voltar = __locals.voltar,
  rotulo = __locals.rotulo,
  rotul = __locals.rotul;
    ; __append("<form method=\"post\" action=\"/adm/excluir/")
    ; __append(escapeFn( tipo ))
    ; __append("/")
    ; __append(escapeFn( id ))
    ; __append("\" onsubmit=\"return confirm('")
    ; __append(escapeFn( aviso ))
    ; __append("')\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">")
    ;  if (typeof voltar !== 'undefined') { 
    ; __append("<input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( voltar ))
    ; __append("\">")
    ;  } 
    ; __append("\n  <button class=\"btn btn-peq btn-perigo\">")
    ; __append(escapeFn( typeof rotulo !== 'undefined' ? rotulo : 'Excluir' ))
    ; __append("</button>\n</form>\n")
  return __output;

},
  "partials/ficha-aluno": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
a = __locals.a;
    ; __append("<dl class=\"ficha\">\n  <div><dt>Nome do responsável</dt><dd>")
    ; __append(escapeFn( a.nome_responsavel ))
    ; __append("</dd></div>\n  <div><dt>Nome do aluno</dt><dd>")
    ; __append(escapeFn( a.nome ))
    ; __append("</dd></div>\n  <div><dt>Escola</dt><dd>")
    ; __append(escapeFn( a.escola || '—' ))
    ; __append("</dd></div>\n  <div><dt>Ano/Série</dt><dd>")
    ; __append(escapeFn( a.ano_serie || '—' ))
    ; __append("</dd></div>\n  <div><dt>Endereço</dt><dd>")
    ; __append(escapeFn( a.endereco || '—' ))
    ; __append("</dd></div>\n  <div><dt>Disciplinas</dt><dd>")
    ; __append(escapeFn( a.disciplinas || '—' ))
    ; __append("</dd></div>\n  <div><dt>Aluno neurodivergente</dt><dd>")
    ; __append(escapeFn( a.neurodivergente ? 'Sim' : 'Não' ))
    ; __append("</dd></div>\n</dl>\n")
  return __output;

},
  "partials/fixas": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
Lista = __locals.Lista,
  de = __locals.de,
  aulas = __locals.aulas,
  fixas = __locals.fixas,
  com = __locals.com,
  bot = __locals.bot,
  es = __locals.es,
  Receb = __locals.Receb,
  voltarPara = __locals.voltarPara,
  mostrarAluno = __locals.mostrarAluno,
  U = __locals.U,
  acao = __locals.acao,
  rot = __locals.rot,
  classe = __locals.classe,
  aviso = __locals.aviso,
  csrf = __locals.csrf;
    ; __append("\n")
    ;  if (!fixas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula fixa.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Dia e horário</th>")
    ;  if (mostrarAluno) { 
    ; __append("<th>Aluno</th>")
    ;  } 
    ; __append("<th>Professor – disciplina</th><th>Situação</th><th></th></tr>\n  ")
    ;  for (const f of fixas) { 
    ; __append("\n    <tr><td>Toda ")
    ; __append(escapeFn( U.DIAS[f.dia_semana].toLowerCase() ))
    ; __append("<br>")
    ; __append(escapeFn( f.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( f.hora_fim ))
    ; __append("</td>\n      ")
    ;  if (mostrarAluno) { 
    ; __append("<td><a href=\"/adm/alunos/")
    ; __append(escapeFn( f.aluno_id ))
    ; __append("\">")
    ; __append(escapeFn( f.aluno_nome ))
    ; __append("</a></td>")
    ;  } 
    ; __append("\n      <td>")
    ; __append(escapeFn( f.professor_nome ))
    ; __append(" – ")
    ; __append(escapeFn( f.disciplina ))
    ; __append("</td>\n      <td>")
    ;  if (!f.ativa) { 
    ; __append("<span class=\"tag tag-cancelada\" style=\"text-decoration:none\">Suspensa</span>")
    ;  } else if (f.confirmada) { 
    ; __append("<span class=\"tag tag-confirmada\">Ativa · confirmada</span>")
    ;  } else { 
    ; __append("<span class=\"tag tag-nao_confirmada\">Ativa · a confirmar</span>")
    ;  } 
    ; __append("\n        ")
    ;  if (f.ativa && f.recusada_em) { 
    ; __append("<br><span class=\"tag\" style=\"background:#fde8e8;color:var(--vermelho)\">Recusada pelo professor</span>")
    ;  if (f.recusa_motivo) { 
    ; __append("<br><small>")
    ; __append(escapeFn( f.recusa_motivo ))
    ; __append("</small>")
    ;  } 
    ;  } else if (f.ativa && f.ciente_em) { 
    ; __append("<br><small style=\"color:var(--ok)\">✓ Professor ciente</small>")
    ;  } 
    ; __append("</td>\n      <td><div class=\"acoes\">\n        ")
    ;  const botao = (acao, rot, classe, aviso) => { 
    ; __append("\n          <form method=\"post\" action=\"/adm/fixas/")
    ; __append(escapeFn( f.id ))
    ; __append("/")
    ; __append(escapeFn( acao ))
    ; __append("\" ")
    ;  if (aviso) { 
    ; __append("onsubmit=\"return confirm('")
    ; __append(escapeFn( aviso ))
    ; __append("')\"")
    ;  } 
    ; __append("><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"")
    ; __append(escapeFn( voltarPara ))
    ; __append("\"><button class=\"btn btn-peq ")
    ; __append(escapeFn( classe ))
    ; __append("\">")
    ; __append(escapeFn( rot ))
    ; __append("</button></form>\n        ")
    ;  } 
    ; __append("\n        ")
    ;  if (f.ativa && !f.confirmada) botao('confirmar', 'Confirmar', 'btn-pri') 
    ; __append("\n        ")
    ;  if (f.ativa) botao('suspender', 'Suspender', 'btn-perigo', 'Suspender esta aula fixa? As próximas aulas serão canceladas.') 
    ; __append("\n        ")
    ;  if (!f.ativa) botao('reativar', 'Reativar', 'btn-pri') 
    ; __append("\n        ")
    ;  botao('encerrar', 'Encerrar', '', 'Encerrar de vez esta aula fixa? As próximas aulas serão canceladas e ela sai da lista.') 
    ; __append("\n      </div></td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n")
  return __output;

},
  "partials/livres": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
Semana = __locals.Semana,
  com = __locals.com,
  os = __locals.os,
  hor = __locals.hor,
  rios = __locals.rios,
  realmente = __locals.realmente,
  livres = __locals.livres,
  disponibilidade = __locals.disponibilidade,
  menos = __locals.menos,
  aulas = __locals.aulas,
  agendadas = __locals.agendadas,
  Receb = __locals.Receb,
  dias = __locals.dias,
  sem = __locals.sem,
  navBase = __locals.navBase,
  mostrarNome = __locals.mostrarNome,
  U = __locals.U,
  livr = __locals.livr,
  indis = __locals.indis,
  mostrarAulas = __locals.mostrarAulas,
  a = __locals.a,
  inici = __locals.inici,
  fi = __locals.fi,
  nom = __locals.nom,
  pro = __locals.pro,
  b = __locals.b;
    ; __append("\n<div class=\"cab\"><h2 style=\"margin:0\">Horários livres na semana</h2>\n  <div class=\"nav-per\"><a href=\"")
    ; __append(escapeFn( navBase ))
    ; __append("ref=")
    ; __append(escapeFn( U.addDays(sem.inicio, -7) ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( U.fmtData(sem.inicio) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(sem.fim) ))
    ; __append("</strong><a href=\"")
    ; __append(escapeFn( navBase ))
    ; __append("ref=")
    ; __append(escapeFn( U.addDays(sem.inicio, 7) ))
    ; __append("\">›</a><a class=\"hoje\" href=\"")
    ; __append(escapeFn( navBase ))
    ; __append("ref=")
    ; __append(escapeFn( U.hoje() ))
    ; __append("\">Hoje</a></div></div>\n<p class=\"dica\">Os horários que já têm aula marcada saem daqui automaticamente.</p>\n<div class=\"legenda\"><span class=\"l-disp\">Livre</span><span class=\"l-minha\">Aula marcada</span><span class=\"pd-l-indisp\">Indisponível</span></div>\n<div class=\"semana\">\n  ")
    ;  for (const d of dias) { if (d.nome === 'Domingo' && !d.livres.length && !d.aulas.length && !(d.indisponiveis || []).length) continue; 
    ; __append("\n    <div class=\"dia ")
    ; __append(escapeFn( d.data === U.hoje() ? 'hoje' : '' ))
    ; __append("\"><h4>")
    ; __append(escapeFn( d.nome ))
    ; __append("<small>")
    ; __append(escapeFn( U.fmtData(d.data) ))
    ; __append("</small></h4>\n      ")
    ;  const itens = [...d.livres.map(x => ({ ...x, livre: true })), ...(d.indisponiveis || []).map(x => ({ ...x, indisp: true })), ...(mostrarAulas ? d.aulas.map(a => ({ inicio: a.hora_inicio, fim: a.hora_fim, nome: a.aluno_nome, prof: a.professor_nome, livre: false })) : [])].sort((a, b) => a.inicio.localeCompare(b.inicio)); 
    ; __append("\n      ")
    ;  if (!itens.length) { 
    ; __append("<small class=\"dica\">—</small>")
    ;  } 
    ; __append("\n      ")
    ;  for (const x of itens) { 
    ; __append("\n        ")
    ;  if (x.indisp) { 
    ; __append("<div class=\"slot slot-indisp\"><b>")
    ; __append(escapeFn( x.inicio ))
    ; __append("–")
    ; __append(escapeFn( x.fim ))
    ; __append("</b>INDISPONÍVEL")
    ; __append(escapeFn( mostrarNome ? ' – ' + x.nome : '' ))
    ;  if (x.bairro) { 
    ; __append("<br><small>Bairro: ")
    ; __append(escapeFn( x.bairro ))
    ; __append("</small>")
    ;  } 
    ; __append("</div>\n        ")
    ;  } else if (x.livre) { 
    ; __append("<div class=\"slot slot-disponivel\"><b>")
    ; __append(escapeFn( x.inicio ))
    ; __append("–")
    ; __append(escapeFn( x.fim ))
    ; __append("</b>")
    ; __append(escapeFn( mostrarNome ? x.nome : 'Livre' ))
    ; __append("</div>\n        ")
    ;  } else { 
    ; __append("<div class=\"slot slot-minha\"><b>")
    ; __append(escapeFn( x.inicio ))
    ; __append("–")
    ; __append(escapeFn( x.fim ))
    ; __append("</b>")
    ; __append(escapeFn( x.nome ))
    ; __append("</div>")
    ;  } 
    ; __append("\n      ")
    ;  } 
    ; __append("\n    </div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
  return __output;

},
  "partials/periodo": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
extra = __locals.extra,
  extr = __locals.extr,
  semDia = __locals.semDia,
  per = __locals.per,
  U = __locals.U;
    ;  const ex = typeof extra !== 'undefined' ? extra : ''; 
    ; __append("\n<div class=\"periodo\">\n  <div class=\"seg\">\n    ")
    ;  if (typeof semDia === 'undefined' || !semDia) { 
    ; __append("<a class=\"")
    ; __append(escapeFn( per.modo === 'dia' ? 'ativo' : '' ))
    ; __append("\" href=\"?modo=dia&ref=")
    ; __append(escapeFn( per.ref ))
    ; __append(escapeFn( ex ))
    ; __append("\">Dia</a>")
    ;  } 
    ; __append("\n    <a class=\"")
    ; __append(escapeFn( per.modo === 'semana' ? 'ativo' : '' ))
    ; __append("\" href=\"?modo=semana&ref=")
    ; __append(escapeFn( per.ref ))
    ; __append(escapeFn( ex ))
    ; __append("\">Semana</a>\n    <a class=\"")
    ; __append(escapeFn( per.modo === 'mes' ? 'ativo' : '' ))
    ; __append("\" href=\"?modo=mes&ref=")
    ; __append(escapeFn( per.ref ))
    ; __append(escapeFn( ex ))
    ; __append("\">Mês</a>\n  </div>\n  <div class=\"nav-per\">\n    <a href=\"?modo=")
    ; __append(escapeFn( per.modo ))
    ; __append("&ref=")
    ; __append(escapeFn( per.anterior ))
    ; __append(escapeFn( ex ))
    ; __append("\" aria-label=\"Anterior\">‹</a>\n    <strong>")
    ; __append(escapeFn( per.modo === 'mes' ? ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][Number(per.inicio.slice(5,7))-1] + ' de ' + per.inicio.slice(0,4) : per.modo === 'dia' ? U.diaSemana(per.inicio) + ', ' + U.fmtData(per.inicio) : U.fmtData(per.inicio) + ' a ' + U.fmtData(per.fim) ))
    ; __append("</strong>\n    <a href=\"?modo=")
    ; __append(escapeFn( per.modo ))
    ; __append("&ref=")
    ; __append(escapeFn( per.proximo ))
    ; __append(escapeFn( ex ))
    ; __append("\" aria-label=\"Próximo\">›</a>\n    <a class=\"hoje\" href=\"?modo=")
    ; __append(escapeFn( per.modo ))
    ; __append(escapeFn( ex ))
    ; __append("\">Hoje</a>\n  </div>\n</div>\n")
  return __output;

},
  "partials/planilha-dia": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
Planilha = __locals.Planilha,
  dia = __locals.dia,
  linhas = __locals.linhas,
  hor = __locals.hor,
  rios = __locals.rios,
  colunas = __locals.colunas,
  professores = __locals.professores,
  Receb = __locals.Receb,
  grade = __locals.grade,
  data = __locals.data,
  U = __locals.U;
    ; __append("\n<div class=\"doc planilha-doc\">\n  <div class=\"doc-cab\">\n    <img src=\"/img/logo.png\" alt=\"Lispector – Aulas particulares e Reforço Escolar\">\n    <div class=\"doc-id\"><strong>Agenda do dia</strong>")
    ; __append(escapeFn( U.diaSemana(data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(data) ))
    ; __append("</div>\n  </div>\n  <div class=\"acoes nao-imprimir\" style=\"justify-content:flex-end;margin-bottom:10px\">\n    <button type=\"button\" class=\"btn btn-peq\" onclick=\"document.body.classList.add('so-planilha');window.print();document.body.classList.remove('so-planilha')\">Imprimir / salvar em PDF</button>\n  </div>\n  ")
    ;  if (!grade.colunas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula nem professor disponível neste dia.</p>\n  ")
    ;  } else if (!grade.linhas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula marcada neste dia. Professores disponíveis: ")
    ; __append(escapeFn( grade.colunas.map(c => c.nome).join(', ') ))
    ; __append(".</p>\n  ")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table class=\"planilha planilha-dia\">\n    <thead><tr><th class=\"ph-hora\">Horário</th>")
    ;  for (const c of grade.colunas) { 
    ; __append("<th>")
    ; __append(escapeFn( c.nome ))
    ; __append("</th>")
    ;  } 
    ; __append("</tr></thead>\n    <tbody>\n    ")
    ;  for (const l of grade.linhas) { 
    ; __append("\n      <tr><th class=\"ph-hora\">")
    ; __append(escapeFn( U.fmtHora(l.ini) ))
    ; __append(" às ")
    ; __append(escapeFn( U.fmtHora(l.fim) ))
    ; __append("</th>\n        ")
    ;  for (const cel of l.celulas) { 
    ; __append("\n          ")
    ;  if (cel.tipo === 'aula') { 
    ; __append("<td>")
    ;  for (const x of cel.aulas) { 
    ; __append("<div class=\"ph-aula ph-")
    ; __append(escapeFn( x.status ))
    ; __append("\" title=\"")
    ; __append(escapeFn( U.STATUS[x.status] ))
    ; __append("\"><b>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</b><small>")
    ; __append(escapeFn( x.disciplina ))
    ; __append(escapeFn( x.status === 'nao_confirmada' ? ' · a confirmar' : '' ))
    ; __append("</small></div>")
    ;  } 
    ; __append("</td>\n          ")
    ;  } else if (cel.tipo === 'vago') { 
    ; __append("<td class=\"pd-vago\">VAGO</td>\n          ")
    ;  } else if (cel.tipo === 'ocupado') { 
    ; __append("<td class=\"pd-x\">OCUPADO</td>\n          ")
    ;  } else { 
    ; __append("<td class=\"pd-indisp\">INDISPONÍVEL")
    ;  if (cel.bairro) { 
    ; __append("<small>Bairro: ")
    ; __append(escapeFn( cel.bairro ))
    ; __append("</small>")
    ;  } 
    ; __append("</td>")
    ;  } 
    ; __append("\n        ")
    ;  } 
    ; __append("\n      </tr>\n    ")
    ;  } 
    ; __append("\n    </tbody>\n  </table></div>\n  <div class=\"legenda\" style=\"margin-top:10px\"><span class=\"ph-l-conf\">Confirmada</span><span class=\"ph-l-nc\">A confirmar</span><span class=\"ph-l-real\">Realizada</span><span class=\"pd-l-vago\">VAGO = professor disponível e livre</span><span class=\"pd-l-indisp\">INDISPONÍVEL (com o bairro, quando o professor informou)</span><span class=\"pd-l-x\">OCUPADO = em outra aula nesse horário</span></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
  return __output;

},
  "partials/planilha": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
Planilha = __locals.Planilha,
  semanal = __locals.semanal,
  linhas = __locals.linhas,
  hor = __locals.hor,
  rios = __locals.rios,
  colunas = __locals.colunas,
  Receb = __locals.Receb,
  aulas = __locals.aulas,
  da = __locals.da,
  semana = __locals.semana,
  sem = __locals.sem,
  inicio = __locals.inicio,
  fim = __locals.fim,
  titulo = __locals.titulo,
  subtitulo = __locals.subtitulo,
  mostra = __locals.mostra,
  navBase = __locals.navBase,
  ex = __locals.ex,
  U = __locals.U,
  navBas = __locals.navBas,
  semNav = __locals.semNav,
  semCab = __locals.semCab;
    ; __append("\n")
    ;  const dias = []; for (let i = 0; i < 7; i++) { const d = U.addDays(sem.inicio, i); if (i < 6 || aulas.some(x => x.data === d)) dias.push(d); }
   const faixas = [...new Set(aulas.map(x => x.hora_inicio + '|' + x.hora_fim))].sort();
   const nb = typeof navBase !== 'undefined' ? navBase : '?';
   const comNav = typeof semNav === 'undefined' || !semNav;
   const soTabela = typeof semCab !== 'undefined' && semCab; 
    ; __append("\n")
    ;  if (soTabela) { 
    ; __append("\n  <h3 style=\"margin:14px 0 6px\">Semana de ")
    ; __append(escapeFn( U.fmtData(sem.inicio) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(sem.fim) ))
    ; __append("</h3>\n")
    ;  } else { 
    ; __append("\n<div class=\"doc planilha-doc\">\n  <div class=\"doc-cab\">\n    <img src=\"/img/logo.png\" alt=\"Lispector – Aulas particulares e Reforço Escolar\">\n    <div class=\"doc-id\"><strong>")
    ; __append(escapeFn( titulo ))
    ; __append("</strong>")
    ;  if (typeof subtitulo !== 'undefined' && subtitulo) { 
    ; __append(escapeFn( subtitulo ))
    ; __append("<br>")
    ;  } 
    ; __append("Semana de ")
    ; __append(escapeFn( U.fmtData(sem.inicio) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(sem.fim) ))
    ; __append("</div>\n  </div>\n  <div class=\"acoes nao-imprimir\" style=\"justify-content:space-between;margin-bottom:10px\">\n    ")
    ;  if (comNav) { 
    ; __append("<div class=\"nav-per\"><a href=\"")
    ; __append(escapeFn( nb ))
    ; __append("ref=")
    ; __append(escapeFn( U.addDays(sem.inicio, -7) ))
    ; __append("\" aria-label=\"Semana anterior\">‹</a><strong>Semana</strong><a href=\"")
    ; __append(escapeFn( nb ))
    ; __append("ref=")
    ; __append(escapeFn( U.addDays(sem.inicio, 7) ))
    ; __append("\" aria-label=\"Próxima semana\">›</a><a class=\"hoje\" href=\"")
    ; __append(escapeFn( nb ))
    ; __append("ref=")
    ; __append(escapeFn( U.hoje() ))
    ; __append("\">Hoje</a></div>")
    ;  } else { 
    ; __append("<span></span>")
    ;  } 
    ; __append("\n    <button type=\"button\" class=\"btn btn-peq\" onclick=\"document.body.classList.add('so-planilha');window.print();document.body.classList.remove('so-planilha')\">Imprimir / salvar em PDF</button>\n  </div>\n")
    ;  } 
    ; __append("\n  ")
    ;  if (!faixas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula nesta semana.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table class=\"planilha\">\n    <thead><tr><th class=\"ph-hora\">Horário</th>")
    ;  for (const d of dias) { 
    ; __append("<th class=\"")
    ; __append(escapeFn( d === U.hoje() ? 'ph-hoje' : '' ))
    ; __append("\">")
    ; __append(escapeFn( U.diaSemana(d) ))
    ; __append("<small>")
    ; __append(escapeFn( U.fmtData(d).slice(0,5) ))
    ; __append("</small></th>")
    ;  } 
    ; __append("</tr></thead>\n    <tbody>\n    ")
    ;  for (const f of faixas) { const [hi, hf] = f.split('|'); 
    ; __append("\n      <tr><th class=\"ph-hora\">")
    ; __append(escapeFn( U.fmtHora(hi) ))
    ; __append(" às ")
    ; __append(escapeFn( U.fmtHora(hf) ))
    ; __append("</th>\n        ")
    ;  for (const d of dias) { const cel = aulas.filter(x => x.data === d && x.hora_inicio === hi && x.hora_fim === hf); 
    ; __append("\n          <td class=\"")
    ; __append(escapeFn( d === U.hoje() ? 'ph-hoje' : '' ))
    ; __append("\">")
    ;  for (const x of cel) { 
    ; __append("\n            <div class=\"ph-aula ph-")
    ; __append(escapeFn( x.status ))
    ; __append("\" title=\"")
    ; __append(escapeFn( U.STATUS[x.status] ))
    ; __append("\">\n              <b>")
    ; __append(escapeFn( mostra === 'professor' ? x.professor_nome : x.aluno_nome ))
    ; __append("</b>\n              <small>")
    ; __append(escapeFn( x.disciplina ))
    ; __append(escapeFn( mostra === 'ambos' ? ' · ' + x.professor_nome : '' ))
    ; __append(escapeFn( x.status === 'cancelada' ? ' · cancelada' : x.status === 'nao_confirmada' ? ' · a confirmar' : '' ))
    ; __append("</small>\n            </div>\n          ")
    ;  } 
    ; __append("</td>\n        ")
    ;  } 
    ; __append("\n      </tr>\n    ")
    ;  } 
    ; __append("\n    </tbody>\n  </table></div>\n  <div class=\"legenda\" style=\"margin-top:10px\"><span class=\"ph-l-conf\">Confirmada</span><span class=\"ph-l-nc\">A confirmar</span><span class=\"ph-l-real\">Realizada</span><span class=\"ph-l-canc\">Cancelada</span></div>\n  ")
    ;  } 
    ; __append("\n")
    ;  if (!soTabela) { 
    ; __append("</div>")
    ;  } 
    ; __append("\n")
  return __output;

},
  "partials/push": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
csrf = __locals.csrf,
  compacto = __locals.compacto,
  texto = __locals.texto;
    ; __append("<div class=\"cartao nao-imprimir\" id=\"push-caixa\" data-csrf=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\" data-compacto=\"")
    ; __append(escapeFn( typeof compacto !== 'undefined' && compacto ? 1 : '' ))
    ; __append("\" style=\"border:2px solid var(--azul-2)\">\n  <h2 style=\"margin-top:0\">🔔 Avisos no celular</h2>\n  <p>")
    ;  if (typeof texto !== 'undefined' && texto) { 
    ; __append( texto )
    ;  } else { 
    ; __append("Receba uma notificação no celular sempre que uma aula sua for <strong>marcada, cancelada ou remarcada</strong>, mesmo com o site fechado.")
    ;  } 
    ; __append(" Faça isso uma vez em cada aparelho.</p>\n  <p class=\"dica\" id=\"push-msg\">Carregando…</p>\n  <div class=\"acoes\">\n    <button type=\"button\" class=\"btn btn-pri\" id=\"push-ativar\" style=\"display:none\">Ativar avisos no celular</button>\n    <button type=\"button\" class=\"btn\" id=\"push-testar\" style=\"display:none\">Enviar aviso de teste</button>\n    <button type=\"button\" class=\"btn\" id=\"push-sair\" style=\"display:none\">Desativar neste aparelho</button>\n  </div>\n</div>\n<script src=\"/js/avisos.js\" defer></script>\n")
  return __output;

},
  "partials/rodape": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
    ; __append("</main>\n<footer class=\"rodape\">\n  <span>@lispector.aulasparticulares</span>\n  <span>(91) 9 8575-0140 / (91) 98285-5057</span>\n</footer>\n</body>\n</html>\n")
  return __output;

},
  "partials/status": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
s = __locals.s,
  U = __locals.U;
    ; __append("<span class=\"tag tag-")
    ; __append(escapeFn( s ))
    ; __append("\">")
    ; __append(escapeFn( U.STATUS[s] ))
    ; __append("</span>\n")
  return __output;

},
  "partials/topo": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titulo = __locals.titulo,
  user = __locals.user,
  admi = __locals.admi,
  professo = __locals.professo,
  path = __locals.path,
  x = __locals.x,
  avisos = __locals.avisos,
  I = __locals.I,
  q = __locals.q,
  csrf = __locals.csrf,
  cheio = __locals.cheio,
  U = __locals.U,
  flash = __locals.flash,
  whats = __locals.whats;
    ; __append("<!doctype html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>")
    ; __append(escapeFn( typeof titulo !== 'undefined' ? titulo + ' · ' : '' ))
    ; __append("Lispector Belém</title>\n<link rel=\"icon\" href=\"/img/livro.png\">\n<link rel=\"preload\" href=\"/fonts/jakarta.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel=\"stylesheet\" href=\"/css/style.css?v=8\">\n<link rel=\"manifest\" href=\"/manifest.webmanifest\">\n<link rel=\"apple-touch-icon\" href=\"/img/icone-180.png\">\n<meta name=\"theme-color\" content=\"#1d3366\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<meta name=\"apple-mobile-web-app-title\" content=\"Lispector\">\n</head>\n<body class=\"")
    ; __append(escapeFn( user ? 'logado perfil-' + user.role : 'publico' ))
    ; __append("\">\n")
    ;  if (user) {
  const menus = {
    admin: [['/adm','Painel','painel'],['/adm/agenda','Agenda','agenda'],['/adm/professores','Professores','professores',['/adm/disponibilidades','/adm/contracheque']],['/adm/alunos','Alunos','alunos'],['/adm/responsaveis','Pais','pais',['/adm/extrato'],'apenas cadastro'],['/adm/relatorios','Relatórios','relatorios'],['/adm/financeiro','Financeiro','financeiro'],['/adm/pendencias','Pendências','pendencias',['/adm/cancelamentos','/adm/atrasos','/adm/reposicoes','/adm/atestados']],['/adm/config','Configurações','config']],
    professor: [['/professor/agenda','Agenda','agenda'],['/professor/relatorios','Relatórios','relatorios'],['/professor/alunos','Meus alunos','alunos'],['/professor/disponibilidade','Disponibilidade','relogio'],['/professor/saldo','Saldo','financeiro',['/professor/contracheque']],['/professor/calendario','Celular','celular'],['/professor/atestados','Atestados','doc'],['/professor/perfil','Meu perfil','usuario']],
  };
  const baixo = { admin: ['/adm','/adm/agenda','/adm/relatorios','/adm/financeiro'], professor: ['/professor/agenda','/professor/relatorios','/professor/alunos','/professor/saldo'] };
  const perfis = { admin: 'Administração', professor: 'Professor(a)' };
  const lista = menus[user.role] || [];
  const ativoDe = m => path === m[0] || (m[0] !== '/adm' && path.startsWith(m[0] + '/')) || (m[3] || []).some(x => path.startsWith(x));
  const nAvisos = typeof avisos !== 'undefined' ? avisos.length : 0;

    ; __append("\n<header class=\"topo\">\n  <div class=\"topo-in\">\n    <a href=\"/\" class=\"marca\"><img src=\"/img/logo.png\" alt=\"Lispector – Aulas particulares e Reforço Escolar\"></a>\n    ")
    ;  if (user.role === 'admin') { 
    ; __append("\n    <form class=\"busca\" method=\"get\" action=\"/adm/busca\" role=\"search\">")
    ; __append( I('busca', 18) )
    ; __append("<input name=\"q\" placeholder=\"Buscar aluno, professor ou pai/mãe…\" value=\"")
    ; __append(escapeFn( typeof q !== 'undefined' ? q : '' ))
    ; __append("\" aria-label=\"Buscar\"></form>\n    ")
    ;  } else { 
    ; __append("<span class=\"busca-vazio\"></span>")
    ;  } 
    ; __append("\n    <a class=\"sino ")
    ; __append(escapeFn( nAvisos ? 'tem' : '' ))
    ; __append("\" href=\"")
    ; __append(escapeFn( nAvisos ? '#avisos' : (user.role === 'admin' ? '/adm/pendencias' : '/professor/agenda') ))
    ; __append("\" aria-label=\"Avisos\">")
    ; __append( I('sino', 22) )
    ;  if (nAvisos) { 
    ; __append("<b>")
    ; __append(escapeFn( nAvisos ))
    ; __append("</b>")
    ;  } 
    ; __append("</a>\n    <details class=\"quem\">\n      <summary><span class=\"avatar\">")
    ; __append( I('usuario', 20) )
    ; __append("</span><span class=\"quem-nome\"><strong>")
    ; __append(escapeFn( user.nome ))
    ; __append("</strong><small>")
    ; __append(escapeFn( perfis[user.role] ))
    ; __append("</small></span></summary>\n      <div class=\"quem-menu\"><a href=\"/conta/senha\">Trocar senha</a>")
    ;  if (user.role === 'professor') { 
    ; __append("<a href=\"/professor/perfil\">Meu perfil</a>")
    ;  } 
    ; __append("</div>\n    </details>\n    <form method=\"post\" action=\"/logout\" class=\"sair-form\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn-sair\">")
    ; __append( I('sair', 18) )
    ; __append("<span>Sair</span></button></form>\n  </div>\n  <nav class=\"menu\" aria-label=\"Menu principal\">\n    ")
    ;  for (const m of lista) { 
    ; __append("\n      <a href=\"")
    ; __append(escapeFn( m[0] ))
    ; __append("\" class=\"")
    ; __append(escapeFn( ativoDe(m) ? 'ativo' : '' ))
    ; __append("\">")
    ; __append( I(m[2], 20) )
    ; __append("<span>")
    ; __append(escapeFn( m[1] ))
    ;  if (m[4]) { 
    ; __append("<small>")
    ; __append(escapeFn( m[4] ))
    ; __append("</small>")
    ;  } 
    ; __append("</span></a>\n    ")
    ;  } 
    ; __append("\n  </nav>\n</header>\n<nav class=\"barra-baixo\" aria-label=\"Atalhos\">\n  ")
    ;  for (const h of baixo[user.role] || []) { const m = lista.find(x => x[0] === h); 
    ; __append("\n    <a href=\"")
    ; __append(escapeFn( m[0] ))
    ; __append("\" class=\"")
    ; __append(escapeFn( ativoDe(m) ? 'ativo' : '' ))
    ; __append("\">")
    ; __append( I(m[2], 22) )
    ; __append("<span>")
    ; __append(escapeFn( m[1] ))
    ; __append("</span></a>\n  ")
    ;  } 
    ; __append("\n  <details class=\"mais\"><summary>")
    ; __append( I('menu', 22) )
    ; __append("<span>Menu</span></summary>\n    <div class=\"mais-lista\">")
    ;  for (const m of lista) { 
    ; __append("<a href=\"")
    ; __append(escapeFn( m[0] ))
    ; __append("\" class=\"")
    ; __append(escapeFn( ativoDe(m) ? 'ativo' : '' ))
    ; __append("\">")
    ; __append( I(m[2], 20) )
    ; __append(escapeFn( m[1] ))
    ; __append("</a>")
    ;  } 
    ; __append("<a href=\"/conta/senha\">")
    ; __append( I('config', 20) )
    ; __append("Trocar senha</a></div>\n  </details>\n</nav>\n")
    ;  } 
    ; __append("\n<main class=\"")
    ; __append(escapeFn( user ? 'conteudo' : (typeof cheio !== 'undefined' && cheio ? 'conteudo-cheio' : 'conteudo-solto') ))
    ; __append("\">\n")
    ;  if (typeof avisos !== 'undefined' && avisos.length) { 
    ; __append("\n<div class=\"avisos-fixos nao-imprimir\" id=\"avisos\">\n  ")
    ;  for (const av of avisos) { 
    ; __append("\n  <div class=\"aviso ")
    ; __append(escapeFn( av.aulas || av.fixa_id ? 'aviso-info' : 'aviso-erro' ))
    ; __append("\" role=\"alert\">\n    <div><strong>⚠ ")
    ; __append(escapeFn( av.titulo ))
    ; __append("</strong><br>")
    ;  for (const linha of String(av.texto).split('\n')) { 
    ; __append(escapeFn( linha ))
    ; __append("<br>")
    ;  } 
    ; __append("<small>Aviso de ")
    ; __append(escapeFn( U.fmtData(av.criado_em.slice(0,10)) ))
    ; __append("</small></div>\n    <div class=\"acoes\" style=\"flex-direction:column;align-items:stretch\">\n      <form method=\"post\" action=\"/avisos/")
    ; __append(escapeFn( av.id ))
    ; __append("/ciente\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-pri\" style=\"width:100%\">Ciente</button></form>\n      ")
    ;  if (user.role === 'professor' && (av.aulas || av.fixa_id)) { 
    ; __append("\n      <details><summary class=\"btn btn-perigo\" style=\"width:100%\">Recusar aula</summary>\n        <form method=\"post\" action=\"/avisos/")
    ; __append(escapeFn( av.id ))
    ; __append("/recusar\" style=\"margin-top:6px;min-width:220px\" onsubmit=\"return confirm('Recusar esta aula? A coordenação será avisada na hora.')\">\n          <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input name=\"motivo\" placeholder=\"Motivo (opcional)\"><button class=\"btn btn-peq btn-perigo\" style=\"margin-top:6px\">Confirmar recusa</button></form></details>\n      ")
    ;  } 
    ; __append("\n    </div>\n  </div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ;  } 
    ; __append("\n")
    ;  if (flash) { 
    ; __append("<div class=\"aviso aviso-")
    ; __append(escapeFn( flash.tipo ))
    ; __append("\">")
    ; __append(escapeFn( flash.texto ))
    ; __append("</div>")
    ;  } 
    ; __append("\n")
    ;  if (typeof whats !== 'undefined' && whats && whats.length) { 
    ; __append("\n  ")
    ;  for (const w of whats) { 
    ; __append("\n  <div class=\"aviso aviso-whats nao-imprimir\">\n    <div><strong>Avisar ")
    ; __append(escapeFn( w.nome ))
    ; __append(" pelo WhatsApp?</strong><br><small>")
    ; __append(escapeFn( w.resumo ))
    ; __append("</small></div>\n    ")
    ;  if (w.link) { 
    ; __append("<a class=\"btn btn-whats\" href=\"")
    ; __append(escapeFn( w.link ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Enviar no WhatsApp</a>\n    ")
    ;  } else { 
    ; __append("<a class=\"btn\" href=\"/adm/professores/")
    ; __append(escapeFn( w.profId ))
    ; __append("\">Cadastrar o telefone do professor</a>")
    ;  } 
    ; __append("\n  </div>\n  ")
    ;  } 
    ; __append("\n")
    ;  } 
    ; __append("\n")
  return __output;

},
  "professor/agenda": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  compact = __locals.compact,
  aula = __locals.aula,
  aulasSemana = __locals.aulasSemana,
  sem = __locals.sem,
  subtitul = __locals.subtitul,
  prof = __locals.prof,
  mostr = __locals.mostr,
  navBas = __locals.navBas,
  per = __locals.per,
  confirmadas = __locals.confirmadas,
  naoConfirmadas = __locals.naoConfirmadas,
  U = __locals.U,
  s = __locals.s,
  lista = __locals.lista,
  vazio = __locals.vazio,
  canceladas = __locals.canceladas;
    ; __append( include('../partials/topo', { titulo: 'Agendamentos' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('agenda', 26) )
    ; __append("</span><div><h1>Agendamentos</h1><small>Suas aulas marcadas</small></div></div><a class=\"btn btn-pri\" href=\"/professor/relatorios/novo\">+ Novo relatório</a></div>\n")
    ; __append( include('../partials/push', { compacto: true }) )
    ; __append("\n")
    ; __append( include('../partials/planilha', { aulas: aulasSemana, sem, titulo: 'Planilha semanal de aulas', subtitulo: 'Prof. ' + prof.nome_completo, mostra: 'aluno', navBase: '?modo=' + per.modo + '&' }) )
    ; __append("\n<p><a class=\"btn btn-peq\" href=\"/professor/calendario\">📅 Colocar minhas aulas na agenda do celular / Google</a></p>\n<h2>Aulas por dia</h2>\n")
    ; __append( include('../partials/periodo', { per }) )
    ; __append("\n<div class=\"grade\">\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( confirmadas.length ))
    ; __append("</b><span>Confirmadas</span></div>\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( naoConfirmadas.length ))
    ; __append("</b><span>Não confirmadas</span></div>\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( U.fmtCH(confirmadas.reduce((s,a)=>s+U.chMinutos(a.hora_inicio,a.hora_fim),0)) ))
    ; __append("</b><span>Carga horária confirmada</span></div>\n</div>\n")
    ;  function tabela(lista, vazio) { 
    ; __append("\n  ")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">")
    ; __append(escapeFn( vazio ))
    ; __append("</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Horário</th><th>Aluno</th><th>Disciplina</th><th>Situação</th><th></th></tr>\n    ")
    ;  for (const a of lista) { 
    ; __append("\n      <tr>\n        <td>")
    ; __append(escapeFn( U.diaSemana(a.data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( a.disciplina ))
    ; __append("</td>\n        <td>")
    ; __append( include('../partials/status', { s: a.status }) )
    ; __append("</td>\n        <td>")
    ;  if (a.relatorio_id) { 
    ; __append("<a href=\"/relatorios/")
    ; __append(escapeFn( a.relatorio_id ))
    ; __append("\">Ver relatório</a>\n            ")
    ;  } else if (a.status !== 'cancelada' && U.aulaTerminou(a.data, a.hora_fim)) { 
    ; __append("<a href=\"/professor/relatorios/novo?aula=")
    ; __append(escapeFn( a.id ))
    ; __append("\">Lançar relatório</a>\n            ")
    ;  } else if (a.status !== 'cancelada') { 
    ; __append("<span class=\"dica\">Relatório libera após a aula</span>\n              <br><a href=\"")
    ; __append(escapeFn( U.linkGoogleAgenda(a) ))
    ; __append("\" target=\"_blank\" rel=\"noopener\" style=\"font-size:.85rem\">+ Google Agenda</a>")
    ;  } 
    ; __append("</td>\n      </tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n")
    ;  } 
    ; __append("\n<div class=\"cartao\"><h2 style=\"margin-top:0\">Confirmadas</h2>")
    ;  tabela(confirmadas, 'Nenhuma aula confirmada neste período.') 
    ; __append("</div>\n<div class=\"cartao\"><h2 style=\"margin-top:0\">Não confirmadas</h2>")
    ;  tabela(naoConfirmadas, 'Nenhuma aula aguardando confirmação.') 
    ; __append("</div>\n")
    ;  if (canceladas.length) { 
    ; __append("<details class=\"cartao\"><summary><strong>Canceladas (")
    ; __append(escapeFn( canceladas.length ))
    ; __append(")</strong></summary>")
    ;  tabela(canceladas, '') 
    ; __append("</details>")
    ;  } 
    ; __append("\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/aluno": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  a = __locals.a,
  disciplinas = __locals.disciplinas,
  anterior = __locals.anterior,
  U = __locals.U,
  sem = __locals.sem,
  proximo = __locals.proximo,
  grade = __locals.grade;
    ; __append( include('../partials/topo', { titulo: a.nome }) )
    ; __append("\n<div class=\"cab\"><h1>")
    ; __append(escapeFn( a.nome ))
    ; __append("</h1><a class=\"btn\" href=\"/professor/alunos\">Voltar</a></div>\n<div class=\"cartao\">")
    ; __append( include('../partials/ficha-aluno', { a }) )
    ; __append("\n  <p class=\"dica\" style=\"margin-bottom:0\">Suas disciplinas com este aluno: <strong>")
    ; __append(escapeFn( disciplinas.join(', ') ))
    ; __append("</strong></p></div>\n<div class=\"cartao\">\n  <div class=\"cab\"><h2 style=\"margin:0\">Horários da semana</h2>\n    <div class=\"nav-per\"><a href=\"?ref=")
    ; __append(escapeFn( anterior ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( U.fmtData(sem.inicio) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(sem.fim) ))
    ; __append("</strong><a href=\"?ref=")
    ; __append(escapeFn( proximo ))
    ; __append("\">›</a><a class=\"hoje\" href=\"?\">Hoje</a></div></div>\n  <div class=\"legenda\"><span class=\"l-minha\">Sua aula</span><span class=\"l-ind\">Indisponível (aluno ocupado)</span><span class=\"l-disp\">Disponível (seu horário livre e aluno livre)</span></div>\n  <div class=\"semana\">\n    ")
    ;  for (const d of grade) { 
    ; __append("\n      <div class=\"dia ")
    ; __append(escapeFn( d.data === U.hoje() ? 'hoje' : '' ))
    ; __append("\"><h4>")
    ; __append(escapeFn( d.nome ))
    ; __append("<small>")
    ; __append(escapeFn( U.fmtData(d.data) ))
    ; __append("</small></h4>\n        ")
    ;  for (const s of d.itens) { 
    ; __append("<div class=\"slot slot-")
    ; __append(escapeFn( s.tipo ))
    ; __append("\"><b>")
    ; __append(escapeFn( s.inicio ))
    ; __append("–")
    ; __append(escapeFn( s.fim ))
    ; __append("</b>")
    ; __append(escapeFn( s.texto ))
    ;  if (s.status) { 
    ; __append("<br>")
    ; __append( include('../partials/status', { s: s.status }) )
    ;  } 
    ; __append("</div>")
    ;  } 
    ; __append("\n      </div>\n    ")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/alunos": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  alunos = __locals.alunos;
    ; __append( include('../partials/topo', { titulo: 'Meus alunos' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('alunos', 26) )
    ; __append("</span><div><h1>Meus alunos</h1><small>Alunos vinculados a você</small></div></div></div>\n<div class=\"cartao\">\n")
    ;  if (!alunos.length) { 
    ; __append("<p class=\"vazio\">Nenhum aluno vinculado a você ainda.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Aluno</th><th>Ano/Série</th><th>Escola</th><th></th></tr>\n  ")
    ;  for (const a of alunos) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( a.nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.ano_serie ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.escola ))
    ; __append("</td><td><a href=\"/professor/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("\">Ver ficha e horários</a></td></tr>")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/calendario": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  google = __locals.google,
  webcal = __locals.webcal,
  https = __locals.https,
  csrf = __locals.csrf;
    ; __append( include('../partials/topo', { titulo: 'Agenda no celular' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('celular', 26) )
    ; __append("</span><div><h1>Minhas aulas no Google Agenda ou no celular</h1><small>Avisos e agenda no celular</small></div></div></div>\n")
    ; __append( include('../partials/push') )
    ; __append("\n<div class=\"aviso aviso-info\">Adicione uma vez e suas aulas aparecem sozinhas na agenda do celular, com lembrete 1 hora antes. Aulas novas, remarcadas ou canceladas se atualizam sozinhas (o Google pode levar algumas horas para atualizar).</div>\n<div class=\"dois\">\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Android / Google Agenda</h2>\n    <p><a class=\"btn btn-pri\" href=\"")
    ; __append(escapeFn( google ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Adicionar ao Google Agenda</a></p>\n    <p class=\"dica\">Se o botão não funcionar: no computador, abra o Google Agenda → ao lado de \"Outras agendas\" clique em <b>+</b> → <b>Do URL</b> → cole o link abaixo → <b>Adicionar agenda</b>.</p>\n  </div>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">iPhone</h2>\n    <p><a class=\"btn btn-pri\" href=\"")
    ; __append(escapeFn( webcal ))
    ; __append("\">Adicionar à agenda do iPhone</a></p>\n    <p class=\"dica\">Toque no botão e depois em <b>Assinar</b>. Ou: Ajustes → Calendário → Contas → Adicionar Conta → Outra → <b>Adicionar Calendário Assinado</b> → cole o link abaixo.</p>\n  </div>\n</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Seu link</h2>\n  <p><input id=\"link-cal\" value=\"")
    ; __append(escapeFn( https ))
    ; __append("\" readonly onclick=\"this.select()\"></p>\n  <p><button type=\"button\" class=\"btn btn-peq\" onclick=\"navigator.clipboard.writeText(document.getElementById('link-cal').value).then(() => { this.textContent = 'Copiado!'; })\">Copiar link</button></p>\n  <p class=\"dica\">Este link é só seu: não compartilhe. Se alguém pegou o link, crie um novo (o antigo para de funcionar).</p>\n  <form method=\"post\" action=\"/professor/calendario/novo\" onsubmit=\"return confirm('Criar um link novo? O antigo para de funcionar e você terá que adicionar de novo.')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Criar link novo</button></form>\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/disponibilidade": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  csrf = __locals.csrf,
  U = __locals.U,
  lista = __locals.lista,
  dias = __locals.dias,
  sem = __locals.sem,
  navBas = __locals.navBas,
  mostrarNom = __locals.mostrarNom,
  mostrarAula = __locals.mostrarAula;
    ; __append( include('../partials/topo', { titulo: 'Disponibilidade' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('relogio', 26) )
    ; __append("</span><div><h1>Minha disponibilidade</h1><small>Quando você pode dar aula</small></div></div></div>\n<div class=\"aviso aviso-info\">A coordenação só consegue marcar aula <strong>dentro dos seus horários disponíveis</strong>. Nos horários <strong>indisponíveis</strong>, nenhuma aula pode ser marcada. Revise sua disponibilidade toda segunda-feira.</div>\n<div class=\"dois\">\n  <form method=\"post\" action=\"/professor/disponibilidade\" class=\"cartao\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <h2 style=\"margin-top:0\">Adicionar horário</h2>\n    <fieldset><legend>Este horário é</legend><div class=\"opcoes\">\n      <label><input type=\"radio\" name=\"tipo\" value=\"disponivel\" checked> <b style=\"color:var(--ok)\">Disponível</b></label>\n      <label><input type=\"radio\" name=\"tipo\" value=\"indisponivel\"> <b style=\"color:var(--vermelho)\">Indisponível</b></label>\n    </div></fieldset>\n    <fieldset><legend>Dias</legend><div class=\"opcoes\">\n      ")
    ;  [1,2,3,4,5,6,0].forEach(d => { 
    ; __append("<label><input type=\"checkbox\" name=\"dia_semana\" value=\"")
    ; __append(escapeFn( d ))
    ; __append("\">")
    ; __append(escapeFn( U.DIAS[d] ))
    ; __append("</label>")
    ;  }) 
    ; __append("\n    </div></fieldset>\n    <div class=\"linha\">\n      <label>Das<input type=\"time\" name=\"hora_inicio\" required></label>\n      <label>Até<input type=\"time\" name=\"hora_fim\" required></label>\n    </div>\n    <label id=\"campo-bairro\" style=\"display:none\">Bairro onde você vai estar nesse horário<input name=\"bairro\" placeholder=\"Ex.: Marco, Umarizal, Nazaré\"></label>\n    <button class=\"btn btn-pri\">Adicionar</button>\n  </form>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Horários informados (toda semana)</h2>\n    ")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum horário informado. Sem disponibilidade, a coordenação não consegue marcar aulas para você.</p>")
    ;  } else { 
    ; __append("\n    <table>\n      ")
    ;  for (const d of lista) { const ind = d.tipo === 'indisponivel'; 
    ; __append("\n        <tr><td>")
    ; __append(escapeFn( U.DIAS[d.dia_semana] ))
    ; __append("</td><td>")
    ; __append(escapeFn( d.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( d.hora_fim ))
    ; __append("</td>\n          <td>")
    ;  if (ind) { 
    ; __append("<b class=\"txt-indisp\">INDISPONÍVEL</b>")
    ;  if (d.bairro) { 
    ; __append("<br><small>Bairro: ")
    ; __append(escapeFn( d.bairro ))
    ; __append("</small>")
    ;  } 
    ;  } else { 
    ; __append("<b style=\"color:var(--ok)\">Disponível</b>")
    ;  } 
    ; __append("</td>\n          <td class=\"num\"><form method=\"post\" action=\"/professor/disponibilidade/")
    ; __append(escapeFn( d.id ))
    ; __append("/excluir\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Remover</button></form></td></tr>\n      ")
    ;  } 
    ; __append("\n    </table>\n    ")
    ;  } 
    ; __append("\n  </div>\n</div>\n<div class=\"cartao\" style=\"margin-top:16px\">\n  ")
    ; __append( include('../partials/livres', { dias, sem, navBase: '?', mostrarNome: false, mostrarAulas: true }) )
    ; __append("\n</div>\n<script>\n  (function () {\n    const c = document.getElementById('campo-bairro'), i = c.querySelector('input');\n    const f = () => { const ind = document.querySelector('input[name=tipo]:checked').value === 'indisponivel'; c.style.display = ind ? '' : 'none'; i.required = ind; };\n    document.querySelectorAll('input[name=tipo]').forEach(r => r.addEventListener('change', f)); f();\n  })();\n</script>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/liberacao": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  aula = __locals.aula,
  U = __locals.U,
  p = __locals.p;
    ; __append( include('../partials/topo', { titulo: 'Prazo encerrado' }) )
    ; __append("\n<h1>Prazo de entrega encerrado</h1>\n<div class=\"cartao\">\n  <p><strong>")
    ; __append(escapeFn( aula.aluno_nome ))
    ; __append("</strong> – ")
    ; __append(escapeFn( aula.disciplina ))
    ; __append("<br>")
    ; __append(escapeFn( U.diaSemana(aula.data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(aula.data) ))
    ; __append(", das ")
    ; __append(escapeFn( aula.hora_inicio ))
    ; __append(" às ")
    ; __append(escapeFn( aula.hora_fim ))
    ; __append("</p>\n  <div class=\"aviso aviso-erro\">O relatório desta aula deveria ter sido entregue até <strong>")
    ; __append(escapeFn( p.texto ))
    ; __append("</strong>.\n    Os relatórios da semana fecham no sábado às 14h (ou às 21h para quem tem aula no sábado).</div>\n  <div class=\"aviso aviso-info\">O relatório em atraso é <strong>liberado automaticamente em ")
    ; __append(escapeFn( p.liberaTexto ))
    ; __append("</strong> (segunda-feira às 10h). Você recebe um aviso quando liberar.<br>\n    Como foi entregue com atraso, o valor desta aula fica <strong>retido</strong> e é pago no dia 10 do mês seguinte.</div>\n  <p><a class=\"btn\" href=\"/professor/relatorios\">Voltar</a></p>\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/perfil": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  csrf = __locals.csrf,
  p = __locals.p;
    ; __append( include('../partials/topo', { titulo: 'Meu perfil' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('usuario', 26) )
    ; __append("</span><div><h1>Meu perfil</h1><small>Seus dados</small></div></div></div>\n<form method=\"post\" action=\"/professor/perfil?_csrf=")
    ; __append(escapeFn( csrf ))
    ; __append("\" enctype=\"multipart/form-data\" class=\"cartao estreito\" style=\"max-width:620px\">\n  <div class=\"perfil-topo\"><img class=\"foto\" src=\"/arquivos/foto/")
    ; __append(escapeFn( p.user_id ))
    ; __append("\" alt=\"Foto\"><div><strong>")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("</strong><br><small>O nome completo é definido pela coordenação e aparece fixo nos relatórios.</small></div></div>\n  <label>Nome completo<input value=\"")
    ; __append(escapeFn( p.nome_completo ))
    ; __append("\" readonly></label>\n  <label>Disciplinas<input name=\"disciplinas\" value=\"")
    ; __append(escapeFn( p.disciplinas || '' ))
    ; __append("\" placeholder=\"Ex.: Matemática, Física\"></label>\n  <label>Data de aniversário<input type=\"date\" name=\"aniversario\" value=\"")
    ; __append(escapeFn( p.aniversario || '' ))
    ; __append("\"></label>\n  <label>Trocar foto (JPG, PNG ou WEBP)<input type=\"file\" name=\"foto\" accept=\".jpg,.jpeg,.png,.webp\"></label>\n  <button class=\"btn btn-pri\">Salvar</button>\n</form>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/relatorios": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  pendentes = __locals.pendentes,
  U = __locals.U,
  lista = __locals.lista;
    ; __append( include('../partials/topo', { titulo: 'Relatórios' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('doc', 26) )
    ; __append("</span><div><h1>Meus relatórios</h1><small>Relatórios das suas aulas</small></div></div><a class=\"btn btn-pri\" href=\"/professor/relatorios/novo\">+ Novo relatório</a></div>\n<div class=\"aviso aviso-info\"><strong>Prazo:</strong> os relatórios da semana fecham no <strong>sábado às 14h</strong>. Quem tem aula no sábado pode entregar até <strong>sábado às 21h</strong>. Relatório não entregue no prazo é liberado sozinho na <strong>segunda-feira seguinte às 10h</strong>. O atraso fica registrado e o valor dessa aula fica <strong>retido</strong>: ele entra no seu saldo no <strong>dia 10 do mês seguinte</strong>.</div>\n")
    ;  if (pendentes.length) { 
    ; __append("\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Aulas esperando relatório</h2>\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Aula</th><th>Aluno</th><th>Entregar até</th><th></th></tr>\n    ")
    ;  for (const a of pendentes) { const p = a.prazoInfo; 
    ; __append("\n      <tr><td>")
    ;  if (a.grupo) { 
    ; __append("Semana de ")
    ; __append(escapeFn( U.fmtData(a.grupo.sem.inicio).slice(0,5) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(a.grupo.sem.fim).slice(0,5) ))
    ; __append("<br><small>Relatório semanal: ")
    ; __append(escapeFn( a.grupo.aulas.length ))
    ; __append(" aula(s)</small>")
    ;  } else { 
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append(" ")
    ; __append(escapeFn( a.hora_inicio ))
    ;  } 
    ; __append("</td><td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append(" (")
    ; __append(escapeFn( a.disciplina ))
    ; __append(")</td>\n        <td>")
    ; __append(escapeFn( p.texto ))
    ;  if (p.vencido) { 
    ; __append("<br><span class=\"tag tag-aberto\">Prazo encerrado</span>")
    ;  } 
    ; __append("</td>\n        <td>")
    ;  if (a.grupo && !a.grupo.pronto) { 
    ; __append("<small>Libera depois da última aula da semana (")
    ; __append(escapeFn( U.diaSemana(a.grupo.ultima.data).toLowerCase() ))
    ; __append(" ")
    ; __append(escapeFn( U.fmtData(a.grupo.ultima.data).slice(0,5) ))
    ; __append(" às ")
    ; __append(escapeFn( a.grupo.ultima.hora_fim ))
    ; __append(")</small>\n          ")
    ;  } else if (p.podeEntregar) { 
    ; __append("<a class=\"btn btn-peq btn-pri\" href=\"/professor/relatorios/novo?aula=")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( a.grupo ? 'Escrever relatório da semana' : 'Escrever relatório' ))
    ; __append("</a>\n          ")
    ;  } else { 
    ; __append("<small>Relatório em atraso: libera ")
    ; __append(escapeFn( p.liberaTexto ))
    ; __append("</small>")
    ;  } 
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n</div>\n")
    ;  } 
    ; __append("\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório ainda.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Data</th><th>Aluno</th><th>Disciplina</th><th>Horário</th><th>CH</th><th>Situação</th><th></th></tr>\n  ")
    ;  for (const r of lista) { 
    ; __append("\n    <tr><td>")
    ; __append(escapeFn( U.fmtData(r.data) ))
    ;  if (r.semanal) { 
    ; __append("<br><small>semanal</small>")
    ;  } 
    ; __append("</td><td>")
    ; __append(escapeFn( r.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.semanal ? 'Semana' : r.hora_inicio + '–' + r.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</td>\n      <td>")
    ;  if (r.situacao === 'rascunho') { 
    ; __append("<span class=\"tag tag-aberto\">")
    ; __append(escapeFn( r.reposicao_situacao === 'negada' ? 'Devolvido: corrigir' : 'Rascunho' ))
    ; __append("</span>")
    ;  } else if (r.situacao === 'aguardando') { 
    ; __append("<span class=\"tag tag-aberto\">Aguardando a coordenação aprovar o adicional de tempo</span>")
    ;  } else { 
    ; __append("<span class=\"tag tag-pago\">Enviado</span>")
    ;  if (r.atrasado) { 
    ; __append("<br><small>Entregue fora do prazo</small>")
    ;  } 
    ;  } 
    ; __append("</td>\n      <td class=\"acoes\">")
    ;  if (r.situacao === 'rascunho') { 
    ; __append("<a class=\"btn btn-peq btn-pri\" href=\"/professor/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/revisar\">Revisar e enviar</a>")
    ;  } else if (r.situacao === 'aguardando') { 
    ; __append("<a href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("\">Ver</a>")
    ;  } else { 
    ; __append("<a href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("\">Ver</a> · <a href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("?baixar=1\">PDF</a>")
    ;  } 
    ; __append("</td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ;  const atrasados = lista.filter(r => r.atrasado); 
    ; __append("\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Entregas fora do prazo: ")
    ; __append(escapeFn( atrasados.length ))
    ; __append("</h2>\n  ")
    ;  if (!atrasados.length) { 
    ; __append("<p class=\"vazio\">Nenhum atraso registrado. Parabéns!</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Aula</th><th>Aluno</th><th>Entregue em</th><th>Valor retido</th></tr>\n    ")
    ;  for (const x of atrasados) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append(escapeFn( x.semanal ? ' (semana)' : ' ' + x.hora_inicio ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.enviado_em ? U.fmtData(x.enviado_em.slice(0,10)) : '' ))
    ; __append("</td>\n        <td>")
    ; __append(escapeFn( x.liberado_em ? 'Saldo liberado em ' + U.fmtData(x.liberado_em) : '' ))
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "professor/saldo": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  I = __locals.I,
  U = __locals.U,
  geral = __locals.geral,
  mes = __locals.mes,
  ant = __locals.ant,
  prox = __locals.prox,
  lista = __locals.lista,
  s = __locals.s;
    ; __append( include('../partials/topo', { titulo: 'Saldo' }) )
    ; __append("\n<div class=\"cab\"><div class=\"titulo-pg\"><span class=\"ic-caixa\">")
    ; __append( I('financeiro', 26) )
    ; __append("</span><div><h1>Saldo</h1><small>Valores do mês e contracheque</small></div></div></div>\n<div class=\"grade\">\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( U.fmtMoeda(geral.a_receber) ))
    ; __append("</b><span>A receber (todos os meses)</span></div>\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( U.fmtMoeda(geral.recebido) ))
    ; __append("</b><span>Já recebido</span></div>\n</div>\n<div class=\"cartao\">\n  <div class=\"cab\"><h2 style=\"margin:0\">Aulas do mês</h2>\n    <div class=\"acoes\"><a class=\"btn btn-peq btn-pri\" href=\"/professor/contracheque?mes=")
    ; __append(escapeFn( mes ))
    ; __append("\">Contracheque do mês</a>\n    <div class=\"nav-per\"><a href=\"?mes=")
    ; __append(escapeFn( ant ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( mes.slice(5) ))
    ; __append("/")
    ; __append(escapeFn( mes.slice(0,4) ))
    ; __append("</strong><a href=\"?mes=")
    ; __append(escapeFn( prox ))
    ; __append("\">›</a></div></div></div>\n  ")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório neste mês.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Aluno</th><th>Disciplina</th><th class=\"num\">CH</th><th class=\"num\">Valor da aula (hora)</th><th class=\"num\">Total</th><th>Situação</th></tr>\n    ")
    ;  for (const x of lista) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.disciplina ))
    ;  if (x.tipo === 'falta') { 
    ; __append("<br><small>Cancelada fora do prazo (cobrada)</small>")
    ;  } 
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(x.ch_minutos) ))
    ; __append("</td>\n        <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_hora_professor) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_professor) ))
    ; __append("</td>\n        <td>")
    ;  if (x.retido && !x.pago_professor) { 
    ; __append("<span class=\"tag tag-aberto\">Valor retido</span><br><small>Saldo liberado em ")
    ; __append(escapeFn( U.fmtData(x.liberado_em) ))
    ; __append("</small>\n          ")
    ;  } else { 
    ; __append("<span class=\"tag ")
    ; __append(escapeFn( x.pago_professor ? 'tag-pago' : 'tag-aberto' ))
    ; __append("\">")
    ; __append(escapeFn( x.pago_professor ? 'Recebido' : 'A receber' ))
    ; __append("</span>")
    ;  } 
    ; __append("</td></tr>\n    ")
    ;  } 
    ; __append("\n    <tfoot><tr><td colspan=\"3\">Total do mês</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(lista.reduce((s,x)=>s+x.ch_minutos,0)) ))
    ; __append("</td><td></td>\n      <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(lista.reduce((s,x)=>s+x.valor_professor,0)) ))
    ; __append("</td><td></td></tr></tfoot>\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "relatorio-form": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  rel = __locals.rel,
  erro = __locals.erro,
  admin = __locals.admin,
  aulas = __locals.aulas,
  U = __locals.U,
  acao = __locals.acao,
  csrf = __locals.csrf,
  professorNome = __locals.professorNome,
  vinculos = __locals.vinculos;
    ; __append( include('partials/topo', { titulo: rel.id ? 'Editar relatório' : 'Novo relatório' }) )
    ; __append("\n<div class=\"cab\"><h1>")
    ; __append(escapeFn( rel.id ? 'Editar relatório' : 'Novo relatório de aula' ))
    ; __append("</h1></div>\n")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n")
    ;  if (!admin && !rel.id && !rel.aula_id) { 
    ; __append("\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Escolha a aula</h2>\n    <p class=\"dica\">Cada aula da agenda tem um único relatório. A aula só aparece aqui depois que ela termina.</p>\n    ")
    ;  if (!aulas || !aulas.length) { 
    ; __append("\n      <p class=\"vazio\">Nenhuma aula esperando relatório agora.</p>\n    ")
    ;  } else { 
    ; __append("\n    <div class=\"acoes\">\n      ")
    ;  for (const a of aulas) { 
    ; __append("\n        ")
    ;  if (a.grupo) { if (a.grupo.pronto) { 
    ; __append("<a class=\"btn\" href=\"?aula=")
    ; __append(escapeFn( a.id ))
    ; __append("\">Semana de ")
    ; __append(escapeFn( U.fmtData(a.grupo.sem.inicio).slice(0,5) ))
    ; __append(" · ")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append(" (")
    ; __append(escapeFn( a.disciplina ))
    ; __append(") · relatório semanal</a>")
    ;  } } else { 
    ; __append("\n        <a class=\"btn\" href=\"?aula=")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append(" · ")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append(" · ")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append(" (")
    ; __append(escapeFn( a.disciplina ))
    ; __append(")</a>")
    ;  } 
    ; __append("\n      ")
    ;  } 
    ; __append("\n    </div>\n    ")
    ;  } 
    ; __append("\n  </div>\n")
    ;  } else { 
    ; __append("\n<form method=\"post\" action=\"")
    ; __append(escapeFn( acao ))
    ; __append("\" class=\"cartao\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <input type=\"hidden\" name=\"aula_id\" value=\"")
    ; __append(escapeFn( rel.aula_id || '' ))
    ; __append("\">\n  <div class=\"linha\">\n    <label>Professor(a)\n      ")
    ;  if (admin) { 
    ; __append("<input name=\"professor_nome\" value=\"")
    ; __append(escapeFn( professorNome ))
    ; __append("\">")
    ;  } else { 
    ; __append("\n      <input value=\"")
    ; __append(escapeFn( professorNome ))
    ; __append("\" readonly title=\"O nome do professor é fixo e definido pela administração\">")
    ;  } 
    ; __append("\n    </label>\n    ")
    ;  if (admin) { 
    ; __append("\n    <label>Aluno(a)\n      <select name=\"vinculo_id\" required id=\"vinculo\">\n        ")
    ;  for (const v of vinculos) { 
    ; __append("\n          <option value=\"")
    ; __append(escapeFn( v.id ))
    ; __append("\" data-disciplina=\"")
    ; __append(escapeFn( v.disciplina ))
    ; __append("\" ")
    ; __append(escapeFn( Number(rel.vinculo_id) === v.id ? 'selected' : '' ))
    ; __append(">")
    ; __append(escapeFn( v.aluno_nome ))
    ; __append(" – ")
    ; __append(escapeFn( v.disciplina ))
    ; __append("</option>\n        ")
    ;  } 
    ; __append("\n      </select>\n    </label>\n    <label>Disciplina<input name=\"disciplina\" id=\"disciplina\" value=\"")
    ; __append(escapeFn( rel.disciplina || '' ))
    ; __append("\" required></label>\n    ")
    ;  } else { 
    ; __append("\n    <label>Aluno(a)<input value=\"")
    ; __append(escapeFn( rel.aluno_nome || '' ))
    ; __append("\" readonly></label>\n    <label>Disciplina<input value=\"")
    ; __append(escapeFn( rel.disciplina || '' ))
    ; __append("\" readonly></label>\n    ")
    ;  } 
    ; __append("\n  </div>\n  ")
    ;  const comRep = !admin && !!String(rel.reposicao || '').trim(); 
    ; __append("\n  ")
    ;  if (rel.remarcacao) { 
    ; __append("<div class=\"aviso aviso-info\"><strong>Remarcação registrada pela coordenação:</strong> ")
    ; __append(escapeFn( rel.remarcacao ))
    ; __append(" (aparece no relatório)</div>")
    ;  } 
    ; __append("\n  <div class=\"linha\">\n    <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( rel.data || '' ))
    ; __append("\" ")
    ; __append(escapeFn( admin ? 'required' : 'readonly' ))
    ; __append("></label>\n    <label>Início<input type=\"time\" name=\"hora_inicio\" id=\"hi\" value=\"")
    ; __append(escapeFn( rel.hora_inicio || '' ))
    ; __append("\" required ")
    ; __append(escapeFn( !admin && !comRep ? 'readonly' : '' ))
    ; __append(" data-agenda=\"")
    ; __append(escapeFn( rel.agenda_ini || rel.hora_inicio || '' ))
    ; __append("\"></label>\n    <label>Fim<input type=\"time\" name=\"hora_fim\" id=\"hf\" value=\"")
    ; __append(escapeFn( rel.hora_fim || '' ))
    ; __append("\" required ")
    ; __append(escapeFn( !admin && !comRep ? 'readonly' : '' ))
    ; __append(" data-agenda=\"")
    ; __append(escapeFn( rel.agenda_fim || rel.hora_fim || '' ))
    ; __append("\"></label>\n    <label>CH (carga horária)<input id=\"ch\" readonly value=\"")
    ; __append(escapeFn( rel.ch_minutos ? U.fmtCH(rel.ch_minutos) : '' ))
    ; __append("\"></label>\n    <label>Cabeçalho (aulas do mês)<input name=\"aulas_label\" value=\"")
    ; __append(escapeFn( rel.aulas_label || '' ))
    ; __append("\" placeholder=\"Ex.: Aulas 01 e 02 do mês 11\"></label>\n  </div>\n  ")
    ;  if (!admin) { 
    ; __append("\n  <label class=\"check\" style=\"display:flex;gap:8px;align-items:center;font-weight:600\"><input type=\"checkbox\" name=\"reposicao_on\" value=\"1\" id=\"rep-on\" style=\"width:auto\" ")
    ; __append(escapeFn( comRep ? 'checked' : '' ))
    ; __append(">\n    Houve adicional de tempo nesta aula (a coordenação aprova a nova CH)</label>\n  <label id=\"rep-box\" style=\"")
    ; __append(escapeFn( comRep ? '' : 'display:none' ))
    ; __append("\">Explique o adicional de tempo<textarea name=\"reposicao\" rows=\"2\" placeholder=\"Ex.: a aula durou 30 minutos a mais para terminar a revisão da prova.\">")
    ; __append(escapeFn( rel.reposicao || '' ))
    ; __append("</textarea></label>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  if (rel.tipo !== 'falta') { 
    ; __append("\n  <label>Assunto da aula<input name=\"assunto\" value=\"")
    ; __append(escapeFn( rel.assunto || '' ))
    ; __append("\" required></label>\n  <label>Desenvolvimento<textarea name=\"desenvolvimento\" rows=\"6\" required>")
    ; __append(escapeFn( rel.desenvolvimento || '' ))
    ; __append("</textarea></label>\n  <label>Desempenho<textarea name=\"desempenho\" rows=\"8\" required>")
    ; __append(escapeFn( rel.desempenho || '' ))
    ; __append("</textarea></label>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  if (admin) { 
    ; __append("\n    ")
    ;  if (rel.situacao !== 'rascunho') { 
    ; __append("\n    <label>O que estava errado? (se mudar o horário/CH, o professor recebe um aviso com este texto)\n      <textarea name=\"motivo\" rows=\"2\" placeholder=\"Ex.: A aula terminou às 15h, e não às 15h30.\"></textarea></label>\n    ")
    ;  } 
    ; __append("\n    <p class=\"dica\">Os valores são recalculados pelo horário e pelos valores do vínculo.</p>\n    <button class=\"btn btn-pri\">Salvar relatório</button>\n  ")
    ;  } else { 
    ; __append("\n    <p class=\"dica\">Os valores da aula são definidos pela coordenação. No próximo passo você revisa o relatório antes de enviar.</p>\n    <button class=\"btn btn-pri\">Revisar antes de enviar</button>\n  ")
    ;  } 
    ; __append("\n</form>\n<script>\n  const sel = document.getElementById('vinculo'), disc = document.getElementById('disciplina');\n  if (sel) sel.addEventListener('change', () => { const o = sel.selectedOptions[0]; if (o && o.dataset.disciplina) disc.value = o.dataset.disciplina; });\n  const hi = document.getElementById('hi'), hf = document.getElementById('hf'), ch = document.getElementById('ch');\n  function calc() {\n    if (!hi.value || !hf.value) return;\n    const m = (hf.value.split(':')[0]*60 + +hf.value.split(':')[1]) - (hi.value.split(':')[0]*60 + +hi.value.split(':')[1]);\n    if (m <= 0) { ch.value = 'confira o horário'; return; }\n    const h = Math.floor(m/60), r = m % 60;\n    ch.value = (h ? h + 'h' : '') + (r ? String(r).padStart(h ? 2 : 1, '0') + (h ? '' : 'min') : '');\n  }\n  hi.addEventListener('input', calc); hf.addEventListener('input', calc); calc();\n  const rep = document.getElementById('rep-on');\n  if (rep) rep.addEventListener('change', () => {\n    document.getElementById('rep-box').style.display = rep.checked ? '' : 'none';\n    for (const el of [hi, hf]) { el.readOnly = !rep.checked; if (!rep.checked) el.value = el.dataset.agenda; }\n    calc();\n  });\n</script>\n")
    ;  } 
    ; __append("\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "relatorio-semanal": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  rel = __locals.rel,
  agenda = __locals.agenda,
  a = __locals.a,
  dat = __locals.dat,
  fi = __locals.fi,
  s = __locals.s,
  U = __locals.U,
  itens = __locals.itens,
  erro = __locals.erro,
  acao = __locals.acao,
  csrf = __locals.csrf,
  aulaId = __locals.aulaId,
  admin = __locals.admin,
  professorNome = __locals.professorNome,
  i = __locals.i;
    ; __append( include('partials/topo', { titulo: 'Relatório semanal' }) )
    ; __append("\n")
    ;  const comRep = !!String(rel.reposicao || '').trim();
   const agendadas = agenda.map(a => ({ data: a.data, ini: a.hora_inicio, fim: a.hora_fim }));
   const chAgenda = agendadas.reduce((s, x) => s + U.chMinutos(x.ini, x.fim), 0);
   const linhas = itens.slice();
   while (linhas.length < agendadas.length + 2) linhas.push({ data: '', ini: '', fim: '' }); 
    ; __append("\n<div class=\"cab\"><h1>Relatório semanal")
    ; __append(escapeFn( rel.aluno_nome ? ' – ' + rel.aluno_nome : '' ))
    ; __append("</h1></div>\n")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n")
    ;  if (rel.reposicao_situacao === 'negada') { 
    ; __append("<div class=\"aviso aviso-erro\"><strong>A coordenação devolveu este relatório para correção.</strong>")
    ;  if (rel.reposicao_resposta) { 
    ; __append("<br>Resposta: ")
    ; __append(escapeFn( rel.reposicao_resposta ))
    ;  } 
    ; __append("</div>")
    ;  } 
    ; __append("\n<form method=\"post\" action=\"")
    ; __append(escapeFn( acao ))
    ; __append("\" class=\"cartao\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  ")
    ;  if (aulaId) { 
    ; __append("<input type=\"hidden\" name=\"aula_id\" value=\"")
    ; __append(escapeFn( aulaId ))
    ; __append("\">")
    ;  } 
    ; __append("\n  <div class=\"linha\">\n    <label>Professor(a)")
    ;  if (admin) { 
    ; __append("<input name=\"professor_nome\" value=\"")
    ; __append(escapeFn( professorNome ))
    ; __append("\">")
    ;  } else { 
    ; __append("<input value=\"")
    ; __append(escapeFn( professorNome ))
    ; __append("\" readonly>")
    ;  } 
    ; __append("</label>\n    <label>Aluno(a)<input value=\"")
    ; __append(escapeFn( rel.aluno_nome || '' ))
    ; __append("\" readonly></label>\n    <label>Disciplina<input value=\"")
    ; __append(escapeFn( rel.disciplina || '' ))
    ; __append("\" readonly></label>\n    <label>Contagem (aulas do mês)<input name=\"aulas_label\" value=\"")
    ; __append(escapeFn( rel.aulas_label || '' ))
    ; __append("\" ")
    ; __append(escapeFn( admin ? '' : 'readonly title="Calculada pelo site"' ))
    ; __append("></label>\n  </div>\n\n  <h2>Aulas da semana na agenda</h2>\n  ")
    ;  if (!agendadas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula da agenda ligada a este relatório.</p>")
    ;  } else { 
    ; __append("\n  <ul>")
    ;  for (const t of U.textoItens(agendadas)) { 
    ; __append("<li>")
    ; __append(escapeFn( t ))
    ; __append("</li>")
    ;  } 
    ; __append("</ul>\n  <p><strong>CH da semana pela agenda: ")
    ; __append(escapeFn( U.fmtCH(chAgenda) ))
    ; __append("</strong></p>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  const remarc = rel.remarcacao || agenda.map(a => U.textoRemarcacao(a)).filter(Boolean).join(' '); 
    ; __append("\n  ")
    ;  if (remarc) { 
    ; __append("<div class=\"aviso aviso-info\"><strong>Remarcação registrada pela coordenação:</strong> ")
    ; __append(escapeFn( remarc ))
    ; __append(" (aparece no relatório)</div>")
    ;  } 
    ; __append("\n\n  ")
    ;  if (!admin) { 
    ; __append("\n  <label class=\"check\" style=\"display:flex;gap:8px;align-items:center;font-weight:600;margin-top:10px\">\n    <input type=\"checkbox\" name=\"reposicao_on\" value=\"1\" id=\"rep-on\" style=\"width:auto\" ")
    ; __append(escapeFn( comRep ? 'checked' : '' ))
    ; __append(">\n    Houve adicional de tempo (reposição de tempo): pedir à coordenação para aprovar a CH</label>\n  <div id=\"rep-box\" class=\"cartao\" style=\"background:#fffaf0;")
    ; __append(escapeFn( comRep ? '' : 'display:none' ))
    ; __append("\">\n    <p class=\"dica\" style=\"margin-top:0\">As datas são as da agenda (remarcações já vêm registradas pela coordenação). Ajuste só o horário da aula que teve tempo a mais. A coordenação confere e aprova.</p>\n    <div class=\"tabela-wrap\"><table>\n      <tr><th>Aula</th><th>Início</th><th>Fim</th></tr>\n      ")
    ;  agendadas.forEach((x, i) => { const it = itens[i] || x; 
    ; __append("\n        <tr><td>")
    ; __append(escapeFn( U.diaSemana(x.data) ))
    ; __append(" ")
    ; __append(escapeFn( U.fmtData(x.data).slice(0,5) ))
    ; __append("<br><small>Agenda: ")
    ; __append(escapeFn( U.fmtHora(x.ini) ))
    ; __append(" às ")
    ; __append(escapeFn( U.fmtHora(x.fim) ))
    ; __append("</small></td>\n          <td><input type=\"time\" name=\"r_ini\" value=\"")
    ; __append(escapeFn( it.ini ))
    ; __append("\"></td><td><input type=\"time\" name=\"r_fim\" value=\"")
    ; __append(escapeFn( it.fim ))
    ; __append("\"></td></tr>\n      ")
    ;  }) 
    ; __append("\n    </table></div>\n    <label>Explique o adicional de tempo<textarea name=\"reposicao\" rows=\"3\" placeholder=\"Ex.: a aula de quarta durou 30 minutos a mais para terminar a revisão da prova.\">")
    ; __append(escapeFn( rel.reposicao || '' ))
    ; __append("</textarea></label>\n    <p class=\"dica\">Esse texto aparece no relatório, para os pais e a coordenação.</p>\n  </div>\n  ")
    ;  } else { 
    ; __append("\n  <input type=\"hidden\" name=\"reposicao_on\" value=\"1\">\n  <div class=\"cartao\" style=\"background:#fffaf0\">\n    <p class=\"dica\" style=\"margin-top:0\">Aulas que valem para este relatório (a CH e o valor são calculados por elas).</p>\n    <div class=\"tabela-wrap\"><table>\n      <tr><th>Data</th><th>Início</th><th>Fim</th></tr>\n      ")
    ;  for (const x of linhas) { 
    ; __append("\n        <tr><td><input type=\"date\" name=\"r_data\" value=\"")
    ; __append(escapeFn( x.data ))
    ; __append("\"></td><td><input type=\"time\" name=\"r_ini\" value=\"")
    ; __append(escapeFn( x.ini ))
    ; __append("\"></td><td><input type=\"time\" name=\"r_fim\" value=\"")
    ; __append(escapeFn( x.fim ))
    ; __append("\"></td></tr>\n      ")
    ;  } 
    ; __append("\n    </table></div>\n    ")
    ;  if (rel.reposicao) { 
    ; __append("\n    <label>Adicional de tempo (texto do professor, aparece no relatório)<textarea name=\"reposicao\" rows=\"3\">")
    ; __append(escapeFn( rel.reposicao ))
    ; __append("</textarea></label>\n    ")
    ;  } 
    ; __append("\n  </div>\n  ")
    ;  } 
    ; __append("\n\n  ")
    ;  if (rel.tipo !== 'falta') { 
    ; __append("\n  <label>Assunto das aulas<input name=\"assunto\" value=\"")
    ; __append(escapeFn( rel.assunto || '' ))
    ; __append("\" required></label>\n  <label>Desenvolvimento<textarea name=\"desenvolvimento\" rows=\"6\" required>")
    ; __append(escapeFn( rel.desenvolvimento || '' ))
    ; __append("</textarea></label>\n  <label>Desempenho<textarea name=\"desempenho\" rows=\"8\" required>")
    ; __append(escapeFn( rel.desempenho || '' ))
    ; __append("</textarea></label>\n  ")
    ;  } 
    ; __append("\n  ")
    ;  if (admin) { 
    ; __append("\n    ")
    ;  if (rel.situacao !== 'rascunho') { 
    ; __append("\n    <label>O que estava errado? (se mudar as aulas/CH, o professor recebe um aviso com este texto)\n      <textarea name=\"motivo\" rows=\"2\"></textarea></label>\n    ")
    ;  } 
    ; __append("\n    <button class=\"btn btn-pri\">Salvar relatório</button>\n  ")
    ;  } else { 
    ; __append("\n    <p class=\"dica\">Os valores são definidos pela coordenação. No próximo passo você revisa o relatório antes de enviar.</p>\n    <button class=\"btn btn-pri\">Revisar antes de enviar</button>\n  ")
    ;  } 
    ; __append("\n</form>\n<script>\n  const on = document.getElementById('rep-on'), box = document.getElementById('rep-box');\n  if (on) on.addEventListener('change', () => { box.style.display = on.checked ? '' : 'none'; });\n</script>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "relatorio-ver": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  r = __locals.r,
  U = __locals.U,
  pendent = __locals.pendent,
  aprovad = __locals.aprovad,
  negad = __locals.negad,
  user = __locals.user,
  csrf = __locals.csrf,
  s = __locals.s,
  $ = __locals.$,
  i = __locals.i,
  aulas_labe = __locals.aulas_labe,
  professor_nom = __locals.professor_nom,
  aluno_nom = __locals.aluno_nom,
  disciplin = __locals.disciplin,
  dat = __locals.dat,
  hora_inici = __locals.hora_inici,
  hora_fi = __locals.hora_fi,
  ch_minuto = __locals.ch_minuto,
  assunt = __locals.assunt,
  desenvolviment = __locals.desenvolviment,
  desempenh = __locals.desempenh,
  semana = __locals.semana,
  data_tx = __locals.data_tx,
  aulas_tx = __locals.aulas_tx,
  reposica = __locals.reposica,
  repTx = __locals.repTx,
  reposicao_titul = __locals.reposicao_titul,
  remarcaca = __locals.remarcaca,
  g = __locals.g,
  baixar = __locals.baixar;
    ; __append( include('partials/topo', { titulo: 'Relatório de aula' }) )
    ; __append("\n")
    ;  const rascunho = r.situacao === 'rascunho';
   const itensS = r.semanal ? JSON.parse(r.aulas_json || '[]') : [];
   const listaS = U.textoItens(itensS);
   const dataTxt = r.semanal && itensS.length > 1 ? U.fmtData(itensS[0].data).slice(0, 5) + ' a ' + U.fmtData(itensS[itensS.length - 1].data) : U.fmtData(r.data);
   const repTxt = String(r.reposicao || '').trim();
   const repSit = { pendente: ' (aguardando aprovação da coordenação)', aprovada: ' (aprovado pela coordenação)', negada: ' (devolvido pela coordenação)' }[r.reposicao_situacao] || ''; 
    ; __append("\n<div class=\"cab nao-imprimir\">\n  <h1>")
    ; __append(escapeFn( r.semanal ? 'Relatório semanal' : 'Relatório de aula' ))
    ;  if (rascunho) { 
    ; __append(" <span class=\"tag tag-aberto\">Rascunho – ainda não enviado</span>")
    ;  } 
    ;  if (r.situacao === 'aguardando') { 
    ; __append(" <span class=\"tag tag-aberto\">Aguardando a coordenação aprovar o adicional de tempo</span>")
    ;  } 
    ; __append("</h1>\n  <div class=\"acoes\">\n    <button type=\"button\" class=\"btn ")
    ; __append(escapeFn( rascunho ? '' : 'btn-pri' ))
    ; __append("\" id=\"btn-baixar\">Baixar PDF</button>\n    <button type=\"button\" class=\"btn\" id=\"btn-abrir\">Abrir PDF</button>\n    ")
    ;  if (user.role === 'admin') { 
    ; __append("<a class=\"btn\" href=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Editar</a>")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
    ;  if (user.role === 'professor' && rascunho) { 
    ; __append("\n<div class=\"cartao nao-imprimir\" style=\"border:2px solid var(--alerta)\">\n  <h2 style=\"margin-top:0\">Você não quer revisar o relatório antes de enviar à coordenação?</h2>\n  <p>Leia com atenção o relatório abaixo: aluno, data, horário, CH e os textos. <strong>Depois de enviado, ele não pode mais ser alterado nem enviado de novo</strong> (")
    ; __append(escapeFn( r.semanal ? 'um único relatório para as aulas da semana' : 'cada aula tem um único relatório' ))
    ; __append(").</p>\n  ")
    ;  if (repTxt) { 
    ; __append("<p class=\"aviso aviso-info\">Você informou adicional de tempo. Depois de enviado, o relatório vai para a coordenação aprovar a CH.</p>")
    ;  } 
    ; __append("\n  <div class=\"acoes\">\n    <a class=\"btn\" href=\"/professor/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Quero corrigir</a>\n    <form method=\"post\" action=\"/professor/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/enviar\" onsubmit=\"return confirm('Revisou tudo? Depois de enviado, o relatório não pode mais ser alterado.')\">\n      <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-pri\">Revisei. Enviar à coordenação</button></form>\n  </div>\n</div>\n")
    ;  } 
    ; __append("\n<div class=\"folha\">\n  ")
    ;  const m = (r.aulas_label || '').match(/^(.*?)\s+(do mês.*)$/i); 
    ; __append("\n  <div class=\"f-aulas\">")
    ;  if (m) { 
    ; __append(escapeFn( m[1] ))
    ; __append("<br>")
    ; __append(escapeFn( m[2] ))
    ;  } else { 
    ; __append(escapeFn( r.aulas_label || '' ))
    ;  } 
    ; __append("</div>\n  <div class=\"f-prof\">Prof: ")
    ; __append(escapeFn( r.professor_nome ))
    ; __append("</div>\n  <div class=\"f-data\">Data: ")
    ; __append(escapeFn( dataTxt ))
    ; __append("</div>\n  ")
    ;  if (r.semanal) { 
    ; __append("\n  <div class=\"f-aluno\"><b>ALUNO:</b> ")
    ; __append(escapeFn( String(r.aluno_nome).toUpperCase() ))
    ; __append(" &nbsp; <b>CH DA SEMANA:</b> ")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("<br><b>AULAS:</b> ")
    ; __append(escapeFn( listaS.join(' · ') ))
    ; __append("</div>\n  ")
    ;  } else { 
    ; __append("\n  <div class=\"f-aluno\"><b>ALUNO:</b> ")
    ; __append(escapeFn( String(r.aluno_nome).toUpperCase() ))
    ; __append("<br><b>HORÁRIO DE AULA:</b> ")
    ; __append(escapeFn( U.fmtHora(r.hora_inicio) ))
    ; __append(" às ")
    ; __append(escapeFn( U.fmtHora(r.hora_fim) ))
    ; __append(" &nbsp; <b>CH:</b> ")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</div>\n  ")
    ;  } 
    ; __append("\n  <div class=\"f-titulo\">")
    ; __append(escapeFn( r.semanal ? 'RELATÓRIO SEMANAL' : 'RELATÓRIO DE AULA' ))
    ; __append(" – ")
    ; __append(escapeFn( String(r.disciplina).toUpperCase() ))
    ; __append("</div>\n  <div class=\"f-corpo\">\n    ")
    ;  if (r.remarcacao) { 
    ; __append("<p><b>Remarcação:</b> ")
    ; __append(escapeFn( r.remarcacao ))
    ; __append("</p>")
    ;  } 
    ; __append("\n    ")
    ;  if (repTxt) { 
    ; __append("<p><b>Adicional de tempo (reposição)")
    ; __append(escapeFn( repSit ))
    ; __append(":</b> ")
    ; __append(escapeFn( repTxt ))
    ; __append("</p>")
    ;  } 
    ; __append("\n    <p><b>")
    ; __append(escapeFn( r.semanal ? 'Assunto das aulas' : 'Assunto da aula' ))
    ; __append(":</b> ")
    ; __append(escapeFn( r.assunto ))
    ; __append("</p>\n    <p><b>Desenvolvimento:</b> ")
    ; __append(escapeFn( r.desenvolvimento ))
    ; __append("</p>\n    <p><b>Desempenho:</b> ")
    ; __append(escapeFn( r.desempenho ))
    ; __append("</p>\n  </div>\n</div>\n<p class=\"dica nao-imprimir\" style=\"text-align:center\">Textos longos continuam em uma segunda página no PDF.</p>\n")
    ;  const dadosPDF = { id: r.id, aulas_label: r.aulas_label, professor_nome: r.professor_nome, aluno_nome: r.aluno_nome, disciplina: r.disciplina, data: r.data, hora_inicio: r.hora_inicio, hora_fim: r.hora_fim, ch_minutos: r.ch_minutos, assunto: r.assunto, desenvolvimento: r.desenvolvimento, desempenho: r.desempenho,
     semanal: !!r.semanal, data_txt: dataTxt, aulas_txt: listaS.join(' · '), reposicao: repTxt ? repTxt : null, reposicao_titulo: 'Adicional de tempo (reposição)' + repSit, remarcacao: r.remarcacao || null }; 
    ; __append("\n<script type=\"application/json\" id=\"dados-relatorio\">")
    ; __append( JSON.stringify(dadosPDF).replace(/</g, '\\u003c') )
    ; __append("</script>\n<script type=\"module\" src=\"/js/relatorio-pdf.js\"></script>\n<script type=\"module\">\n  (function () {\n    const r = JSON.parse(document.getElementById('dados-relatorio').textContent);\n    const gerar = (baixar, btn) => {\n      const txt = btn.textContent; btn.disabled = true; btn.textContent = 'Gerando…';\n      LispectorPDF.relatorioPDF(r, baixar).catch(e => { console.error(e); alert('Não foi possível gerar o PDF.'); })\n        .finally(() => { btn.disabled = false; btn.textContent = txt; });\n    };\n    const b = document.getElementById('btn-baixar'), a = document.getElementById('btn-abrir');\n    b.addEventListener('click', () => gerar(true, b));\n    a.addEventListener('click', () => gerar(false, a));\n    ")
    ;  if (typeof baixar !== 'undefined' && baixar) { 
    ; __append("gerar(true, b);")
    ;  } 
    ; __append("\n  })();\n</script>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
  "senha": function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  var __locals = (locals || {}),
titul = __locals.titul,
  user = __locals.user,
  erro = __locals.erro,
  csrf = __locals.csrf;
    ; __append( include('partials/topo', { titulo: 'Trocar senha' }) )
    ; __append("\n<form method=\"post\" action=\"/conta/senha\" class=\"cartao estreito\">\n  <h1>Trocar senha</h1>\n  ")
    ;  if (user.trocar_senha) { 
    ; __append("<p class=\"dica\">Por segurança, crie uma senha só sua antes de continuar.</p>")
    ;  } 
    ; __append("\n  ")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <label>Senha atual<input type=\"password\" name=\"atual\" required autocomplete=\"current-password\"></label>\n  <label>Nova senha (mín. 6 caracteres)<input type=\"password\" name=\"nova\" minlength=\"6\" required autocomplete=\"new-password\"></label>\n  <label>Confirme a nova senha<input type=\"password\" name=\"confirma\" minlength=\"6\" required autocomplete=\"new-password\"></label>\n  <button class=\"btn btn-pri\">Salvar senha</button>\n</form>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
  return __output;

},
};
