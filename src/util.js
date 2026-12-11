// Funções auxiliares e regras de negócio

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function pad(n) { return String(n).padStart(2, '0'); }

// Horário de Belém: UTC-3 o ano todo (sem horário de verão).
// As contas são feitas em UTC com esse deslocamento fixo, para dar o mesmo
// resultado no computador e na Cloudflare (que sempre roda em UTC).
const FUSO_MS = 3 * 60 * 60 * 1000;
function agora() { return new Date(); }
// Data e hora atuais de Belém no formato do banco (AAAA-MM-DD HH:MM:SS)
function agoraTexto() { return new Date(Date.now() - FUSO_MS).toISOString().slice(0, 19).replace('T', ' '); }
// Datas "de calendário" são guardadas como Date em UTC à meia-noite
function isoDate(d) { return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; }
function hoje() { return isoDate(new Date(Date.now() - FUSO_MS)); }
function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); }
function addDays(s, n) { const d = parseDate(s); d.setUTCDate(d.getUTCDate() + n); return isoDate(d); }
// Instante real (UTC) de uma data/hora no relógio de Belém
function instanteBelem(data, h = 0, m = 0, seg = 0) {
  const [y, mo, d] = data.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d, h, m, seg) + FUSO_MS);
}

function fmtData(s) { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; }
function fmtHora(h) { if (!h) return ''; const [hh, mm] = h.split(':'); return mm === '00' ? `${Number(hh)}h` : `${Number(hh)}h${mm}`; }
function fmtMoeda(v) { return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
function diaSemana(s) { return DIAS[parseDate(s).getUTCDay()]; }

function minutos(h) { const [hh, mm] = h.split(':').map(Number); return hh * 60 + mm; }
function chMinutos(inicio, fim) { return Math.max(0, minutos(fim) - minutos(inicio)); }
function fmtCH(min) {
  const h = Math.floor(min / 60), m = min % 60;
  if (h && m) return `${h}h${pad(m)}`;
  if (h) return `${h}h`;
  return `${m}min`;
}
function valorPorCH(valorHora, min) { return Math.round(valorHora * (min / 60) * 100) / 100; }

// Semana (segunda a domingo) que contém a data
function semanaDe(s) {
  const d = parseDate(s);
  const dow = (d.getUTCDay() + 6) % 7; // 0 = segunda
  const ini = addDays(s, -dow);
  return { inicio: ini, fim: addDays(ini, 6) };
}
function mesDe(s) {
  const d = parseDate(s);
  const ini = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  const fim = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  return { inicio: isoDate(ini), fim: isoDate(fim) };
}

/**
 * Regra de cancelamento pelo responsável:
 *  - aula à tarde (início a partir de 12h): pode cancelar até 12h (meio-dia) do dia da aula;
 *  - aula de manhã (início antes de 12h): pode cancelar até o fim do dia anterior (23h59).
 * Retorna { pode, prazo (Date), periodo }.
 */
function prazoCancelamento(data, horaInicio) {
  const manha = minutos(horaInicio) < 12 * 60;
  const prazo = manha ? instanteBelem(addDays(data, -1), 23, 59, 59) : instanteBelem(data, 12, 0, 0);
  return { periodo: manha ? 'manhã' : 'tarde', prazo };
}
function podeCancelar(aula, ref = agora()) {
  if (!['nao_confirmada', 'confirmada'].includes(aula.status)) return false;
  return ref <= prazoCancelamento(aula.data, aula.hora_inicio).prazo;
}
// O professor só pode escrever o relatório depois que a aula terminou (horário de Belém)
function aulaTerminou(data, horaFim, ref = agora()) {
  if (!data || !horaFim) return false;
  const [h, m] = horaFim.split(':').map(Number);
  return ref >= instanteBelem(data, h, m, 0);
}
function textoPrazo(aula) {
  const { periodo, prazo } = prazoCancelamento(aula.data, aula.hora_inicio);
  return periodo === 'manhã'
    ? `até ${fmtData(addDays(aula.data, -1))} (dia anterior)`
    : `até 12h de ${fmtData(aula.data)}`;
}

// Depois do prazo, o responsável ainda pode cancelar até o início da aula,
// mas a aula é cobrada, a não ser que apresente atestado médico.
function podeCancelarForaDoPrazo(aula, ref = agora()) {
  if (!['nao_confirmada', 'confirmada'].includes(aula.status)) return false;
  const [h, m] = aula.hora_inicio.split(':').map(Number);
  return ref > prazoCancelamento(aula.data, aula.hora_inicio).prazo && ref < instanteBelem(aula.data, h, m, 0);
}

// Prazo semanal de entrega dos relatórios: sábado da semana da aula, às 14h
// (ou às 21h, se o professor tem aula no sábado). Aula de domingo vai para o sábado seguinte.
function sabadoDaSemana(data) { const dow = parseDate(data).getUTCDay(); return addDays(data, (6 - dow + 7) % 7); }
// Relatório em atraso: liberado automaticamente na segunda-feira seguinte ao prazo, às 10h
function liberacaoAtraso(data) { return instanteBelem(addDays(sabadoDaSemana(data), 2), 10, 0, 0); }
// Valor retido de relatório atrasado: liberado no dia 10 do mês seguinte ao da aula
function dataLiberacaoRetido(data) { return somarMes(data.slice(0, 7), 1) + '-10'; }
// Contracheque do mês: o professor vê a partir do último dia do mês às 20h
function contrachequeLiberadoEm(mes) { const ult = addDays(somarMes(mes, 1) + '-01', -1); return instanteBelem(ult, 20, 0, 0); }
// Texto de remarcação gravado na aula pela coordenação (vai sozinho para o relatório)
function textoRemarcacao(a) {
  if (!a || !a.orig_data) return null;
  if (a.orig_data === a.data && a.orig_ini === a.hora_inicio && a.orig_fim === a.hora_fim) return null;
  return `Aula remarcada de ${diaSemana(a.orig_data).toLowerCase()} ${fmtData(a.orig_data)} (${fmtHora(a.orig_ini)} às ${fmtHora(a.orig_fim)}) para ${diaSemana(a.data).toLowerCase()} ${fmtData(a.data)} (${fmtHora(a.hora_inicio)} às ${fmtHora(a.hora_fim)}).`;
}
function prazoRelatorio(data, temAulaNoSabado) { return instanteBelem(sabadoDaSemana(data), temAulaNoSabado ? 21 : 14, 0, 0); }
function fmtInstante(d) { const b = new Date(d.getTime() - FUSO_MS); return `${pad(b.getUTCDate())}/${pad(b.getUTCMonth() + 1)}/${b.getUTCFullYear()} às ${b.getUTCHours()}h${b.getUTCMinutes() ? pad(b.getUTCMinutes()) : ''}`; }

// Tira de um intervalo [ini, fim] os horários ocupados. Ex.: 09:00–19:00 menos 16:00–17:00
// = 09:00–16:00 e 17:00–19:00. Horários no formato HH:MM.
function subtrairHorarios(ini, fim, ocupados) {
  let livres = [[ini, fim]];
  for (const [a, b] of ocupados) {
    const prox = [];
    for (const [x, y] of livres) {
      if (b <= x || a >= y) { prox.push([x, y]); continue; }
      if (a > x) prox.push([x, a]);
      if (b < y) prox.push([b, y]);
    }
    livres = prox;
  }
  return livres.filter(([x, y]) => minutos(y) - minutos(x) >= 15);
}

// Calendário (.ics) para Google Agenda / celular
function icsData(data, hora) { const [h, m] = hora.split(':').map(Number); return instanteBelem(data, h, m, 0).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
function icsTexto(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
function linkGoogleAgenda(a) {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `Aula: ${a.aluno_nome} (${a.disciplina})`, dates: `${icsData(a.data, a.hora_inicio)}/${icsData(a.data, a.hora_fim)}`, details: 'Lispector Belém – aula particular' });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function mesValido(s) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(s || '') ? s : hoje().slice(0, 7); }
function somarMes(mes, n) { const [y, m] = mes.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; }
function fmtMes(mes) { const [y, m] = mes.split('-').map(Number); return `${MESES[m - 1]} de ${y}`; }
function fmtMesCurto(mes) { const [y, m] = mes.split('-').map(Number); return `${MESES[m - 1].slice(0, 3)}/${String(y).slice(2)}`; }

// Formas de pagamento dos responsáveis
const FORMAS = { pix: 'PIX', cartao: 'Cartão (link de crédito)', boleto: 'Boleto', outro: 'Outro' };

// Situação de cada aula para o responsável (extrato)
function situacaoAula(a) {
  if (a.status === 'cancelada') {
    if (!a.fora_prazo) return { texto: 'Cancelada no prazo – não cobrada', cobrada: false };
    if (a.cobranca === 'cobrada') return { texto: 'Cancelada fora do prazo, sem atestado – cobrada como aula dada', cobrada: true };
    if (a.cobranca === 'abonada') return { texto: 'Cancelada com atestado – não cobrada, será remarcada', cobrada: false };
    return { texto: 'Cancelada fora do prazo – aguardando atestado ou análise da coordenação', cobrada: false };
  }
  if (a.relatorio_id && a.relatorio_situacao === 'enviado') return { texto: 'Aula dada', cobrada: true };
  if (aulaTerminou(a.data, a.hora_fim)) return { texto: 'Aula dada – aguardando relatório do professor', cobrada: false };
  return { texto: a.status === 'confirmada' ? 'Agendada (confirmada)' : 'Agendada', cobrada: false };
}

// Lista das aulas de um relatório semanal: [{ data, ini, fim }] -> ["Quarta 03/12, 14h às 15h (1h)", ...]
function textoItens(itens) { return (itens || []).map(x => `${diaSemana(x.data)} ${fmtData(x.data).slice(0, 5)}, ${fmtHora(x.ini)} às ${fmtHora(x.fim)} (${fmtCH(chMinutos(x.ini, x.fim))})`); }

const STATUS = {
  nao_confirmada: 'Não confirmada',
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
  realizada: 'Realizada',
};

module.exports = {
  instanteBelem, DIAS, STATUS, pad, agora, agoraTexto, hoje, isoDate, parseDate, addDays, fmtData, fmtHora, fmtMoeda, diaSemana,
  minutos, chMinutos, fmtCH, valorPorCH, semanaDe, mesDe, prazoCancelamento, podeCancelar, textoPrazo, aulaTerminou,
  podeCancelarForaDoPrazo, subtrairHorarios, icsData, icsTexto, linkGoogleAgenda, sabadoDaSemana, prazoRelatorio, fmtInstante, mesValido, somarMes, fmtMes, fmtMesCurto, FORMAS, situacaoAula, textoItens, liberacaoAtraso, dataLiberacaoRetido, contrachequeLiberadoEm, textoRemarcacao,
};
