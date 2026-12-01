# Colocar o site no ar na Cloudflare (plano gratuito)

Tudo fica na Cloudflare, no plano gratuito:

- **Cloudflare Workers** roda o site (páginas e login).
- **Cloudflare D1** guarda o banco de dados (usuários, alunos, aulas, relatórios e pagamentos).
- **Cloudflare R2** guarda os arquivos enviados (fotos dos professores e atestados), de forma privada.

O PDF do relatório é montado no navegador de quem clica em "Baixar", então o servidor quase não trabalha. Com 25 professores e 80 alunos, o uso fica muito abaixo dos limites gratuitos (100 mil acessos por dia no Workers, 5 GB no D1 e 10 GB no R2).

Tempo estimado: 20 a 30 minutos.

## Antes de começar

O código precisa estar no GitHub, no repositório `LispectorBelem/lispectorbelem2`.

Você vai anotar só 3 coisas:

| O quê | De onde vem |
|---|---|
| Database ID | Passo 2 |
| Segredo de sessão | Passo 5 (você inventa) |
| Senha inicial do adm | Passo 5 (você inventa) |

## Passo 1. Criar a conta na Cloudflare

1. Acesse **dash.cloudflare.com** e crie uma conta gratuita (ou entre).
2. Confirme o e-mail.

## Passo 2. Criar o banco de dados D1

1. No menu da esquerda: **Storage & Databases → D1 SQL Database**.
2. Clique em **Create Database** (ou **Create**).
3. Nome: `lispector` (exatamente assim, em minúsculas).
4. Em **Location**, deixe automático ou escolha **Eastern North America**.
5. Clique em **Create**.
6. Na página do banco, copie o **Database ID** (um código longo com letras, números e traços).

Esse código precisa ir para o arquivo `wrangler.jsonc` do repositório, no lugar de `COLE-AQUI-O-DATABASE-ID`. Você pode me mandar o código, que eu coloco, ou fazer pelo GitHub: abra o arquivo `wrangler.jsonc`, clique no lápis (Edit), troque o texto e clique em **Commit changes**.

O Database ID não é uma senha; pode ficar no repositório. Não precisa criar tabelas: o site cria tudo sozinho.

## Passo 3. Ativar o armazenamento de arquivos R2

1. No menu da esquerda: **Storage & Databases → R2 Object Storage**.
2. Na primeira vez, a Cloudflare pede para ativar o R2 e cadastrar um cartão. Não há cobrança até 10 GB por mês, o que é muito para fotos e atestados.
3. Clique em **Create bucket**.
4. Nome: `lispector-arquivos` (exatamente assim). Localização: **Automatic**.
5. Deixe o acesso **privado** (não ative "Public access") e clique em **Create bucket**.

## Passo 4. Publicar o site a partir do GitHub

1. No menu da esquerda: **Compute (Workers) → Workers & Pages**.
2. Clique em **Create** (Criar) → **Import a repository** (Importar um repositório).
3. Conecte sua conta do GitHub e escolha `LispectorBelem/lispectorbelem2`.
4. Nas configurações que aparecem:
   - **Project name**: `lispector-belem`
   - **Build command**: deixe em branco
   - **Deploy command**: `npx wrangler deploy` (é o padrão)
5. Clique em **Deploy** e espere 2 a 3 minutos.

Se der erro, quase sempre é o Database ID do passo 2 que ficou faltando no `wrangler.jsonc`.

## Passo 5. Senhas do site (Secrets)

1. Abra o worker **lispector-belem** → **Settings** → **Variables and Secrets** → **Add**.
2. Adicione, escolhendo o tipo **Secret**:

| Nome | Valor |
|---|---|
| `SESSION_SECRET` | uma senha longa e aleatória, com pelo menos 40 letras e números (protege o login de todos) |
| `ADMIN_PASSWORD` | a senha inicial do administrador |

3. Opcional: `ADMIN_USER` com o login do adm (se não colocar, fica `admin`).
4. Clique em **Deploy** (ou **Save and deploy**).

Faça o passo 5 antes do primeiro acesso ao site, porque o usuário adm é criado na primeira visita.

## Passo 6. Primeiro acesso

1. Na página do worker aparece o endereço, algo como `lispector-belem.SEU-NOME.workers.dev`. Clique nele.
2. Entre com `admin` (ou o `ADMIN_USER`) e a `ADMIN_PASSWORD`. O site vai pedir para criar uma senha nova.
3. Em **Configurações**, confira o WhatsApp (já vem com 91 98285-5057).
4. Cadastre os professores e os responsáveis e passe para cada um o login e a senha inicial.

## Passo 7 (opcional). Domínio próprio

Se você tiver um domínio (por exemplo `lispectorbelem.com.br`) na Cloudflare: abra o worker → **Settings → Domains & Routes → Add → Custom domain**.

## Depois de publicado

- **Atualizações**: cada mudança enviada ao GitHub (branch `main`) é publicada sozinha.
- **Ver os dados**: em **D1 → lispector → Console** dá para consultar as tabelas.
- **Backup**: o D1 tem **Time Travel**, que volta o banco a qualquer momento dos últimos 7 dias no plano gratuito.
- **Arquivos enviados**: até 4 MB por arquivo. Fotos de celular normalmente cabem; se não couber, envie em PDF.

## Problemas comuns

| O que aparece | O que fazer |
|---|---|
| Erro no deploy falando de `database_id` | Falta colar o Database ID no `wrangler.jsonc` (passo 2). |
| Erro no deploy falando de bucket R2 | Confira se o bucket se chama exatamente `lispector-arquivos` (passo 3). |
| "Algo deu errado" no site | Abra o worker → **Logs** (ou **Observability**) para ver o erro, e me mande o texto. |
| Todo mundo é deslogado sozinho | Confira se o `SESSION_SECRET` está preenchido (passo 5). |
| Esqueci a senha do adm | Em **D1 → lispector → Console**, rode `DELETE FROM users WHERE username = 'admin';`. Na próxima visita, o site recria o adm com a `ADMIN_PASSWORD` (só faça isso se não houver outro adm). |
