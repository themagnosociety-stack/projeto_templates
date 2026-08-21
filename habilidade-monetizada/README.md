# Habilidade Monetizada

Aplicação do quiz Habilidade Monetizada.

> **Atenção:** esta pasta é um produto separado da landing page que está na raiz
> deste repositório (`The Booked & Beautiful Content System`). Os dois não têm
> relação. Esta pasta vai ser movida para um repositório próprio mais adiante.

---

## Em que pé está

| Fase | O que é | Situação |
|---|---|---|
| 1 | Estrutura do banco de dados | ✅ pronta |
| 2 | Importar o conteúdo oficial dos documentos | ⏸️ aguardando decisão (ver abaixo) |
| 3 | Validações automáticas | não iniciada |
| 4 | Sessão e respostas do quiz | não iniciada |
| 5 | Cálculo do resultado | não iniciada |
| 6 | Desempate | não iniciada |
| 7 | Geração do resultado | não iniciada |
| 8 | Ligar na interface existente | não iniciada |
| 9 | Ajustes visuais | não iniciada |
| 10 | Testes finais | não iniciada |

Ainda **não existe aplicação rodando**. O que existe é a estrutura das tabelas.

---

## Como criar o banco na Hostinger

Você não precisa de linha de comando. São 4 passos no hPanel.

### 1. Criar o banco

hPanel → **Bancos de Dados** → **MySQL**

Crie um banco novo. Anote as quatro informações que aparecem:

- nome do banco (algo como `u123456789_habilidade`)
- usuário (algo como `u123456789_hm`)
- senha (a que você escolheu)
- servidor (normalmente `localhost`)

### 2. Criar as tabelas

hPanel → **phpMyAdmin** → selecione o banco que você criou → aba **Importar**

Envie o arquivo:

```
prisma/sql/00_create_tables.sql
```

Clique em **Executar**. Ele cria as 17 tabelas de uma vez.

### 3. Conferir

Ainda no phpMyAdmin, olhe a lista da esquerda. Devem aparecer 17 tabelas,
entre elas `profiles`, `quiz_questions`, `quiz_options`, `quiz_sessions`,
`quiz_answers` e `quiz_results`.

Todas vazias por enquanto — o conteúdo entra na Fase 2.

### 4. Guardar a senha de conexão

Copie o arquivo `.env.example` para `.env` e preencha a linha `DATABASE_URL`
com os dados do passo 1:

```
DATABASE_URL="mysql://USUARIO:SENHA@localhost:3306/NOME_DO_BANCO"
```

**O arquivo `.env` nunca deve ser enviado para o GitHub.** Ele já está na lista
de exclusão (`.gitignore`).

---

## Para desenvolver na sua máquina

Só é necessário se você for mexer no código localmente.

```bash
npm install          # instala as dependências
npm run db:validate  # confere se a estrutura está correta
npm run db:studio    # abre uma tela para ver e editar as tabelas
```

`npm run db:studio` é uma alternativa ao phpMyAdmin, com visual mais moderno.
Os dois fazem a mesma coisa; use o que preferir.

---

## O que tem em cada arquivo

| Arquivo | Para que serve |
|---|---|
| `prisma/schema.prisma` | A definição das tabelas, comentada. É a fonte de verdade da estrutura |
| `prisma/sql/00_create_tables.sql` | O mesmo, traduzido para SQL. É o que se importa no phpMyAdmin |
| `.env.example` | Modelo de configuração. Copie para `.env` e preencha |
| `package.json` | Dependências e comandos |

---

## As tabelas

### Conteúdo oficial (vem dos documentos, via seed)

| Tabela | Registros | Fonte |
|---|---:|---|
| `profiles` | 7 | `02_PERFIS.md` |
| `quiz_questions` | 21 | `03_QUIZ.md` |
| `quiz_options` | 84 | `03_QUIZ.md` |
| `profile_pairs` | 21 | `04_COMBINACOES_DE_PERFIS.md` |
| `directional_interpretations` | 42 | `05_INTERPRETACOES_DIRECIONAIS.md` |
| `profile_skills` | 140 | `06_HABILIDADES_POR_PERFIL.md` |
| `combined_skills` | 105 | `07_HABILIDADES_COMBINADAS.md` |
| `directional_strengths` | 126 | `09_RESULTADO_GRATUITO.md` §8 |
| `applications` | 96 | `08_APPLICATION_EXAMPLES.md` |

### Uso real do quiz

`quiz_sessions` · `quiz_answers` · `quiz_results`

### Apoio

`leads` · `access_tokens` · `communication_logs` · `rate_limits` · `users`

---

## Três regras gravadas dentro do banco

Não são verificações no código — são restrições do próprio MySQL. Nem um erro
de programação consegue passar por cima delas.

**1. Uma resposta por pergunta, por sessão**
`quiz_answers` é única por (sessão + pergunta). Voltar e trocar a resposta
atualiza a linha existente em vez de criar uma segunda.

**2. Um resultado por sessão**
`quiz_results` é única por sessão. O sistema antigo procurava o resultado pelo
e-mail e escrevia por cima: refazer o quiz apagava o resultado anterior. Agora
o banco não permite — cada tentativa gera o seu próprio registro e o histórico
fica preservado.

**3. Versões do quiz não se misturam**
`quiz_questions` e `quiz_options` são únicas por (identificador + versão).
Quando existir uma versão nova do quiz, ela convive com a antiga sem
contaminar os resultados já gerados.

---

## Decisão pendente que trava a Fase 2

A documentação tem uma inconsistência que precisa ser resolvida por quem a
escreveu — não por quem programa.

O documento `04_COMBINACOES_DE_PERFIS.md` define o par Realizador + Comunicador
como `PAIR_REA_COM`.

O documento `08_APPLICATION_EXAMPLES.md` usa `PAIR_COM_REA` em 24 aplicações:

```
APP001, APP003, APP015, APP031, APP033, APP034, APP036, APP037,
APP038, APP041, APP042, APP043, APP044, APP045, APP046, APP047,
APP049, APP050, APP051, APP052, APP067, APP068, APP070, APP089
```

Um dos dois está invertido.

**Efeito prático:** quem tirar Realizador + Comunicador no quiz não encontra
nenhuma aplicação compatível e cai no critério de emergência descrito na
seção 29.1 da especificação.

Enquanto isso não for decidido, a Fase 2 importa tudo **menos** as aplicações.
