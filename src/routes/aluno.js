// Portal do aluno: os próprios dados e os horários de aula
const express = require('express');
const { db } = require('../db');
const U = require('../util');
const S = require('../services');
const { exigirLogin, exigirPerfil } = require('../auth');

const r = express.Router();
r.use(exigirLogin, exigirPerfil('aluno'));

r.get('/', async (req, res) => {
  const a = (await db.get('SELECT * FROM alunos WHERE user_id = ?', req.user.id));
  if (!a) return res.render('erro', { titulo: 'Cadastro não encontrado', mensagem: 'Peça à coordenação para vincular seu login ao seu cadastro.' });
  const per = S.periodo({ ...req.query, modo: req.query.modo === 'mes' ? 'mes' : 'semana' });
  const aulas = await S.listarAulas({ alunoId: a.id, inicio: per.inicio, fim: per.fim });
  // Horários fixos: dia da semana + horário que se repetem nas próximas semanas
  const fixos = (await db.all(`SELECT DISTINCT strftime('%w', a.data) AS dow, a.hora_inicio, a.hora_fim, v.disciplina, p.nome_completo AS professor_nome
    FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id JOIN professores p ON p.user_id = v.professor_id
    WHERE v.aluno_id = ? AND a.status <> 'cancelada' AND a.data >= ? ORDER BY dow, a.hora_inicio`, a.id, U.hoje()));
  res.render('aluno/inicio', { a, per, aulas, fixos });
});

module.exports = r;
