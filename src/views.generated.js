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
  professores = __locals.professores,
  aulas = __locals.aulas,
  vinculos = __locals.vinculos,
  csrf = __locals.csrf,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis,
  volta = __locals.volta;
    ; __append( include('../partials/topo', { titulo: 'Agenda' }) )
    ; __append("\n")
    ;  const extra = professorId ? '&professor=' + professorId : ''; const aqui = '/adm/agenda?modo=' + per.modo + '&ref=' + per.ref + extra; 
    ; __append("\n<h1>Agenda</h1>\n")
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
    ; __append("</select>\n</form>\n<details class=\"cartao\" ")
    ; __append(escapeFn( !aulas.length ? 'open' : '' ))
    ; __append(">\n  <summary><strong>+ Agendar aula</strong></summary>\n  ")
    ;  if (!vinculos.length) { 
    ; __append("<p class=\"aviso aviso-info\" style=\"margin-top:12px\">Primeiro vincule um professor a um aluno (na ficha do aluno).</p>")
    ;  } else { 
    ; __append("\n  <form method=\"post\" action=\"/adm/aulas\" style=\"margin-top:12px\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <label>Aluno – professor – disciplina<select name=\"vinculo_id\" required><option value=\"\">Escolha…</option>\n      ")
    ;  for (const v of vinculos) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( v.id ))
    ; __append("\">")
    ; __append(escapeFn( v.aluno_nome ))
    ; __append(" – ")
    ; __append(escapeFn( v.professor_nome ))
    ; __append(" – ")
    ; __append(escapeFn( v.disciplina ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n    <div class=\"linha\">\n      <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( per.ref ))
    ; __append("\" required></label>\n      <label>Início<input type=\"time\" name=\"hora_inicio\" required></label>\n      <label>Fim<input type=\"time\" name=\"hora_fim\" required></label>\n      <label>Repetir por (semanas)<input type=\"number\" name=\"repetir\" min=\"1\" max=\"52\" value=\"1\"></label>\n      <label>Situação<select name=\"status\"><option value=\"nao_confirmada\">Não confirmada</option><option value=\"confirmada\">Confirmada</option></select></label>\n    </div>\n    <label>Observação<input name=\"observacao\"></label>\n    <button class=\"btn btn-pri\">Agendar</button>\n  </form>\n  ")
    ;  } 
    ; __append("\n</details>\n<div class=\"cartao\">\n")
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
    ;  if (a.observacao) { 
    ; __append("<br><small>")
    ; __append(escapeFn( a.observacao ))
    ; __append("</small>")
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
    ;  if (a.relatorio_id) { 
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
  csrf = __locals.csrf,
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
    ; __append("\"></label>\n        <div class=\"acoes\" style=\"margin-bottom:12px\"><button class=\"btn btn-peq\">Salvar</button></div>\n      </form>\n      <div style=\"margin:-4px 0 12px\">")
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
    ; __append("</select></label>\n        <label>Disciplina<input name=\"disciplina\" required></label>\n      </div>\n      <div class=\"linha\">\n        <label>Responsável paga (R$/h)<input name=\"valor_hora_responsavel\" inputmode=\"decimal\" required></label>\n        <label>Professor recebe (R$/h)<input name=\"valor_hora_professor\" inputmode=\"decimal\" required></label>\n      </div>\n      <button class=\"btn btn-pri\">Vincular</button>\n    </form>\n  </div>\n  <form method=\"post\" action=\"/adm/alunos/")
    ; __append(escapeFn( a.id ))
    ; __append("/login\" class=\"cartao\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <h2 style=\"margin-top:0\">Login do aluno</h2>\n    <div class=\"linha\">\n      <label>Usuário<input name=\"username\" value=\"")
    ; __append(escapeFn( a.login_aluno || '' ))
    ; __append("\" required autocomplete=\"off\"></label>\n      <label>")
    ; __append(escapeFn( a.login_aluno ? 'Nova senha (opcional)' : 'Senha inicial' ))
    ; __append("<input type=\"text\" name=\"senha\" minlength=\"6\" ")
    ; __append(escapeFn( a.login_aluno ? '' : 'required' ))
    ; __append(" autocomplete=\"off\"></label>\n    </div>\n    <button class=\"btn\">")
    ; __append(escapeFn( a.login_aluno ? 'Atualizar login' : 'Criar login do aluno' ))
    ; __append("</button>\n  </form>\n  <div class=\"cartao\">")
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
  lista = __locals.lista,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Alunos' }) )
    ; __append("\n<div class=\"cab\"><h1>Alunos</h1><a class=\"btn btn-pri\" href=\"/adm/alunos/novo\">+ Cadastrar aluno</a></div>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum aluno cadastrado.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Aluno</th><th>Responsável</th><th>Escola</th><th>Ano/Série</th><th>Neurodiv.</th><th>Login do aluno</th><th></th></tr>\n  ")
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
    ; __append(escapeFn( a.login_aluno || '—' ))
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
  lista = __locals.lista,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Atestados' }) )
    ; __append("\n<h1>Atestados recebidos</h1>\n<div class=\"cartao\">\n")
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
  csrf = __locals.csrf,
  cfg = __locals.cfg;
    ; __append( include('../partials/topo', { titulo: 'Configurações' }) )
    ; __append("\n<h1>Configurações</h1>\n<form method=\"post\" action=\"/adm/config\" class=\"cartao\" style=\"max-width:640px\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <h2 style=\"margin-top:0\">Página de Solicitações (responsáveis)</h2>\n  <label>WhatsApp da empresa (com DDI e DDD, só números)<input name=\"whatsapp_numero\" value=\"")
    ; __append(escapeFn( cfg.whatsapp_numero ))
    ; __append("\" placeholder=\"5591985750140\"></label>\n  <label>Mensagem pronta do WhatsApp<textarea name=\"whatsapp_mensagem\" rows=\"3\">")
    ; __append(escapeFn( cfg.whatsapp_mensagem ))
    ; __append("</textarea></label>\n  <label>Texto exibido na página<textarea name=\"texto_solicitacoes\" rows=\"3\">")
    ; __append(escapeFn( cfg.texto_solicitacoes ))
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
  lista = __locals.lista,
  U = __locals.U;
    ; __append( include('../partials/topo', { titulo: 'Disponibilidades' }) )
    ; __append("\n<h1>Disponibilidade dos professores</h1>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum professor informou horários ainda.</p>")
    ;  } else { 
    ; __append("\n<div class=\"semana\">\n  ")
    ;  for (const d of [1,2,3,4,5,6,0]) { const itens = lista.filter(x => x.dia_semana === d); 
    ; __append("\n    <div class=\"dia\"><h4>")
    ; __append(escapeFn( U.DIAS[d] ))
    ; __append("</h4>\n      ")
    ;  for (const x of itens) { 
    ; __append("<div class=\"slot slot-disponivel\"><b>")
    ; __append(escapeFn( x.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( x.hora_fim ))
    ; __append("</b><a href=\"/adm/professores/")
    ; __append(escapeFn( x.professor_id ))
    ; __append("\">")
    ; __append(escapeFn( x.nome_completo ))
    ; __append("</a></div>")
    ;  } 
    ; __append("\n    </div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
    ;  } 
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
  responsaveis = __locals.responsaveis,
  U = __locals.U,
  csrf = __locals.csrf,
  professores = __locals.professores;
    ; __append( include('../partials/topo', { titulo: 'Financeiro' }) )
    ; __append("\n<h1>Financeiro</h1>\n<div class=\"dois\">\n  <div class=\"cartao\"><h2 style=\"margin-top:0\">Responsáveis</h2>\n    ")
    ;  if (!responsaveis.length) { 
    ; __append("<p class=\"vazio\">Nada lançado ainda.</p>")
    ;  } else { 
    ; __append("\n    <div class=\"tabela-wrap\"><table><tr><th>Responsável</th><th class=\"num\">Aulas</th><th class=\"num\">Em aberto</th><th class=\"num\">Pago</th><th></th></tr>\n      ")
    ;  for (const x of responsaveis) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( x.nome ))
    ;  if (x.telefone) { 
    ; __append("<br><small>")
    ; __append(escapeFn( x.telefone ))
    ; __append("</small>")
    ;  } 
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( x.n ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.devendo) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.pago) ))
    ; __append("</td>\n        <td>")
    ;  if (x.devendo > 0) { 
    ; __append("<form method=\"post\" action=\"/adm/financeiro/quitar\" onsubmit=\"return confirm('Marcar todas as aulas em aberto de ")
    ; __append(escapeFn( x.nome ))
    ; __append(" como pagas?')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"responsavel\"><input type=\"hidden\" name=\"id\" value=\"")
    ; __append(escapeFn( x.id ))
    ; __append("\"><button class=\"btn btn-peq\">Quitar tudo</button></form>")
    ;  } 
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    </table></div>")
    ;  } 
    ; __append("\n  </div>\n  <div class=\"cartao\"><h2 style=\"margin-top:0\">Professores</h2>\n    ")
    ;  if (!professores.length) { 
    ; __append("<p class=\"vazio\">Nada lançado ainda.</p>")
    ;  } else { 
    ; __append("\n    <div class=\"tabela-wrap\"><table><tr><th>Professor</th><th class=\"num\">CH</th><th class=\"num\">A repassar</th><th class=\"num\">Repassado</th><th></th></tr>\n      ")
    ;  for (const x of professores) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( x.nome_completo ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(x.ch) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.a_repassar) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.repassado) ))
    ; __append("</td>\n        <td>")
    ;  if (x.a_repassar > 0) { 
    ; __append("<form method=\"post\" action=\"/adm/financeiro/quitar\" onsubmit=\"return confirm('Marcar todo o saldo de ")
    ; __append(escapeFn( x.nome_completo ))
    ; __append(" como repassado?')\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"professor\"><input type=\"hidden\" name=\"id\" value=\"")
    ; __append(escapeFn( x.id ))
    ; __append("\"><button class=\"btn btn-peq\">Repassar tudo</button></form>")
    ;  } 
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n    </table></div>")
    ;  } 
    ; __append("\n  </div>\n</div>\n<p class=\"dica\">Para marcar aula por aula, use a página <a href=\"/adm/relatorios\">Relatórios</a>.</p>\n")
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
  totais = __locals.totais,
  U = __locals.U,
  sem = __locals.sem,
  aulas = __locals.aulas;
    ; __append( include('../partials/topo', { titulo: 'Painel' }) )
    ; __append("\n<h1>Painel da administração</h1>\n<div class=\"grade\">\n  <a class=\"kpi\" href=\"/adm/professores\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( totais.professores ))
    ; __append("</b><span>Professores</span></a>\n  <a class=\"kpi\" href=\"/adm/responsaveis\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( totais.responsaveis ))
    ; __append("</b><span>Responsáveis</span></a>\n  <a class=\"kpi\" href=\"/adm/alunos\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( totais.alunos ))
    ; __append("</b><span>Alunos</span></a>\n  <a class=\"kpi\" href=\"/adm/agenda\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( totais.naoConfirmadas ))
    ; __append("</b><span>Aulas a confirmar</span></a>\n  <a class=\"kpi\" href=\"/adm/financeiro\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( U.fmtMoeda(totais.aReceber) ))
    ; __append("</b><span>A receber dos responsáveis</span></a>\n  <a class=\"kpi\" href=\"/adm/financeiro\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( U.fmtMoeda(totais.aRepassar) ))
    ; __append("</b><span>A repassar aos professores</span></a>\n  <a class=\"kpi\" href=\"/adm/atestados\" style=\"text-decoration:none\"><b>")
    ; __append(escapeFn( totais.atestados ))
    ; __append("</b><span>Atestados (últimos 7 dias)</span></a>\n</div>\n<div class=\"cartao\">\n  <div class=\"cab\"><h2 style=\"margin:0\">Aulas desta semana (")
    ; __append(escapeFn( U.fmtData(sem.inicio) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(sem.fim) ))
    ; __append(")</h2><a class=\"btn btn-pri\" href=\"/adm/agenda\">Abrir agenda</a></div>\n  ")
    ;  if (!aulas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula agendada nesta semana.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Horário</th><th>Professor</th><th>Aluno</th><th>Disciplina</th><th>Situação</th></tr>\n    ")
    ;  for (const a of aulas) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( U.diaSemana(a.data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.disciplina ))
    ; __append("</td><td>")
    ; __append( include('../partials/status', { s: a.status }) )
    ; __append("</td></tr>")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n</div>\n")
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
    ; __append("</a></td><td>")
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
  lista = __locals.lista,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Professores' }) )
    ; __append("\n<div class=\"cab\"><h1>Professores</h1><a class=\"btn btn-pri\" href=\"/adm/professores/novo\">+ Cadastrar professor</a></div>\n<div class=\"cartao\">\n")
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
  professores = __locals.professores,
  query = __locals.query,
  alunos = __locals.alunos,
  lista = __locals.lista,
  U = __locals.U,
  csrf = __locals.csrf,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Relatórios' }) )
    ; __append("\n<h1>Relatórios de aula</h1>\n<form method=\"get\" class=\"cartao linha\" style=\"align-items:end\">\n  <label>Professor<select name=\"professor\"><option value=\"\">Todos</option>")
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
    ; __append("\"></label>\n  <div style=\"margin-bottom:12px\"><button class=\"btn\">Filtrar</button></div>\n</form>\n<div class=\"cartao\">\n")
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
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</td>\n      <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(r.valor_responsavel) ))
    ; __append("<br>\n        <form method=\"post\" action=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/pago\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"responsavel\"><input type=\"hidden\" name=\"valor\" value=\"")
    ; __append(escapeFn( r.pago_responsavel ? 0 : 1 ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"/adm/relatorios\">\n          <button class=\"tag ")
    ; __append(escapeFn( r.pago_responsavel ? 'tag-pago' : 'tag-aberto' ))
    ; __append("\" style=\"border:0;cursor:pointer\" title=\"Clique para alternar\">")
    ; __append(escapeFn( r.pago_responsavel ? 'Pago' : 'Em aberto' ))
    ; __append("</button></form></td>\n      <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(r.valor_professor) ))
    ; __append("<br>\n        <form method=\"post\" action=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/pago\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><input type=\"hidden\" name=\"quem\" value=\"professor\"><input type=\"hidden\" name=\"valor\" value=\"")
    ; __append(escapeFn( r.pago_professor ? 0 : 1 ))
    ; __append("\"><input type=\"hidden\" name=\"voltar\" value=\"/adm/relatorios\">\n          <button class=\"tag ")
    ; __append(escapeFn( r.pago_professor ? 'tag-pago' : 'tag-aberto' ))
    ; __append("\" style=\"border:0;cursor:pointer\" title=\"Clique para alternar\">")
    ; __append(escapeFn( r.pago_professor ? 'Repassado' : 'A repassar' ))
    ; __append("</button></form></td>\n      <td><div class=\"acoes\"><a class=\"btn btn-peq\" href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("\">Ver</a><a class=\"btn btn-peq\" href=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Editar</a>\n        ")
    ; __append( include('../partials/excluir', { tipo: 'relatorio', id: r.id, aviso: 'Excluir este relatório? O valor lançado também será removido.' }) )
    ; __append("</div></td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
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
  lista = __locals.lista,
  U = __locals.U,
  tip = __locals.tip,
  i = __locals.i,
  avis = __locals.avis;
    ; __append( include('../partials/topo', { titulo: 'Responsáveis' }) )
    ; __append("\n<div class=\"cab\"><h1>Responsáveis</h1><a class=\"btn btn-pri\" href=\"/adm/responsaveis/novo\">+ Cadastrar responsável</a></div>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum responsável cadastrado.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Nome</th><th>Login</th><th>Telefone</th><th class=\"num\">Alunos</th><th class=\"num\">Em aberto</th><th></th></tr>\n  ")
    ;  for (const u of lista) { 
    ; __append("\n    <tr><td><a href=\"/adm/responsaveis/")
    ; __append(escapeFn( u.id ))
    ; __append("\">")
    ; __append(escapeFn( u.nome ))
    ; __append("</a></td><td>")
    ; __append(escapeFn( u.username ))
    ; __append("</td><td>")
    ; __append(escapeFn( u.telefone || '' ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( u.n_alunos ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(u.devendo) ))
    ; __append("</td>\n      <td class=\"acoes\"><a class=\"btn btn-peq\" href=\"/adm/responsaveis/")
    ; __append(escapeFn( u.id ))
    ; __append("\">Editar</a>\n        ")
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
    ; __append("\n<div class=\"dois\">\n<form method=\"post\" action=\"/adm/responsaveis/")
    ; __append(escapeFn( editando ? u.id : 'novo' ))
    ; __append("\" class=\"cartao\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  <label>Nome<input name=\"nome\" value=\"")
    ; __append(escapeFn( u.nome || '' ))
    ; __append("\" required></label>\n  <div class=\"linha\">\n    <label>Usuário (login)<input name=\"username\" value=\"")
    ; __append(escapeFn( u.username || '' ))
    ; __append("\" required autocomplete=\"off\"></label>\n    <label>")
    ; __append(escapeFn( editando ? 'Nova senha (deixe em branco para manter)' : 'Senha inicial' ))
    ; __append("<input type=\"text\" name=\"senha\" ")
    ; __append(escapeFn( editando ? '' : 'required' ))
    ; __append(" minlength=\"6\" autocomplete=\"off\"></label>\n  </div>\n  <div class=\"linha\">\n    <label>Telefone<input name=\"telefone\" value=\"")
    ; __append(escapeFn( u.telefone || '' ))
    ; __append("\"></label>\n    <label>E-mail<input type=\"email\" name=\"email\" value=\"")
    ; __append(escapeFn( u.email || '' ))
    ; __append("\"></label>\n  </div>\n  <button class=\"btn btn-pri\">Salvar</button>\n</form>\n")
    ;  if (editando) { 
    ; __append("\n<div class=\"cartao\"><div class=\"cab\"><h2 style=\"margin:0\">Alunos</h2><a class=\"btn btn-peq\" href=\"/adm/alunos/novo?responsavel=")
    ; __append(escapeFn( u.id ))
    ; __append("\">+ Aluno</a></div>\n  ")
    ;  if (!alunos || !alunos.length) { 
    ; __append("<p class=\"vazio\">O responsável ainda não cadastrou alunos.</p>")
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
  "aluno/inicio": function anonymous(locals, escapeFn, include, rethrow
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
  fixos = __locals.fixos,
  U = __locals.U,
  anterior = __locals.anterior,
  sem = __locals.sem,
  proximo = __locals.proximo,
  dias = __locals.dias;
    ; __append( include('../partials/topo', { titulo: 'Meus horários' }) )
    ; __append("\n<h1>Olá, ")
    ; __append(escapeFn( a.nome.split(' ')[0] ))
    ; __append("!</h1>\n<div class=\"cartao\"><h2 style=\"margin-top:0\">Meus dados</h2>")
    ; __append( include('../partials/ficha-aluno', { a }) )
    ; __append("</div>\n")
    ;  if (fixos.length) { 
    ; __append("\n<div class=\"cartao\"><h2 style=\"margin-top:0\">Dias fixos de aula</h2>\n  <table>")
    ;  for (const f of fixos) { 
    ; __append("<tr><td>")
    ; __append(escapeFn( U.DIAS[Number(f.dow)] ))
    ; __append("</td><td>")
    ; __append(escapeFn( f.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( f.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( f.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( f.professor_nome ))
    ; __append("</td></tr>")
    ;  } 
    ; __append("</table>\n</div>\n")
    ;  } 
    ; __append("\n<div class=\"cartao\">\n  <div class=\"cab\"><h2 style=\"margin:0\">Agenda da semana</h2>\n    <div class=\"nav-per\"><a href=\"?ref=")
    ; __append(escapeFn( anterior ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( U.fmtData(sem.inicio) ))
    ; __append(" a ")
    ; __append(escapeFn( U.fmtData(sem.fim) ))
    ; __append("</strong><a href=\"?ref=")
    ; __append(escapeFn( proximo ))
    ; __append("\">›</a><a class=\"hoje\" href=\"?\">Hoje</a></div></div>\n  <div class=\"legenda\"><span class=\"l-minha\">Aula</span><span class=\"l-disp\">Livre</span></div>\n  <div class=\"semana\">\n    ")
    ;  for (const d of dias) { 
    ; __append("\n      <div class=\"dia ")
    ; __append(escapeFn( d.data === U.hoje() ? 'hoje' : '' ))
    ; __append("\"><h4>")
    ; __append(escapeFn( d.nome ))
    ; __append("<small>")
    ; __append(escapeFn( U.fmtData(d.data) ))
    ; __append("</small></h4>\n        ")
    ;  if (!d.aulas.length) { 
    ; __append("<div class=\"slot slot-disponivel\">Disponível</div>")
    ;  } 
    ; __append("\n        ")
    ;  for (const x of d.aulas) { 
    ; __append("<div class=\"slot slot-minha\"><b>")
    ; __append(escapeFn( x.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( x.hora_fim ))
    ; __append("</b>")
    ; __append(escapeFn( x.disciplina ))
    ; __append("<br><small>")
    ; __append(escapeFn( x.professor_nome ))
    ; __append("</small></div>")
    ;  } 
    ; __append("\n      </div>\n    ")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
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
  erro = __locals.erro,
  csrf = __locals.csrf,
  username = __locals.username,
  whatsappLink = __locals.whatsappLink;
    ; __append( include('partials/topo', { titulo: 'Entrar' }) )
    ; __append("\n<div class=\"login\">\n  <img src=\"/img/logo.png\" alt=\"Lispector – Aulas particulares e Reforço Escolar\" class=\"login-logo\">\n  <form method=\"post\" action=\"/login\" class=\"cartao\">\n    <h1>Entrar</h1>\n    ")
    ;  if (erro) { 
    ; __append("<div class=\"aviso aviso-erro\">")
    ; __append(escapeFn( erro ))
    ; __append("</div>")
    ;  } 
    ; __append("\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <label>Usuário<input name=\"username\" value=\"")
    ; __append(escapeFn( username ))
    ; __append("\" autocomplete=\"username\" required autofocus></label>\n    <label>Senha<input type=\"password\" name=\"password\" autocomplete=\"current-password\" required></label>\n    <button class=\"btn btn-pri largo\">Entrar</button>\n    <p class=\"dica\">Esqueceu a senha? Fale com a coordenação pelo <a href=\"")
    ; __append(escapeFn( whatsappLink() ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">WhatsApp</a>.</p>\n  </form>\n</div>\n")
    ; __append( include('partials/rodape') )
    ; __append("\n")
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
per = __locals.per,
  extra = __locals.extra,
  extr = __locals.extr,
  U = __locals.U;
    ; __append("<div class=\"periodo\">\n  <div class=\"seg\">\n    <a class=\"")
    ; __append(escapeFn( per.modo === 'semana' ? 'ativo' : '' ))
    ; __append("\" href=\"?modo=semana&ref=")
    ; __append(escapeFn( per.ref ))
    ; __append(escapeFn( typeof extra !== 'undefined' ? extra : '' ))
    ; __append("\">Semana</a>\n    <a class=\"")
    ; __append(escapeFn( per.modo === 'mes' ? 'ativo' : '' ))
    ; __append("\" href=\"?modo=mes&ref=")
    ; __append(escapeFn( per.ref ))
    ; __append(escapeFn( typeof extra !== 'undefined' ? extra : '' ))
    ; __append("\">Mês</a>\n  </div>\n  <div class=\"nav-per\">\n    <a href=\"?modo=")
    ; __append(escapeFn( per.modo ))
    ; __append("&ref=")
    ; __append(escapeFn( per.anterior ))
    ; __append(escapeFn( typeof extra !== 'undefined' ? extra : '' ))
    ; __append("\" aria-label=\"Anterior\">‹</a>\n    <strong>")
    ; __append(escapeFn( per.modo === 'mes' ? ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][Number(per.inicio.slice(5,7))-1] + ' de ' + per.inicio.slice(0,4) : U.fmtData(per.inicio) + ' a ' + U.fmtData(per.fim) ))
    ; __append("</strong>\n    <a href=\"?modo=")
    ; __append(escapeFn( per.modo ))
    ; __append("&ref=")
    ; __append(escapeFn( per.proximo ))
    ; __append(escapeFn( typeof extra !== 'undefined' ? extra : '' ))
    ; __append("\" aria-label=\"Próximo\">›</a>\n    <a class=\"hoje\" href=\"?modo=")
    ; __append(escapeFn( per.modo ))
    ; __append(escapeFn( typeof extra !== 'undefined' ? extra : '' ))
    ; __append("\">Hoje</a>\n  </div>\n</div>\n")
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
  responsave = __locals.responsave,
  alun = __locals.alun,
  csrf = __locals.csrf,
  path = __locals.path,
  flash = __locals.flash;
    ; __append("<!doctype html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>")
    ; __append(escapeFn( typeof titulo !== 'undefined' ? titulo + ' · ' : '' ))
    ; __append("Lispector Belém</title>\n<link rel=\"icon\" href=\"/img/livro.png\">\n<link rel=\"stylesheet\" href=\"/css/style.css\">\n</head>\n<body>\n")
    ;  if (user) {
  const menus = {
    admin: [['/adm','Painel'],['/adm/agenda','Agenda'],['/adm/professores','Professores'],['/adm/responsaveis','Responsáveis'],['/adm/alunos','Alunos'],['/adm/relatorios','Relatórios'],['/adm/financeiro','Financeiro'],['/adm/disponibilidades','Disponibilidades'],['/adm/atestados','Atestados'],['/adm/config','Configurações']],
    professor: [['/professor/agenda','Agendamentos'],['/professor/relatorios','Relatórios'],['/professor/alunos','Meus alunos'],['/professor/disponibilidade','Disponibilidade'],['/professor/saldo','Saldo'],['/professor/atestados','Atestados'],['/professor/perfil','Meu perfil']],
    responsavel: [['/responsavel/cadastro','Cadastro do aluno'],['/responsavel/agenda','Agenda'],['/responsavel/relatorios','Relatórios'],['/responsavel/pagamentos','Pagamentos'],['/responsavel/atestados','Atestados'],['/responsavel/solicitacoes','Solicitações']],
    aluno: [['/aluno','Meus horários']],
  };
  const perfis = { admin: 'Administração', professor: 'Professor(a)', responsavel: 'Responsável', aluno: 'Aluno(a)' };

    ; __append("\n<header class=\"topo\">\n  <div class=\"topo-in\">\n    <a href=\"/\" class=\"marca\"><img src=\"/img/logo.png\" alt=\"Lispector – Aulas particulares e Reforço Escolar\"></a>\n    <div class=\"quem\">\n      <span><strong>")
    ; __append(escapeFn( user.nome ))
    ; __append("</strong><small>")
    ; __append(escapeFn( perfis[user.role] ))
    ; __append("</small></span>\n      <a href=\"/conta/senha\" class=\"link-sec\">Trocar senha</a>\n      <form method=\"post\" action=\"/logout\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn-sair\">Sair</button></form>\n    </div>\n  </div>\n  <nav class=\"menu\">\n    ")
    ;  for (const [href, rot] of menus[user.role]) { const ativo = path === href || (href !== '/adm' && href !== '/aluno' && path.startsWith(href)); 
    ; __append("\n      <a href=\"")
    ; __append(escapeFn( href ))
    ; __append("\" class=\"")
    ; __append(escapeFn( ativo ? 'ativo' : '' ))
    ; __append("\">")
    ; __append(escapeFn( rot ))
    ; __append("</a>\n    ")
    ;  } 
    ; __append("\n  </nav>\n</header>\n")
    ;  } 
    ; __append("\n<main class=\"")
    ; __append(escapeFn( user ? 'conteudo' : 'conteudo-solto' ))
    ; __append("\">\n")
    ;  if (flash) { 
    ; __append("<div class=\"aviso aviso-")
    ; __append(escapeFn( flash.tipo ))
    ; __append("\">")
    ; __append(escapeFn( flash.texto ))
    ; __append("</div>")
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
  per = __locals.per,
  confirmadas = __locals.confirmadas,
  naoConfirmadas = __locals.naoConfirmadas,
  U = __locals.U,
  s = __locals.s,
  lista = __locals.lista,
  vazio = __locals.vazio,
  canceladas = __locals.canceladas;
    ; __append( include('../partials/topo', { titulo: 'Agendamentos' }) )
    ; __append("\n<div class=\"cab\"><h1>Agendamentos</h1><a class=\"btn btn-pri\" href=\"/professor/relatorios/novo\">+ Novo relatório</a></div>\n")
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
    ;  } else if (a.status !== 'cancelada' && a.data <= U.hoje()) { 
    ; __append("<a href=\"/professor/relatorios/novo?aula=")
    ; __append(escapeFn( a.id ))
    ; __append("\">Lançar relatório</a>")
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
  alunos = __locals.alunos;
    ; __append( include('../partials/topo', { titulo: 'Meus alunos' }) )
    ; __append("\n<h1>Meus alunos</h1>\n<div class=\"cartao\">\n")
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
  csrf = __locals.csrf,
  U = __locals.U,
  lista = __locals.lista;
    ; __append( include('../partials/topo', { titulo: 'Disponibilidade' }) )
    ; __append("\n<h1>Minha disponibilidade</h1>\n<p class=\"dica\">Informe os dias e horários em que você pode dar aula. A coordenação usa isso para agendar.</p>\n<div class=\"dois\">\n  <form method=\"post\" action=\"/professor/disponibilidade\" class=\"cartao\">\n    <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n    <h2 style=\"margin-top:0\">Adicionar horário</h2>\n    <fieldset><legend>Dias</legend><div class=\"opcoes\">\n      ")
    ;  [1,2,3,4,5,6,0].forEach(d => { 
    ; __append("<label><input type=\"checkbox\" name=\"dia_semana\" value=\"")
    ; __append(escapeFn( d ))
    ; __append("\">")
    ; __append(escapeFn( U.DIAS[d] ))
    ; __append("</label>")
    ;  }) 
    ; __append("\n    </div></fieldset>\n    <div class=\"linha\">\n      <label>Das<input type=\"time\" name=\"hora_inicio\" required></label>\n      <label>Até<input type=\"time\" name=\"hora_fim\" required></label>\n    </div>\n    <button class=\"btn btn-pri\">Adicionar</button>\n  </form>\n  <div class=\"cartao\">\n    <h2 style=\"margin-top:0\">Horários informados</h2>\n    ")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum horário informado.</p>")
    ;  } else { 
    ; __append("\n    <table>\n      ")
    ;  for (const d of lista) { 
    ; __append("\n        <tr><td>")
    ; __append(escapeFn( U.DIAS[d.dia_semana] ))
    ; __append("</td><td>")
    ; __append(escapeFn( d.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( d.hora_fim ))
    ; __append("</td>\n          <td class=\"num\"><form method=\"post\" action=\"/professor/disponibilidade/")
    ; __append(escapeFn( d.id ))
    ; __append("/excluir\"><input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Remover</button></form></td></tr>\n      ")
    ;  } 
    ; __append("\n    </table>\n    ")
    ;  } 
    ; __append("\n  </div>\n</div>\n")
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
  csrf = __locals.csrf,
  p = __locals.p;
    ; __append( include('../partials/topo', { titulo: 'Meu perfil' }) )
    ; __append("\n<h1>Meu perfil</h1>\n<form method=\"post\" action=\"/professor/perfil?_csrf=")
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
  lista = __locals.lista,
  U = __locals.U;
    ; __append( include('../partials/topo', { titulo: 'Relatórios' }) )
    ; __append("\n<div class=\"cab\"><h1>Meus relatórios</h1><a class=\"btn btn-pri\" href=\"/professor/relatorios/novo\">+ Novo relatório</a></div>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório ainda.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Data</th><th>Aluno</th><th>Disciplina</th><th>Horário</th><th>CH</th><th></th></tr>\n  ")
    ;  for (const r of lista) { 
    ; __append("\n    <tr><td>")
    ; __append(escapeFn( U.fmtData(r.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( r.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</td>\n      <td class=\"acoes\"><a href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("\">Ver</a> · <a href=\"/professor/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Editar</a> · <a href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("?baixar=1\">PDF</a></td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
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
  U = __locals.U,
  geral = __locals.geral,
  ant = __locals.ant,
  mes = __locals.mes,
  prox = __locals.prox,
  lista = __locals.lista,
  s = __locals.s;
    ; __append( include('../partials/topo', { titulo: 'Saldo' }) )
    ; __append("\n<h1>Saldo</h1>\n<div class=\"grade\">\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( U.fmtMoeda(geral.a_receber) ))
    ; __append("</b><span>A receber (todos os meses)</span></div>\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( U.fmtMoeda(geral.recebido) ))
    ; __append("</b><span>Já recebido</span></div>\n</div>\n<div class=\"cartao\">\n  <div class=\"cab\"><h2 style=\"margin:0\">Aulas do mês</h2>\n    <div class=\"nav-per\"><a href=\"?mes=")
    ; __append(escapeFn( ant ))
    ; __append("\">‹</a><strong>")
    ; __append(escapeFn( mes.slice(5) ))
    ; __append("/")
    ; __append(escapeFn( mes.slice(0,4) ))
    ; __append("</strong><a href=\"?mes=")
    ; __append(escapeFn( prox ))
    ; __append("\">›</a></div></div>\n  ")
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
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(x.ch_minutos) ))
    ; __append("</td>\n        <td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_hora_professor) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_professor) ))
    ; __append("</td>\n        <td><span class=\"tag ")
    ; __append(escapeFn( x.pago_professor ? 'tag-pago' : 'tag-aberto' ))
    ; __append("\">")
    ; __append(escapeFn( x.pago_professor ? 'Recebido' : 'A receber' ))
    ; __append("</span></td></tr>\n    ")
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
  vinculos = __locals.vinculos,
  aulas = __locals.aulas,
  U = __locals.U,
  acao = __locals.acao,
  csrf = __locals.csrf,
  admin = __locals.admin,
  professorNome = __locals.professorNome;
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
    ;  if (!vinculos.length) { 
    ; __append("\n  <div class=\"aviso aviso-info\">Você ainda não tem alunos vinculados. A administração precisa vincular você a um aluno antes de lançar relatórios.</div>\n")
    ;  } else { 
    ; __append("\n")
    ;  if (aulas && aulas.length && !rel.id) { 
    ; __append("\n  <div class=\"cartao\">\n    <h3 style=\"margin-top:0\">Preencher a partir de uma aula agendada</h3>\n    <div class=\"acoes\">\n      ")
    ;  for (const a of aulas) { 
    ; __append("\n        <a class=\"btn btn-peq ")
    ; __append(escapeFn( Number(rel.aula_id) === a.id ? 'btn-pri' : '' ))
    ; __append("\" href=\"?aula=")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append(" · ")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append(" · ")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append(" (")
    ; __append(escapeFn( a.disciplina ))
    ; __append(")</a>\n      ")
    ;  } 
    ; __append("\n    </div>\n  </div>\n")
    ;  } 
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
    ; __append("\n    </label>\n    <label>Aluno(a)\n      <select name=\"vinculo_id\" required id=\"vinculo\">\n        <option value=\"\">Escolha…</option>\n        ")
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
    ; __append("\" required></label>\n  </div>\n  <div class=\"linha\">\n    <label>Data<input type=\"date\" name=\"data\" value=\"")
    ; __append(escapeFn( rel.data || '' ))
    ; __append("\" required></label>\n    <label>Início<input type=\"time\" name=\"hora_inicio\" id=\"hi\" value=\"")
    ; __append(escapeFn( rel.hora_inicio || '' ))
    ; __append("\" required></label>\n    <label>Fim<input type=\"time\" name=\"hora_fim\" id=\"hf\" value=\"")
    ; __append(escapeFn( rel.hora_fim || '' ))
    ; __append("\" required></label>\n    <label>CH (carga horária)<input id=\"ch\" readonly value=\"")
    ; __append(escapeFn( rel.ch_minutos ? U.fmtCH(rel.ch_minutos) : '' ))
    ; __append("\"></label>\n    <label>Cabeçalho (aulas do mês)<input name=\"aulas_label\" value=\"")
    ; __append(escapeFn( rel.aulas_label || '' ))
    ; __append("\" placeholder=\"Ex.: Aulas 01 e 02 do mês 11\"></label>\n  </div>\n  <label>Assunto da aula<input name=\"assunto\" value=\"")
    ; __append(escapeFn( rel.assunto || '' ))
    ; __append("\" required></label>\n  <label>Desenvolvimento<textarea name=\"desenvolvimento\" rows=\"6\" required>")
    ; __append(escapeFn( rel.desenvolvimento || '' ))
    ; __append("</textarea></label>\n  <label>Desempenho<textarea name=\"desempenho\" rows=\"8\" required>")
    ; __append(escapeFn( rel.desempenho || '' ))
    ; __append("</textarea></label>\n  <p class=\"dica\">Ao salvar, o valor da aula é lançado automaticamente para o responsável e no saldo do professor, conforme os valores definidos pela administração.</p>\n  <button class=\"btn btn-pri\">Salvar relatório</button>\n</form>\n<script>\n  const sel = document.getElementById('vinculo'), disc = document.getElementById('disciplina');\n  sel.addEventListener('change', () => { const o = sel.selectedOptions[0]; if (o && o.dataset.disciplina) disc.value = o.dataset.disciplina; });\n  const hi = document.getElementById('hi'), hf = document.getElementById('hf'), ch = document.getElementById('ch');\n  function calc() {\n    if (!hi.value || !hf.value) return;\n    const m = (hf.value.split(':')[0]*60 + +hf.value.split(':')[1]) - (hi.value.split(':')[0]*60 + +hi.value.split(':')[1]);\n    if (m <= 0) { ch.value = 'confira o horário'; return; }\n    const h = Math.floor(m/60), r = m % 60;\n    ch.value = (h ? h + 'h' : '') + (r ? String(r).padStart(h ? 2 : 1, '0') + (h ? '' : 'min') : '');\n  }\n  hi.addEventListener('input', calc); hf.addEventListener('input', calc); calc();\n</script>\n")
    ;  } 
    ; __append("\n")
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
  user = __locals.user,
  r = __locals.r,
  s = __locals.s,
  $ = __locals.$,
  i = __locals.i,
  U = __locals.U,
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
  g = __locals.g,
  baixar = __locals.baixar;
    ; __append( include('partials/topo', { titulo: 'Relatório de aula' }) )
    ; __append("\n<div class=\"cab nao-imprimir\">\n  <h1>Relatório de aula</h1>\n  <div class=\"acoes\">\n    <button type=\"button\" class=\"btn btn-pri\" id=\"btn-baixar\">Baixar PDF</button>\n    <button type=\"button\" class=\"btn\" id=\"btn-abrir\">Abrir PDF</button>\n    ")
    ;  if (user.role === 'professor') { 
    ; __append("<a class=\"btn\" href=\"/professor/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Editar</a>")
    ;  } 
    ; __append("\n    ")
    ;  if (user.role === 'admin') { 
    ; __append("<a class=\"btn\" href=\"/adm/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("/editar\">Editar</a>")
    ;  } 
    ; __append("\n  </div>\n</div>\n<div class=\"folha\">\n  ")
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
    ; __append(escapeFn( U.fmtData(r.data) ))
    ; __append("</div>\n  <div class=\"f-aluno\"><b>ALUNO:</b> ")
    ; __append(escapeFn( String(r.aluno_nome).toUpperCase() ))
    ; __append("<br><b>HORÁRIO DE AULA:</b> ")
    ; __append(escapeFn( U.fmtHora(r.hora_inicio) ))
    ; __append(" às ")
    ; __append(escapeFn( U.fmtHora(r.hora_fim) ))
    ; __append(" &nbsp; <b>CH:</b> ")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</div>\n  <div class=\"f-titulo\">RELATÓRIO DE AULA – ")
    ; __append(escapeFn( String(r.disciplina).toUpperCase() ))
    ; __append("</div>\n  <div class=\"f-corpo\">\n    <p><b>Assunto da aula:</b> ")
    ; __append(escapeFn( r.assunto ))
    ; __append("</p>\n    <p><b>Desenvolvimento:</b> ")
    ; __append(escapeFn( r.desenvolvimento ))
    ; __append("</p>\n    <p><b>Desempenho:</b> ")
    ; __append(escapeFn( r.desempenho ))
    ; __append("</p>\n  </div>\n</div>\n<p class=\"dica nao-imprimir\" style=\"text-align:center\">Textos longos continuam em uma segunda página no PDF.</p>\n")
    ;  const dadosPDF = { id: r.id, aulas_label: r.aulas_label, professor_nome: r.professor_nome, aluno_nome: r.aluno_nome, disciplina: r.disciplina, data: r.data, hora_inicio: r.hora_inicio, hora_fim: r.hora_fim, ch_minutos: r.ch_minutos, assunto: r.assunto, desenvolvimento: r.desenvolvimento, desempenho: r.desempenho }; 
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
  "responsavel/agenda": function anonymous(locals, escapeFn, include, rethrow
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
  per = __locals.per,
  aulas = __locals.aulas,
  U = __locals.U,
  csrf = __locals.csrf;
    ; __append( include('../partials/topo', { titulo: 'Agenda' }) )
    ; __append("\n<h1>Agenda de aulas</h1>\n<div class=\"aviso aviso-info\"><strong>Regra de cancelamento:</strong> aulas à tarde podem ser canceladas até as 12h (meio-dia) do dia da aula. Aulas pela manhã podem ser canceladas até o dia anterior. Depois disso, fale com a coordenação.</div>\n")
    ; __append( include('../partials/periodo', { per }) )
    ; __append("\n<div class=\"cartao\">\n")
    ;  if (!aulas.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula neste período.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Data</th><th>Horário</th><th>Aluno</th><th>Disciplina</th><th>Professor(a)</th><th>Situação</th><th></th></tr>\n  ")
    ;  for (const a of aulas) { 
    ; __append("\n    <tr><td>")
    ; __append(escapeFn( U.diaSemana(a.data) ))
    ; __append(", ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( a.hora_fim ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( a.professor_nome ))
    ; __append("</td>\n      <td>")
    ; __append( include('../partials/status', { s: a.status }) )
    ; __append("</td>\n      <td>")
    ;  if (a.podeCancelar) { 
    ; __append("\n        <form method=\"post\" action=\"/responsavel/aulas/")
    ; __append(escapeFn( a.id ))
    ; __append("/cancelar\" onsubmit=\"return confirm('Cancelar a aula de ")
    ; __append(escapeFn( U.fmtData(a.data) ))
    ; __append(" às ")
    ; __append(escapeFn( a.hora_inicio ))
    ; __append("?')\">\n          <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\"><button class=\"btn btn-peq btn-perigo\">Cancelar</button></form>\n        <small>Prazo: ")
    ; __append(escapeFn( a.prazo ))
    ; __append("</small>\n      ")
    ;  } else if (a.status === 'confirmada' || a.status === 'nao_confirmada') { 
    ; __append("<small>Prazo de cancelamento encerrado</small>")
    ;  } 
    ; __append("</td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "responsavel/cadastro": function anonymous(locals, escapeFn, include, rethrow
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
  filhos = __locals.filhos,
  a = __locals.a,
  novo = __locals.novo,
  csrf = __locals.csrf;
    ; __append( include('../partials/topo', { titulo: 'Cadastro do aluno' }) )
    ; __append("\n<div class=\"cab\"><h1>Cadastro do aluno</h1>\n  <div class=\"acoes\">\n    ")
    ;  for (const f of filhos) { 
    ; __append("<a class=\"btn btn-peq ")
    ; __append(escapeFn( a.id === f.id ? 'btn-pri' : '' ))
    ; __append("\" href=\"?aluno=")
    ; __append(escapeFn( f.id ))
    ; __append("\">")
    ; __append(escapeFn( f.nome ))
    ; __append("</a>")
    ;  } 
    ; __append("\n    <a class=\"btn btn-peq ")
    ; __append(escapeFn( novo && filhos.length ? 'btn-pri' : '' ))
    ; __append("\" href=\"?novo=1\">+ Outro filho(a)</a>\n  </div>\n</div>\n")
    ;  if (!filhos.length) { 
    ; __append("<div class=\"aviso aviso-info\">Bem-vindo(a)! Preencha os dados do aluno para começarmos.</div>")
    ;  } 
    ; __append("\n<form method=\"post\" action=\"/responsavel/cadastro\" class=\"cartao\" style=\"max-width:760px\">\n  <input type=\"hidden\" name=\"_csrf\" value=\"")
    ; __append(escapeFn( csrf ))
    ; __append("\">\n  ")
    ;  if (!novo) { 
    ; __append("<input type=\"hidden\" name=\"id\" value=\"")
    ; __append(escapeFn( a.id ))
    ; __append("\">")
    ;  } 
    ; __append("\n  <h2 style=\"margin-top:0\">DADOS DO ALUNO</h2>\n  <label>Nome do responsável<input name=\"nome_responsavel\" value=\"")
    ; __append(escapeFn( a.nome_responsavel || '' ))
    ; __append("\" required></label>\n  <label>Nome do aluno<input name=\"nome\" value=\"")
    ; __append(escapeFn( a.nome || '' ))
    ; __append("\" required></label>\n  <div class=\"linha\">\n    <label>Escola<input name=\"escola\" value=\"")
    ; __append(escapeFn( a.escola || '' ))
    ; __append("\"></label>\n    <label>Ano/Série<input name=\"ano_serie\" value=\"")
    ; __append(escapeFn( a.ano_serie || '' ))
    ; __append("\"></label>\n  </div>\n  <label>Endereço<input name=\"endereco\" value=\"")
    ; __append(escapeFn( a.endereco || '' ))
    ; __append("\"></label>\n  <label>Disciplinas<input name=\"disciplinas\" value=\"")
    ; __append(escapeFn( a.disciplinas || '' ))
    ; __append("\" placeholder=\"Ex.: Matemática, Português\"></label>\n  <fieldset><legend>Aluno neurodivergente</legend><div class=\"opcoes\">\n    <label><input type=\"radio\" name=\"neurodivergente\" value=\"1\" ")
    ; __append(escapeFn( a.neurodivergente ? 'checked' : '' ))
    ; __append(">Sim</label>\n    <label><input type=\"radio\" name=\"neurodivergente\" value=\"0\" ")
    ; __append(escapeFn( !a.neurodivergente ? 'checked' : '' ))
    ; __append(">Não</label>\n  </div></fieldset>\n  <button class=\"btn btn-pri\">Salvar cadastro</button>\n</form>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "responsavel/pagamentos": function anonymous(locals, escapeFn, include, rethrow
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
  devendo = __locals.devendo,
  pago = __locals.pago,
  lista = __locals.lista;
    ; __append( include('../partials/topo', { titulo: 'Pagamentos' }) )
    ; __append("\n<h1>Pagamentos</h1>\n<div class=\"grade\">\n  <div class=\"kpi\"><b style=\"color:var(--vermelho)\">")
    ; __append(escapeFn( U.fmtMoeda(devendo) ))
    ; __append("</b><span>Total em aberto</span></div>\n  <div class=\"kpi\"><b>")
    ; __append(escapeFn( U.fmtMoeda(pago) ))
    ; __append("</b><span>Já pago</span></div>\n</div>\n<div class=\"cartao\">\n  <h2 style=\"margin-top:0\">Aulas que ocorreram</h2>\n  ")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhuma aula registrada ainda.</p>")
    ;  } else { 
    ; __append("\n  <div class=\"tabela-wrap\"><table>\n    <tr><th>Data</th><th>Aluno</th><th>Disciplina</th><th>Horário</th><th class=\"num\">CH</th><th class=\"num\">Valor (hora)</th><th class=\"num\">Total</th><th>Situação</th></tr>\n    ")
    ;  for (const x of lista) { 
    ; __append("\n      <tr><td>")
    ; __append(escapeFn( U.fmtData(x.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( x.hora_inicio ))
    ; __append("–")
    ; __append(escapeFn( x.hora_fim ))
    ; __append("</td>\n        <td class=\"num\">")
    ; __append(escapeFn( U.fmtCH(x.ch_minutos) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_hora_responsavel) ))
    ; __append("</td><td class=\"num\">")
    ; __append(escapeFn( U.fmtMoeda(x.valor_responsavel) ))
    ; __append("</td>\n        <td><span class=\"tag ")
    ; __append(escapeFn( x.pago_responsavel ? 'tag-pago' : 'tag-aberto' ))
    ; __append("\">")
    ; __append(escapeFn( x.pago_responsavel ? 'Pago' : 'Em aberto' ))
    ; __append("</span></td></tr>\n    ")
    ;  } 
    ; __append("\n  </table></div>\n  ")
    ;  } 
    ; __append("\n  <p class=\"dica\">Dúvidas sobre valores? Use a página <a href=\"/responsavel/solicitacoes\">Solicitações</a>.</p>\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "responsavel/relatorios": function anonymous(locals, escapeFn, include, rethrow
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
  lista = __locals.lista,
  U = __locals.U;
    ; __append( include('../partials/topo', { titulo: 'Relatórios' }) )
    ; __append("\n<h1>Relatórios de aula</h1>\n<div class=\"cartao\">\n")
    ;  if (!lista.length) { 
    ; __append("<p class=\"vazio\">Nenhum relatório disponível ainda.</p>")
    ;  } else { 
    ; __append("\n<div class=\"tabela-wrap\"><table>\n  <tr><th>Data</th><th>Aluno</th><th>Disciplina</th><th>Professor(a)</th><th>CH</th><th></th></tr>\n  ")
    ;  for (const r of lista) { 
    ; __append("\n    <tr><td>")
    ; __append(escapeFn( U.fmtData(r.data) ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.aluno_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.disciplina ))
    ; __append("</td><td>")
    ; __append(escapeFn( r.professor_nome ))
    ; __append("</td><td>")
    ; __append(escapeFn( U.fmtCH(r.ch_minutos) ))
    ; __append("</td>\n      <td class=\"acoes\"><a class=\"btn btn-peq\" href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("\">Visualizar</a><a class=\"btn btn-peq btn-pri\" href=\"/relatorios/")
    ; __append(escapeFn( r.id ))
    ; __append("?baixar=1\">Baixar</a></td></tr>\n  ")
    ;  } 
    ; __append("\n</table></div>\n")
    ;  } 
    ; __append("\n</div>\n")
    ; __append( include('../partials/rodape') )
    ; __append("\n")
  return __output;

},
  "responsavel/solicitacoes": function anonymous(locals, escapeFn, include, rethrow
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
  texto = __locals.texto,
  whatsappLink = __locals.whatsappLink;
    ; __append( include('../partials/topo', { titulo: 'Solicitações' }) )
    ; __append("\n<h1>Solicitações</h1>\n<div class=\"cartao\" style=\"max-width:640px\">\n  <p>")
    ; __append(escapeFn( texto ))
    ; __append("</p>\n  <p><a class=\"btn btn-whats\" href=\"")
    ; __append(escapeFn( whatsappLink() ))
    ; __append("\" target=\"_blank\" rel=\"noopener\">Falar com a coordenação no WhatsApp</a></p>\n  <p class=\"dica\">Ao clicar, o WhatsApp abre com uma mensagem pronta pedindo contato com a coordenação.</p>\n</div>\n")
    ; __append( include('../partials/rodape') )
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
