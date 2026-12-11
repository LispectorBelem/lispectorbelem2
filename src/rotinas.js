// Rotinas automáticas (a Cloudflare chama a cada minuto, de graça).
// Cada rotina roda uma vez só no dia marcado; a marca fica na tabela config.
// Horários de Belém.
const { db } = require('./db');
const U = require('./util');
const S = require('./services');
const { avisarVarios, avisarAdmins, processarFila } = require('./avisar');

const nomes = lista => [...new Set(lista)].join(', ');
const mesSeguinte = data => U.fmtMes(U.somarMes(data.slice(0, 7), 1)).split(' de ')[0];

// Relatórios da semana ainda não entregues por professor (para o lembrete de sábado)
async function pendentesDaSemana(sabado, comSabado) {
  const ini = U.addDays(sabado, -5);
  const aulas = await db.all(`SELECT DISTINCT v.professor_id FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id
    WHERE a.data BETWEEN ? AND ? AND a.status <> 'cancelada'
    AND NOT EXISTS (SELECT 1 FROM relatorios r WHERE (r.id = a.rel_semanal_id OR r.aula_id = a.id) AND r.situacao <> 'rascunho')
    AND ${comSabado ? '' : 'NOT '}EXISTS (SELECT 1 FROM aulas b JOIN vinculos w ON w.id = b.vinculo_id WHERE w.professor_id = v.professor_id AND b.data = ? AND b.status <> 'cancelada')`,
  ini, sabado, sabado);
  return aulas.map(x => x.professor_id);
}

const ROTINAS = [
  // Segunda às 8h: lembrar de revisar a disponibilidade
  { nome: 'disponibilidade', dia: 1, hora: 8, async rodar() {
    const profs = (await db.all("SELECT id FROM users WHERE role = 'professor'")).map(x => x.id);
    await avisarVarios(profs, 'Revise sua disponibilidade da semana',
      'Bom dia! Confira seus horários disponíveis e indisponíveis desta semana em "Disponibilidade". Sem disponibilidade, não é possível agendar aulas para você.', '/professor/disponibilidade');
  } },
  // Sábado 13h (prazo 14h) e 20h (prazo 21h, quem tem aula no sábado): lembrete de 1 hora antes
  ...[[13, false, 14], [20, true, 21]].map(([hora, comSabado, prazo]) => ({ nome: 'lembrete' + prazo, dia: 6, hora, async rodar(hoje, agora) {
    const profs = await pendentesDaSemana(hoje, comSabado);
    await avisarVarios(profs, `Relatórios: o prazo termina hoje às ${prazo}h`,
      `Falta 1 hora para o prazo. Os relatórios não entregues serão pagos apenas no mês de ${mesSeguinte(hoje)}.`, '/professor/relatorios');
  } })),
  // Depois do prazo: a coordenação recebe a lista de quem não entregou
  ...[[14, false], [21, true]].map(([hora, comSabado]) => ({ nome: 'naoEntregues' + hora, dia: 6, hora, async rodar(hoje, agora) {
    const atrasadas = (await S.aulasAtrasadas(agora, U.semanaDe(hoje).inicio))
      .filter(a => U.prazoRelatorio(a.data, comSabado).getTime() === a.prazo.getTime());
    if (!atrasadas.length) return;
    const porProf = new Map();
    for (const a of atrasadas) porProf.set(a.professor_nome, (porProf.get(a.professor_nome) || []).concat(a.aluno_nome));
    const texto = [...porProf].map(([p, al]) => `${p}: ${nomes(al)}`).join('\n');
    await avisarAdmins(`Relatórios não entregues (prazo ${hora}h)`, texto + '\nVeja em "Atrasos" para marcar as aulas como realizadas.', null, false, '/adm/atrasos');
  } })),
  // Segunda às 10h: relatórios atrasados da semana passada ficam liberados
  { nome: 'liberados', dia: 1, hora: 10, async rodar(hoje, agora) {
    const atrasadas = await S.aulasAtrasadas(agora, U.addDays(hoje, -7));
    const profs = [...new Set(atrasadas.map(a => a.professor_id))];
    await avisarVarios(profs, 'RELATÓRIO EM ATRASO LIBERADO', id => {
      const data = atrasadas.find(a => a.professor_id === id).data;
      return `Você já pode entregar o relatório em atraso. O valor fica retido e entra no seu saldo no dia 10 de ${mesSeguinte(data)}.`;
    }, '/professor/relatorios');
  } },
];

async function rodarRotinas(agora = U.agora()) {
  const b = new Date(agora.getTime() - 3 * 3600 * 1000); // relógio de Belém
  const hoje = b.toISOString().slice(0, 10), dia = b.getUTCDay(), hora = b.getUTCHours();
  const devidas = ROTINAS.filter(r => r.dia === dia && hora >= r.hora);
  if (devidas.length) {
    const marcas = Object.fromEntries((await db.all("SELECT chave, valor FROM config WHERE chave LIKE 'rotina_%'")).map(x => [x.chave, x.valor]));
    for (const r of devidas) {
      if (marcas['rotina_' + r.nome] === hoje) continue;
      await db.run('INSERT INTO config (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor', 'rotina_' + r.nome, hoje);
      try { await r.rodar(hoje, agora); } catch (e) { console.error('[rotina]', r.nome, e); }
      return; // uma rotina por minuto, para não passar do limite gratuito
    }
  }
  await processarFila(4);
}

module.exports = { rodarRotinas, ROTINAS };
