// Cria dados de demonstração (professores, responsáveis, alunos, aulas e um relatório).
// Uso: npm run demo   (todas as senhas de demonstração: lispector123)
process.env.TZ = process.env.TZ || 'America/Belem';
const { gerarHash, conferir } = require('../src/senha');
const { db, pronto } = require('../src/db');
const U = require('../src/util');
const S = require('../src/services');

async function criarDemo() {
  await pronto();
  const senha = await gerarHash('lispector123');
  async function usuario(username, role, nome) {
    const u = (await db.get('SELECT id FROM users WHERE username = ?', username));
    if (u) return u.id;
    return (await db.run('INSERT INTO users (username, password_hash, role, nome, trocar_senha) VALUES (?, ?, ?, ?, 0)', username, senha, role, nome)).lastInsertRowid;
  }
  (await db.run("UPDATE users SET trocar_senha = 0 WHERE username = 'admin'"));

  const prof1 = await usuario('adriano', 'professor', 'Adriano de Souza');
  const prof2 = await usuario('carla', 'professor', 'Carla Mendes Lima');
  (await db.run('INSERT OR IGNORE INTO professores (user_id, nome_completo, disciplinas, aniversario) VALUES (?, ?, ?, ?)', prof1, 'Adriano de Souza', 'Matemática, Física', '1990-05-12'));
  (await db.run('INSERT OR IGNORE INTO professores (user_id, nome_completo, disciplinas, aniversario) VALUES (?, ?, ?, ?)', prof2, 'Carla Mendes Lima', 'Português, Redação', '1988-09-03'));

  const resp1 = await usuario('mae.miguel', 'responsavel', 'Ana Muniz Moreira');
  const resp2 = await usuario('pai.julia', 'responsavel', 'Roberto Alves');
  async function aluno(resp, dados) {
    const a = (await db.get('SELECT id FROM alunos WHERE nome = ?', dados.nome));
    if (a) return a.id;
    return (await db.run(`INSERT INTO alunos (responsavel_id, nome_responsavel, nome, escola, ano_serie, endereco, disciplinas, neurodivergente)
      VALUES (@resp, @nome_responsavel, @nome, @escola, @ano_serie, @endereco, @disciplinas, @neurodivergente)`, { resp, ...dados })).lastInsertRowid;
  }
  const miguel = await aluno(resp1, { nome_responsavel: 'Ana Muniz Moreira', nome: 'Miguel Muniz Moreira', escola: 'Colégio Exemplo', ano_serie: '9º ano', endereco: 'Tv. Exemplo, 100 – Belém/PA', disciplinas: 'Matemática, Português', neurodivergente: 0 });
  const julia = await aluno(resp2, { nome_responsavel: 'Roberto Alves', nome: 'Júlia Alves', escola: 'Escola Modelo', ano_serie: '6º ano', endereco: 'Av. Exemplo, 200 – Belém/PA', disciplinas: 'Matemática', neurodivergente: 1 });
  const loginMiguel = await usuario('miguel', 'aluno', 'Miguel Muniz Moreira');
  (await db.run('UPDATE alunos SET user_id = ? WHERE id = ?', loginMiguel, miguel));

  async function vinculo(p, a, disc, vr, vp) {
    (await db.run('INSERT OR IGNORE INTO vinculos (professor_id, aluno_id, disciplina, valor_hora_responsavel, valor_hora_professor) VALUES (?, ?, ?, ?, ?)', p, a, disc, vr, vp));
    return (await db.get('SELECT * FROM vinculos WHERE professor_id = ? AND aluno_id = ? AND disciplina = ?', p, a, disc));
  }
  const v1 = await vinculo(prof1, miguel, 'Matemática', 60, 40);
  const v2 = await vinculo(prof2, miguel, 'Português', 55, 35);
  const v3 = await vinculo(prof1, julia, 'Matemática', 60, 40);

  const temAulas = (await db.get('SELECT COUNT(*) n FROM aulas')).n;
  if (!temAulas) {
    const seg = U.semanaDe(U.hoje()).inicio;
    const AULA = 'INSERT INTO aulas (vinculo_id, data, hora_inicio, hora_fim, status) VALUES (?, ?, ?, ?, ?)';
    const DISP = 'INSERT INTO disponibilidades (professor_id, dia_semana, hora_inicio, hora_fim) VALUES (?, ?, ?, ?)';
    const itens = [];
    for (let w = -1; w < 4; w++) {
      itens.push([AULA, v1.id, U.addDays(seg, 7 * w + 0), '15:00', '16:00', w < 1 ? 'confirmada' : 'nao_confirmada']);
      itens.push([AULA, v2.id, U.addDays(seg, 7 * w + 2), '09:00', '10:00', 'confirmada']);
      itens.push([AULA, v3.id, U.addDays(seg, 7 * w + 3), '16:00', '17:30', w < 1 ? 'confirmada' : 'nao_confirmada']);
    }
    [1, 3, 5].forEach(d => itens.push([DISP, prof1, d, '14:00', '18:00']));
    [2, 4].forEach(d => itens.push([DISP, prof2, d, '08:00', '12:00']));
    await db.batch(itens);

    const aula = (await db.get("SELECT * FROM aulas WHERE vinculo_id = ? ORDER BY data LIMIT 1", v1.id));
    await S.salvarRelatorio({
      vinculo: v1, professorNome: 'Adriano de Souza',
      dados: {
        aula_id: aula.id, data: aula.data, hora_inicio: '15:00', hora_fim: '16:00', disciplina: 'Matemática', aulas_label: 'Aulas 01 e 02 do mês ' + aula.data.slice(5, 7),
        assunto: 'juros simples',
        desenvolvimento: 'Iniciamos a revisão para a prova P2 com 50% do cronograma de prova, dando total ênfase ao estudo de juros simples. Fizemos um breve momento teórico e realizamos mais de 15 exercícios através de uma lista avulsa visualizada pelo notebook.',
        desempenho: 'Nas três primeiras questões, o aluno não demonstrou qualquer dificuldade para interpretar e solucionar problemas em que, na aplicação da fórmula dos juros simples, o objetivo era determinar exatamente o valor do juros. A partir da quarta questão, surgiram pequenas dificuldades em função da aplicação da fórmula de juros simples, agora para determinar o valor do capital, a taxa ou o tempo. O aluno também apresentou pequenas dificuldades para diferenciar, no texto, o que é o valor do juros, o capital ou o valor do montante. Por fim, outra dificuldade trabalhada novamente foi o vício algébrico do aluno em realizar substituições de valores aleatoriamente na fórmula, sem identificar a posição real dos dados da questão. Todas essas correções foram feitas dentro de sete situações-problema e obtivemos êxito nessas correções, a julgar pela resolução das duas últimas questões, onde o aluno demonstrou parcial melhora na interpretação textual e evolução total na aplicação dos diferentes cálculos.',
      },
    });
  }
  console.log('Dados de demonstração prontos. Logins: admin, adriano, carla, mae.miguel, pai.julia, miguel (senha: lispector123)');
}

module.exports = criarDemo;
if (require.main === module) criarDemo().catch(e => { console.error(e); process.exit(1); });
