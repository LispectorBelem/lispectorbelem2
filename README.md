# Lispector Belém – site

Site da Lispector Belém (aulas particulares e reforço escolar), com quatro áreas separadas por login e senha:

| Perfil | O que pode fazer |
|---|---|
| **Administração (adm)** | Tudo: cadastra e exclui professores, responsáveis e alunos; vincula professor ao aluno e define os valores (quanto o responsável paga por hora e quanto o professor recebe por hora); agenda, confirma, remarca e cancela aulas; vê e edita relatórios; marca pagamentos e repasses; vê disponibilidades e atestados; configura o WhatsApp. |
| **Professor** | Agendamentos confirmados e não confirmados da semana ou do mês; relatório de aula (nome do professor fixo, demais campos editáveis); disponibilidade; saldo (aluno, CH, valor da aula e total); meus alunos (dados e horários, com "Disponível"/"Indisponível" sem mostrar outros professores); perfil (disciplinas, aniversário, foto); atestados. |
| **Responsável** | Cadastro do aluno (dados do aluno); relatórios (visualizar e baixar em PDF); pagamentos (aulas que ocorreram e quanto deve); agenda (com cancelamento dentro do prazo); solicitações (botão do WhatsApp da coordenação); atestados. |
| **Aluno** | Seus dados e seus horários de aula da semana. |

Cada pessoa só vê o que é dela: o responsável do aluno X não vê o aluno Y, o professor X não vê o professor Y, e ninguém além do adm entra na área do adm. Só o adm exclui.

## Regras implementadas

- **Relatório de aula**: segue o layout do modelo da Lispector (papel timbrado, "Aulas do mês", "Prof:", "Data:", aluno, horário, CH, "Relatório de aula – disciplina", assunto, desenvolvimento, desempenho). O PDF é gerado no próprio papel timbrado, no navegador de quem baixa. O nome do professor vem do cadastro e não pode ser alterado pelo professor.
- **Relatório só depois da aula**: o professor escolhe a aula da agenda (cada aula tem um único relatório) e só consegue escrever depois que ela termina. Ele revisa e confirma o envio à coordenação; depois de enviado, não altera mais. O professor nunca informa valores.
- **Prazo semanal**: os relatórios da semana fecham no sábado às 14h (às 21h para quem tem aula no sábado; aula de domingo vai para o sábado seguinte). Depois disso, o professor pede liberação com o motivo; a coordenação libera ou não, e o atraso fica registrado e contado no painel do professor e do adm (Atrasos).
- **Correção pelo adm**: se o adm muda o horário/CH de um relatório enviado, escreve o que estava errado e o professor recebe um aviso em todas as páginas até clicar em "Ciente".
- **Valores**: a cada relatório enviado, o sistema calcula `valor por hora × CH` para o responsável (débito) e para o professor (repasse), conforme os valores que o adm definiu no vínculo professor–aluno.
- **Cancelamento pelo responsável**: sem custo até 12h do dia da aula (aulas à tarde) ou até o dia anterior (aulas de manhã). Depois disso e até o início da aula, ainda pode cancelar, mas a aula fica pendente: sem atestado médico, o adm cobra como aula dada (o professor também recebe); com atestado, o adm não cobra e remarca (página Cancelamentos).
- **Extrato do mês** para os pais (aulas, cancelamentos e valores) e **contracheque** do professor, prontos para imprimir ou salvar em PDF.
- **Pagamentos**: PIX pela chave CNPJ (editável em Configurações), aviso para enviar o comprovante pelo WhatsApp, e botões para pedir boleto ou link de cartão. O adm dá baixa escolhendo a forma (PIX, cartão, boleto ou outro).
- **Financeiro**: entradas e saídas do mês por forma de pagamento, outras despesas/receitas, gráfico e tabela dos últimos 12 meses com crescimento.
- **Segurança**: login bloqueado por 15 min após 5 senhas erradas (guardado no banco), senha nova com 8+ caracteres, trocar a senha encerra as sessões nos outros aparelhos, proteção contra formulários falsos (CSRF) e cabeçalhos de segurança (CSP, HSTS, sem abrir dentro de outro site).
- **Atestados**: responsáveis e professores enviam PDF ou foto (até 4 MB); só quem enviou e o adm conseguem abrir.
- Fuso horário: Belém (UTC−3).

## Onde roda

Tudo na Cloudflare, no plano gratuito:

| Parte | Serviço | Na configuração (`wrangler.jsonc`) |
|---|---|---|
| Site | Cloudflare Workers (Express com `nodejs_compat`) | `main: src/worker.js` |
| Banco de dados | Cloudflare D1 | binding `DB` |
| Fotos e atestados | Cloudflare R2 (privado) | binding `ARQUIVOS` |
| CSS, imagens, gerador de PDF | Workers Static Assets | pasta `public/` |

Passo a passo para publicar: `DEPLOY.md`.

Cuidados por causa do limite de processamento do plano gratuito (10 ms por acesso):
- as telas EJS são pré-compiladas (`npm run build` gera `src/views.generated.js`), porque a Cloudflare não permite gerar código em tempo de execução;
- o PDF do relatório é montado no navegador (`client/relatorio-pdf.js`, empacotado em `public/js/relatorio-pdf.js`);
- senhas usam PBKDF2 pela Web Crypto (`src/senha.js`).

Medido aqui: as páginas gastam de 1 a 3 ms de processamento e o login cerca de 5 ms.

## Como rodar no computador

Precisa do Node.js 22.

```bash
npm install
npm start                 # http://localhost:3000, com banco SQLite em ./data
npm run dev:cloudflare    # simulador da Cloudflare (D1 e R2 locais), http://localhost:8787
```

Para o simulador, crie um arquivo `.dev.vars` com `NODE_ENV=development`.

No primeiro acesso é criado o usuário **admin** com senha **lispector123** (ou o que estiver em `ADMIN_USER` / `ADMIN_PASSWORD`). Todo usuário criado pelo adm precisa trocar a senha no primeiro acesso.

Para ver o site com dados de exemplo no computador: `npm run demo` (logins `admin`, `adriano`, `carla`, `mae.miguel`, `pai.julia`, `miguel`, todos com senha `lispector123`).

Testes: `npm test` (isolamento entre usuários, nome fixo do professor, valores e regra de cancelamento) e `npm run test:d1` (os mesmos testes passando pelo código do Cloudflare D1).

Variáveis: `SESSION_SECRET` (texto longo e aleatório; na Cloudflare, como Secret), `ADMIN_USER` / `ADMIN_PASSWORD` (primeiro administrador), `PORT` (só no computador).

## Estrutura

```
src/worker.js         entrada na Cloudflare (liga D1 e R2 ao Express)
src/server.js         login, arquivos protegidos, relatórios
src/routes/admin.js   área do adm
src/routes/professor.js
src/routes/responsavel.js
src/routes/aluno.js
src/db.js             banco (Cloudflare D1 ou SQLite local) e tabelas
src/storage.js        arquivos (Cloudflare R2 ou pasta local)
src/senha.js          senhas
src/util.js           regras (cancelamento, CH, valores, datas no horário de Belém)
src/views.js          desenha as telas pré-compiladas
views/                telas (EJS)
client/               gerador de PDF que roda no navegador
public/               estilos, imagens, papel timbrado
scripts/              build das telas e do PDF, dados de demonstração
```

Para o futuro aplicativo, as mesmas regras podem ser expostas como API.
