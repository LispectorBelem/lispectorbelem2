// Funções auxiliares e regras de negócio

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function pad(n) { return String(n).padStart(2, '0'); }

// Horário de Belém: UTC-3 o ano todo (sem horário de verão).
// As contas são feitas em UTC com esse deslocamento fixo, para dar o mesmo
// resultado no computador e na Cloudflare (que sempre roda em UTC).
const FUSO_MS = 3 * 60 * 60 * 1000;
function agora() { return new Date(); }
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
function textoPrazo(aula) {
  const { periodo, prazo } = prazoCancelamento(aula.data, aula.hora_inicio);
  return periodo === 'manhã'
    ? `até ${fmtData(addDays(aula.data, -1))} (dia anterior)`
    : `até 12h de ${fmtData(aula.data)}`;
}

const STATUS = {
  nao_confirmada: 'Não confirmada',
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
  realizada: 'Realizada',
};

module.exports = {
  instanteBelem, DIAS, STATUS, pad, agora, hoje, isoDate, parseDate, addDays, fmtData, fmtHora, fmtMoeda, diaSemana,
  minutos, chMinutos, fmtCH, valorPorCH, semanaDe, mesDe, prazoCancelamento, podeCancelar, textoPrazo,
};
