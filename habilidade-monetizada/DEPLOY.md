# Como colocar no ar — Hostinger Cloud Professional

São 5 etapas. Nenhuma exige linha de comando.

Se travar em alguma, me diga em qual e o que apareceu na tela.

---

## Antes de começar, separe

- acesso ao **hPanel** da Hostinger
- o arquivo **`banco_completo.sql`** (está em `prisma/sql/`)
- este projeto em **ZIP**

---

## 1. Criar o banco de dados

**hPanel → Bancos de Dados → MySQL**

Crie um banco novo. A Hostinger vai gerar nomes com prefixo, algo assim:

| Campo | Exemplo |
|---|---|
| Nome do banco | `u123456789_habilidade` |
| Usuário | `u123456789_hm` |
| Senha | a que você escolher |
| Servidor | `localhost` |

**Anote os quatro.** Você vai usar na etapa 3.

> Guarde a senha num lugar seguro. A Hostinger não mostra de novo.

---

## 2. Carregar as tabelas e o conteúdo

**hPanel → phpMyAdmin** → clique no banco que você criou (lista da esquerda)
→ aba **Importar** → escolher o arquivo `banco_completo.sql` → **Executar**

Isso cria as 17 tabelas e carrega os 642 registros de uma vez.

**Como conferir se deu certo:** na lista da esquerda devem aparecer 17 tabelas.
Clique em `profiles` — deve ter 7 linhas. Clique em `quiz_options` — 84 linhas.

As tabelas `quiz_sessions`, `quiz_answers`, `quiz_results` e `leads` ficam
vazias. É o esperado: elas só se preenchem quando alguém fizer o quiz.

---

## 3. Preparar o arquivo de configuração

Na pasta do projeto, copie `.env.example` e renomeie a cópia para `.env`.

Abra e preencha com os dados da etapa 1:

```
DATABASE_URL="mysql://u123456789_hm:SUA_SENHA@localhost:3306/u123456789_habilidade"
```

O formato é: `mysql://usuário:senha@servidor:3306/nome_do_banco`

> **Se a senha tiver caracteres especiais** (`@`, `:`, `/`, `#`), eles precisam
> ser convertidos. O mais simples é usar uma senha só com letras e números.

Preencha também:

```
SITE_URL="https://seudominio.com.br"
PORT=3000
```

As chaves de e-mail (`RESEND_API_KEY` e as `EMAIL_*`) podem ficar vazias por
enquanto — o quiz funciona sem elas. O envio de resultado por e-mail ainda não
está implementado.

---

## 4. Subir a aplicação

**hPanel → Node.js** (ou **Aplicações**)

Crie uma aplicação nova:

| Campo | O que colocar |
|---|---|
| Versão do Node | **20** ou superior |
| Pasta da aplicação | onde você vai enviar os arquivos |
| Arquivo de início | `src/server.mjs` |
| Domínio | o seu |

Envie o ZIP pelo **Gerenciador de Arquivos** e descompacte na pasta escolhida.

> **Importante:** o ZIP não inclui a pasta `node_modules`. A Hostinger instala
> as dependências sozinha quando você clica em instalar/deploy. Isso é o
> normal e é mais rápido do que subir tudo.

Depois clique em **NPM Install** (ou equivalente) e em **Iniciar**.

---

## 5. Conferir se subiu

Abra no navegador:

```
https://seudominio.com.br/api/health
```

Deve aparecer:

```json
{"ok":true,"quiz_version":"HM_QUIZ_V2_21_PILOT","profiles":7}
```

Se aparecer isso, **está no ar**. Abra o domínio direto e faça o quiz.

---

## Se der errado

### A página não abre / erro 503

A aplicação não iniciou. Veja os logs no painel da Hostinger. As causas mais
comuns:

- **`Can't reach database server`** → a linha `DATABASE_URL` está errada.
  Confira usuário, senha e nome do banco, incluindo o prefixo `u123456789_`.
- **`Cannot find module`** → o NPM Install não rodou. Clique nele de novo.

### `PrismaClient did not initialize yet`

A instalação não gerou o cliente do banco. No painel, rode o comando:

```
npm run db:generate
```

Se o painel não permitir rodar comandos, me avise — existe um caminho
alternativo que dispensa essa etapa.

### O quiz abre mas as perguntas não carregam

O banco está vazio ou conectado errado. Abra `/api/health`: se `profiles` vier
`0`, o arquivo SQL não foi importado no banco certo. Refaça a etapa 2.

### Acentos aparecem quebrados (Ã©, Ã£)

O banco não está em `utf8mb4`. No phpMyAdmin, aba **Operações** do banco,
mude o **Agrupamento** para `utf8mb4_unicode_ci` e importe o SQL de novo.

---

## Depois que estiver no ar

### Ver os dados

**hPanel → phpMyAdmin.** Tabelas úteis:

| Tabela | O que tem |
|---|---|
| `leads` | quem se identificou |
| `quiz_sessions` | cada tentativa, com origem da campanha (UTM) |
| `quiz_results` | resultados calculados |
| `quiz_answers` | resposta a resposta |

Para exportar para Excel: selecione a tabela → aba **Exportar** → formato CSV.

### Trocar um texto do quiz

O conteúdo vem dos documentos em `docs/final/`. O caminho certo é:

1. editar o documento correspondente
2. rodar `npm run seed:extract` (gera os dados)
3. rodar `npm run seed:validate` (confere se está tudo íntegro)
4. rodar `npm run seed` (atualiza o banco)

Se preferir, edite direto pelo phpMyAdmin — mas aí lembre de refletir a mesma
mudança no documento, senão a próxima importação desfaz sua edição.

### Ajustar o visual

- **Cores e espaçamentos:** `public/css/styles.css`, no bloco `:root` do topo.
  Tudo o que é cor está lá, em um lugar só.
- **Textos das telas:** `public/index.html`
- **Comportamento:** `public/js/app.js`

Não existe etapa de compilação: salvou o arquivo, recarregou a página, mudou.

### Atualizar depois

Envie os arquivos novos pelo Gerenciador de Arquivos, substituindo os antigos,
e clique em **Reiniciar** no painel do Node.

**Guarde os ZIPs antigos numa pasta.** Se uma versão nova der problema, você
volta subindo a anterior.

---

## O que ainda não existe

Para não haver surpresa:

- envio do resultado por e-mail
- login com senha
- painel administrativo próprio (por ora, phpMyAdmin)
- o Mapa de Habilidades Monetizáveis (o botão está lá, sem destino)
