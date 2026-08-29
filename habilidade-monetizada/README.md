# Habilidade Monetizada

Aplicação do quiz Habilidade Monetizada.

Quiz gratuito que identifica o perfil dominante e o complementar da pessoa a
partir de 21 perguntas, e devolve um resultado montado só com conteúdo
cadastrado — sem nenhuma geração de texto em tempo de execução.

---

## Em que pé está

No ar, funcionando. Node.js + Express + Prisma + MySQL, sem etapa de
compilação no front-end.

| Parte | Situação |
|---|---|
| Estrutura do banco (18 tabelas) | ✅ |
| Conteúdo oficial importado dos documentos (642 registros) | ✅ |
| Validações automáticas da base | ✅ |
| Sessão, respostas, cálculo, desempate e resultado | ✅ |
| Telas do quiz e do resultado | ✅ |
| Testes automatizados (22) | ✅ |
| Publicação na Hostinger | ✅ ver `DEPLOY.md` |
| Envio do resultado por e-mail | ✅ ver `DEPLOY.md` para ligar |
| Login com senha | não existe ainda |

Na primeira vez que a aplicação sobe contra um banco vazio, ela mesma cria as
tabelas e carrega o conteúdo. Não é preciso rodar nada à mão.

---

## Comandos

```bash
npm install            # instala as dependências
npm start              # sobe a aplicação
npm run dev            # sobe recarregando a cada alteração

npm run seed:extract   # lê docs/final/ e gera src/data/seed/*.json
npm run seed:validate  # confere a integridade do conteúdo
npm run seed           # grava o conteúdo no banco

npm test               # testes de regra de negócio (não precisam de banco)
npm run test:api       # percurso completo pela API (precisa do banco)
npm run test:all       # os dois

npm run db:studio      # tela para ver e editar as tabelas
```

Para trocar um texto do quiz, o caminho é sempre: editar o documento em
`docs/final/`, rodar `seed:extract`, `seed:validate` e `seed`. A validação
recusa a importação se o conteúdo ficar fora das regras da especificação.

---

## O que tem em cada arquivo

| Arquivo | Para que serve |
|---|---|
| `docs/final/` | Os 10 documentos oficiais. É daqui que sai todo o conteúdo |
| `src/server.mjs` | A aplicação: rotas da API e arranque |
| `src/setup.mjs` | Monta o banco sozinho na primeira execução |
| `src/domain/scoring.mjs` | Pontuação, ranking e desempate |
| `src/domain/selection.mjs` | Escolha das 3 habilidades, 3 pontos fortes e 3 profissões |
| `src/domain/result.mjs` | Montagem dos 8 blocos do resultado |
| `src/email.mjs` | Envio do resultado pelo Resend e o texto do e-mail |
| `scripts/extract-seed.mjs` | Converte os documentos em dados |
| `scripts/validate-seed.mjs` | Validações obrigatórias (§37 e §38) |
| `prisma/schema.prisma` | A definição das tabelas. Fonte de verdade da estrutura |
| `prisma/sql/banco_completo.sql` | Tabelas + conteúdo, para importar no phpMyAdmin |
| `public/` | As telas: HTML, CSS e JavaScript, sem compilação |
| `.env.example` | Modelo de configuração. Copie para `.env` e preencha |

O `.env` nunca vai para o GitHub — já está no `.gitignore`.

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

## Como o resultado é escolhido

Sem sorteio e sem IA: o mesmo conjunto de respostas produz sempre o mesmo
resultado, e a seleção fica congelada em `quiz_results` para que um resultado
antigo nunca mude quando o conteúdo for atualizado.

- **Perfis** — cada alternativa vale 1 ponto para um perfil. O 1º é o
  dominante, o 2º é o complementar.
- **Empate** — decidido pelo confronto direto nas perguntas em que os dois
  perfis se enfrentaram. Cada dupla se enfrenta em exatamente 6 delas. Se
  ainda assim persistir, o resultado é registrado como empate técnico, nunca
  desempatado por sorteio ou ordem alfabética.
- **Profissões** — só entram as diretamente compatíveis com a dupla. Não
  existe critério de emergência por perfil isolado: se a base tiver menos de 6
  profissões para alguma dupla, isso é erro de dados e o sistema avisa
  (doc 10 §29.1).

A pontuação é feita inteiramente no servidor. O navegador manda apenas qual
alternativa foi escolhida — nunca a que perfil ela pertence (§42).
