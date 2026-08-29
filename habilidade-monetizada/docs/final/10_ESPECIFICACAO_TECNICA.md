# Habilidade Monetizada
## 10. Especificação Técnica

**Documento:** `10_ESPECIFICACAO_TECNICA.md`  
**Status:** versão oficial para implementação  
**Projeto:** Habilidade Monetizada  
**Base técnica atual:** aplicação web existente + PocketBase  
**Documentos de conteúdo:** `01` a `09`

---

# 1. Objetivo deste documento

Este documento traduz a documentação oficial da Habilidade Monetizada em requisitos de implementação.

Os arquivos `01` a `09` contêm a metodologia e o conteúdo do produto.

O arquivo `10` define como o sistema deve armazenar, relacionar, calcular e exibir esse conteúdo.

A implementação deve utilizar o projeto existente como base técnica e visual sempre que isso for útil, mas o conteúdo e a lógica do produto devem seguir exclusivamente a documentação oficial atual.

---

# 2. Regra central de implementação

Todo conteúdo metodológico e editorial deve ser obtido exclusivamente dos registros oficiais cadastrados a partir dos documentos `01` a `09`.

O sistema não deve gerar, completar, reinterpretar ou inventar em tempo de execução:

- perfis;
- descrições de perfis;
- perguntas;
- alternativas;
- evidências;
- combinações;
- interpretações direcionais;
- habilidades;
- pontos fortes;
- bloqueios;
- aplicações;
- textos do resultado.

Não deve existir geração por inteligência artificial no fluxo do quiz ou do resultado gratuito.

O sistema apenas:

1. registra respostas;
2. calcula pontuações;
3. identifica dominante e complementar;
4. registra evidências;
5. seleciona conteúdo existente na base;
6. monta a página de resultado com os registros correspondentes.

---

# 3. Identificadores fixos

## 3.1 Perfis

| Código | Perfil |
|---|---|
| `EST` | Estrategista |
| `CRI` | Criador |
| `REA` | Realizador |
| `COM` | Comunicador |
| `CMD` | Comandante |
| `PIO` | Pioneiro |
| `SOL` | Solucionador |

Esses códigos devem ser tratados como identificadores permanentes.

---

## 3.2 Versão atual do quiz

`HM_QUIZ_V2_21_PILOT`

A versão deve ser salva em toda sessão concluída e em todo resultado persistido.

---

## 3.3 Combination ID

Combinações direcionais usam o formato:

`DOMINANTE_COMPLEMENTAR`

Exemplos:

- `EST_CRI`;
- `CRI_EST`;
- `REA_SOL`.

Existem 42 combinações direcionais.

---

## 3.4 Pair ID

Pares conceituais usam o formato:

`PAIR_PERFIL1_PERFIL2`

Existem 21 pares.

O Pair ID deve utilizar exatamente os IDs definidos em `04_COMBINACOES_DE_PERFIS.md`.

A ordem interna do Pair ID é fixa e não deve ser reconstruída alfabeticamente em tempo de execução.

---

# 4. Arquitetura de dados

A implementação deve manter conteúdo e respostas separados.

Coleções de conteúdo:

1. `profiles`
2. `quiz_questions`
3. `quiz_options`
4. `profile_pairs`
5. `directional_interpretations`
6. `profile_skills`
7. `combined_skills`
8. `directional_strengths`
9. `applications`

Coleções de uso:

10. `quiz_sessions`
11. `quiz_answers`
12. `quiz_results`

O conteúdo das coleções 1 a 9 é cadastrado previamente.

As coleções 10 a 12 são alimentadas pelo uso real do quiz.

---

# 5. Collection: profiles

Um registro para cada um dos sete perfis.

## Campos

| Campo | Tipo | Obrigatório | Observação |
|---|---|---:|---|
| `code` | text | sim | `EST`, `CRI`, `REA`, `COM`, `CMD`, `PIO`, `SOL` |
| `name` | text | sim | Nome público |
| `identity_phrase` | text | sim | Frase de identidade |
| `short_definition` | text | sim | Definição curta |
| `full_definition` | editor/text | sim | Definição completa |
| `central_mechanism` | text | sim | Mecanismo central |
| `typical_question` | text | sim | Pergunta mental típica |
| `attention_points` | json | sim | Lista |
| `natural_movements` | json | sim | Lista |
| `value_generation` | text | sim | Como tende a gerar valor |
| `success_criterion` | text | sim | Critério interno |
| `characteristics` | json | sim | Lista |
| `functional_expression` | text | sim | Expressão funcional |
| `pressure_expression` | text | sim | Expressão sob pressão |
| `typical_excess` | text | sim | Excesso típico |
| `possible_blockers` | json | sim | Lista |
| `not_meaning` | text | sim | O que o perfil não significa |
| `status` | select | sim | `active`, `inactive` |
| `content_version` | text | sim | Versão do conteúdo |

## Fonte

`02_PERFIS.md`

## Restrição

`code` deve ser único.

---

# 6. Collection: quiz_questions

Um registro para cada uma das 21 perguntas.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `question_id` | text | sim |
| `quiz_version` | text | sim |
| `position` | number | sim |
| `question_text` | text | sim |
| `status` | select | sim |

Valores esperados:

- `question_id`: `Q01` até `Q21`;
- `position`: `1` até `21`;
- `status`: `active` ou `inactive`.

## Fonte

`03_QUIZ.md`

## Restrições

- `question_id + quiz_version` deve ser único;
- a versão atual deve possuir exatamente 21 perguntas ativas;
- a ordem pública deve seguir `position`.

---

# 7. Collection: quiz_options

Quatro registros por pergunta.

Total da versão atual: 84 registros.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `option_id` | text | sim |
| `question` | relation | sim |
| `option_key` | select | sim |
| `option_text` | text | sim |
| `profile_code` | text/relation | sim |
| `evidence_tag` | text | sim |
| `position` | number | sim |
| `quiz_version` | text | sim |
| `status` | select | sim |

## Padrão de `option_id`

`Q01_A`  
`Q01_B`  
`Q01_C`  
`Q01_D`

e assim sucessivamente.

## Restrições

Cada pergunta ativa deve possuir exatamente:

- 1 opção A;
- 1 opção B;
- 1 opção C;
- 1 opção D.

A associação entre opção, perfil e `evidence_tag` deve ser exatamente a definida em `03_QUIZ.md`.

---

# 8. Evidence tags

As seguintes tags são válidas na versão atual.

## Estrategista

- `EST_CAUSALITY`
- `EST_PRIORITY`
- `EST_DIRECTION`
- `EST_ANTICIPATION`

## Criador

- `CRI_FORM`
- `CRI_RECOMBINATION`
- `CRI_IDENTITY`
- `CRI_REFINEMENT`

## Realizador

- `REA_INITIATION`
- `REA_SEQUENCE`
- `REA_PROGRESS`
- `REA_CLOSURE`

## Comunicador

- `COM_RECEPTOR`
- `COM_TRANSLATION`
- `COM_CONNECTION`
- `COM_ALIGNMENT`

## Comandante

- `CMD_RESPONSIBILITY`
- `CMD_DISTRIBUTION`
- `CMD_DECISION`
- `CMD_MOBILIZATION`

## Pioneiro

- `PIO_EXPLORATION`
- `PIO_EXPERIMENTATION`
- `PIO_UNCERTAINTY`
- `PIO_ALTERNATIVES`

## Solucionador

- `SOL_BOTTLENECK`
- `SOL_DIAGNOSIS`
- `SOL_TESTING`
- `SOL_RESTORATION`

Nenhuma tag deve ser criada dinamicamente.

---

# 9. Collection: profile_pairs

Um registro para cada um dos 21 pares conceituais.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `pair_id` | text | sim |
| `profile_a` | relation/text | sim |
| `profile_b` | relation/text | sim |
| `title` | text | sim |
| `meaning` | editor/text | sim |
| `interaction` | editor/text | sim |
| `value_points` | json | sim |
| `natural_tension` | editor/text | sim |
| `status` | select | sim |

## Fonte

`04_COMBINACOES_DE_PERFIS.md`

## Restrição

`pair_id` deve ser único.

---

# 10. Collection: directional_interpretations

Um registro para cada uma das 42 combinações direcionais.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `combination_id` | text | sim |
| `pair` | relation | sim |
| `dominant_profile` | relation/text | sim |
| `secondary_profile` | relation/text | sim |
| `title` | text | sim |
| `directional_summary` | editor/text | sim |
| `secondary_modifier` | editor/text | sim |
| `characteristics` | json | sim |
| `directional_tension` | editor/text | sim |
| `status` | select | sim |

## Fonte

`05_INTERPRETACOES_DIRECIONAIS.md`

## Restrições

- `combination_id` deve ser único;
- devem existir exatamente 42 registros ativos;
- cada registro deve possuir exatamente 3 características.

---

# 11. Collection: profile_skills

Biblioteca de habilidades individuais.

Quantidade inicial: 140.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `skill_id` | text | sim |
| `name` | text | sim |
| `description` | editor/text | sim |
| `primary_profile` | relation/text | sim |
| `evidence_tags` | json | sim |
| `status` | select | sim |

## Fonte

`06_HABILIDADES_POR_PERFIL.md`

## Restrição

`skill_id` deve ser único.

---

# 12. Collection: combined_skills

Biblioteca de habilidades associadas aos pares.

Quantidade inicial: 105.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `combined_skill_id` | text | sim |
| `name` | text | sim |
| `description` | editor/text | sim |
| `pair` | relation | sim |
| `profiles` | json/relation | sim |
| `evidence_tags` | json | sim |
| `display_order` | number | sim |
| `status` | select | sim |

## Fonte

`07_HABILIDADES_COMBINADAS.md`

## Regras

Cada um dos 21 pares possui inicialmente 5 habilidades.

`display_order` corresponde à ordem em que as habilidades aparecem no documento.

Essa ordem funciona como desempate estável na seleção do resultado gratuito.

---

# 13. Collection: directional_strengths

Biblioteca de pontos fortes e bloqueios do resultado gratuito.

Quantidade inicial: 126.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `strength_id` | text | sim |
| `combination_id` | relation/text | sim |
| `title` | text | sim |
| `description` | editor/text | sim |
| `blocker` | editor/text | sim |
| `display_order` | number | sim |
| `status` | select | sim |

## Fonte

Seção 8 de `09_RESULTADO_GRATUITO.md`.

## Regras

Cada uma das 42 combinações direcionais deve possuir exatamente 3 registros ativos.

Eles são exibidos na ordem `1`, `2`, `3`.

Não existe seleção aleatória nessa seção.

---

# 14. Collection: applications

Biblioteca de exemplos de aplicação econômica.

Quantidade inicial: 96.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `application_id` | text | sim |
| `title` | text | sim |
| `description` | editor/text | sim |
| `type` | select | sim |
| `context` | select/text | sim |
| `primary_profiles` | json/relation | sim |
| `compatible_pairs` | json/relation | sim |
| `evidence_tags` | json | sim |
| `entry_level` | select | sim |
| `formalization_level` | select | sim |
| `requires_specific_training` | bool | sim |
| `regulated_activity` | bool | sim |
| `base_priority` | number | sim |
| `status` | select | sim |

## Fonte

`08_APPLICATION_EXAMPLES.md`

## Valores de `type`

- `renda_extra`
- `servico`
- `oficio`
- `emprego`
- `profissao`
- `produto`
- `negocio`

## Valores de `entry_level`

- `baixo`
- `medio`
- `alto`

## Valores de `formalization_level`

- `informal`
- `formal`
- `ambos`

---

# 15. Collection: quiz_sessions

Um registro por tentativa iniciada.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `session_id` | text | sim |
| `quiz_version` | text | sim |
| `started_at` | datetime | sim |
| `completed_at` | datetime | não |
| `status` | select | sim |
| `answer_count` | number | sim |

## Valores de `status`

- `started`
- `in_progress`
- `completed`
- `technical_tie`
- `abandoned`

## Observação

Não é necessário exigir autenticação para iniciar o quiz gratuito.

---

# 16. Collection: quiz_answers

Um registro por resposta.

Uma sessão concluída possui exatamente 21 registros.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `session` | relation | sim |
| `quiz_version` | text | sim |
| `question_id` | text | sim |
| `selected_option_id` | text | sim |
| `selected_option_key` | text | sim |
| `profile_code` | text | sim |
| `evidence_tag` | text | sim |
| `answered_at` | datetime | sim |

## Restrição

`session + question_id` deve ser único.

Se o usuário alterar uma resposta antes de finalizar, o registro deve ser atualizado, não duplicado.

---

# 17. Collection: quiz_results

Um registro por sessão concluída com resultado calculável.

## Campos

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `session` | relation | sim |
| `quiz_version` | text | sim |
| `profile_scores` | json | sim |
| `evidence_counts` | json | sim |
| `dominant_profile` | text/relation | condicional |
| `secondary_profile` | text/relation | condicional |
| `pair_id` | text/relation | condicional |
| `combination_id` | text/relation | condicional |
| `technical_tie` | bool | sim |
| `selected_skill_ids` | json | condicional |
| `selected_strength_ids` | json | condicional |
| `selected_application_ids` | json | condicional |
| `calculated_at` | datetime | sim |

## Exemplo de `profile_scores`

```json
{
  "EST": 4,
  "CRI": 2,
  "REA": 5,
  "COM": 3,
  "CMD": 1,
  "PIO": 3,
  "SOL": 3
}
```

## Exemplo de `evidence_counts`

```json
{
  "REA_CLOSURE": 3,
  "REA_PROGRESS": 2,
  "EST_PRIORITY": 2,
  "COM_TRANSLATION": 2
}
```

Tags com contagem zero podem ser omitidas.

---

# 18. Fluxo do quiz

O fluxo público deve seguir esta sequência:

1. tela de introdução;
2. instruções;
3. pergunta 1;
4. perguntas seguintes, uma por etapa;
5. conclusão da pergunta 21;
6. cálculo do resultado;
7. carregamento da página de resultado;
8. apresentação do conteúdo gratuito;
9. chamada para o Mapa de Habilidades Monetizáveis.

A aplicação deve impedir finalização enquanto existirem perguntas sem resposta.

---

# 19. Comportamento da interface durante o quiz

Cada pergunta deve mostrar:

- número atual;
- total de perguntas;
- texto da pergunta;
- quatro alternativas;
- indicação visual da alternativa selecionada;
- botão ou comportamento de avanço compatível com a interface existente.

A interface não deve mostrar:

- código do perfil;
- `evidence_tag`;
- pontuação;
- interpretação metodológica da alternativa;
- indicação de que determinada resposta corresponde a determinado perfil.

---

# 20. Regra de pontuação

Cada alternativa escolhida adiciona exatamente:

`+1`

ao perfil vinculado àquela alternativa.

Não existem pesos diferentes entre perguntas na versão atual.

## Exemplo

Se a pessoa escolher:

`Q01_A`

o sistema registra:

- `profile_code = SOL`
- `evidence_tag = SOL_BOTTLENECK`

e adiciona:

`SOL + 1`

---

# 21. Cálculo das evidências

Além da pontuação por perfil, o sistema deve contar quantas vezes cada `evidence_tag` foi selecionada.

Exemplo:

Se `EST_PRIORITY` apareceu em três respostas selecionadas:

`EST_PRIORITY = 3`

Essa contagem é utilizada na seleção de habilidades e aplicações.

---

# 22. Identificação do dominante e complementar

Após 21 respostas:

1. somar os pontos de cada perfil;
2. ordenar pelos pontos;
3. resolver empates conforme a regra do item seguinte;
4. o primeiro perfil é o dominante;
5. o segundo é o complementar.

Não utilizar porcentagens para determinar dominante e complementar.

Percentuais podem ser calculados apenas para visualização futura, se necessário, mas não alteram a lógica do resultado.

---

# 23. Regra de desempate

A regra metodológica de desempate é a definida em `03_QUIZ.md`.

Quando dois perfis empatam em uma posição relevante:

1. localizar todas as perguntas da versão em que os dois perfis aparecem simultaneamente entre as quatro alternativas;
2. considerar apenas as escolhas do usuário nessas perguntas;
3. contar quantas vezes a escolha foi uma alternativa pertencente ao perfil A;
4. contar quantas vezes a escolha foi uma alternativa pertencente ao perfil B;
5. o perfil escolhido mais vezes nesses confrontos diretos assume a posição superior.

Escolhas de alternativas pertencentes aos outros dois perfis da mesma pergunta não contam para nenhum dos dois lados.

## Empate persistente

Se o confronto direto também terminar empatado:

`technical_tie = true`

Não utilizar:

- sorteio;
- ordem alfabética;
- ordem fixa dos códigos;
- horário;
- identificador da sessão;
- qualquer outro desempate artificial.

Se houver empate entre três ou mais perfis e o confronto direto não produzir uma ordenação única, o caso também deve ser marcado como `technical_tie`.

Enquanto a versão permanecer em piloto, um empate técnico não deve ser transformado silenciosamente em um resultado convencional.

---

# 24. Determinação do Pair ID

Depois de definido dominante e complementar, localizar o registro em `profile_pairs` que contém exatamente os dois perfis.

Exemplo:

Dominante:

`CRI`

Complementar:

`EST`

Pair:

`PAIR_EST_CRI`

O Pair ID continua sendo o mesmo para `EST_CRI` e `CRI_EST`.

---

# 25. Determinação do Combination ID

Concatenar:

`dominant_profile + "_" + secondary_profile`

Exemplo:

Dominante `CRI`  
Complementar `EST`

Resultado:

`CRI_EST`

Esse ID deve corresponder a um registro existente em `directional_interpretations`.

Se não existir, a implementação deve tratar como erro de integridade de dados e não criar conteúdo substituto.

---

# 26. Montagem da interpretação direcional

Buscar em `directional_interpretations` o registro cujo:

`combination_id == quiz_result.combination_id`

Exibir:

- título;
- síntese direcional;
- como o complementar modifica o dominante;
- 3 características.

Não resumir ou reescrever o texto.

---

# 27. Seleção das 3 habilidades

A seleção ocorre sobre as 5 habilidades ativas de `combined_skills` pertencentes ao Pair ID.

## 27.1 Evidence score

Para cada habilidade, calcular:

```text
skill_evidence_score =
soma das contagens das evidence_tags da habilidade
```

Exemplo:

Habilidade possui:

- `EST_PRIORITY`
- `REA_PROGRESS`

Resultado do usuário possui:

- `EST_PRIORITY = 2`
- `REA_PROGRESS = 3`

Então:

`skill_evidence_score = 5`

## 27.2 Peso do dominante

Para preservar a ordem direcional do resultado sem criar bibliotecas duplicadas, evidências pertencentes ao perfil dominante recebem multiplicador:

`1.15`

Evidências pertencentes ao complementar recebem:

`1.00`

Assim:

```text
skill_evidence_score =
Σ evidence_count[tag] × profile_multiplier(tag)
```

Onde:

```text
dominante = 1.15
complementar = 1.00
```

Como a biblioteca da combinação contém apenas evidências dos dois perfis, não é necessário peso para outros perfis.

## 27.3 Ordenação

Ordenar por:

1. `skill_evidence_score` decrescente;
2. `display_order` crescente;
3. `combined_skill_id` crescente.

Selecionar os três primeiros.

## 27.4 Regra determinística

Não usar aleatoriedade.

O mesmo conjunto de respostas deve produzir os mesmos três `combined_skill_id`.

---

# 28. Seleção dos 3 pontos fortes

Os três pontos fortes são fixos por `combination_id`.

Buscar os três registros ativos em `directional_strengths` e ordenar por:

`display_order ASC`

Exibir:

- título;
- descrição;
- bloqueio correspondente.

Não aplicar ranking por evidências nesta versão.

---

# 29. Seleção das 3 aplicações

A seleção utiliza exclusivamente aplicações diretamente compatíveis com o Pair ID do resultado.

Não existe fallback para aplicações associadas apenas ao perfil dominante ou apenas aos perfis isolados.

A biblioteca oficial deve garantir cobertura suficiente para todos os 21 pares antes da aplicação ser publicada.

---

## 29.1 Formação do conjunto elegível

Selecionar apenas aplicações ativas em que:

`quiz_result.pair_id`

esteja presente em:

`applications.compatible_pairs`

A versão atual da biblioteca garante:

- pelo menos 6 aplicações para cada Pair ID;
- pelo menos 3 contextos econômicos distintos para cada Pair ID.

Se o conjunto elegível possuir menos de 6 registros, isso deve ser tratado como erro de integridade da base, não como motivo para afrouxar o critério de compatibilidade.

---

## 29.2 Application evidence score

Para cada aplicação elegível:

```text
application_evidence_score =
Σ evidence_count[tag] × profile_multiplier(tag)
```

Multiplicadores:

```text
evidência do dominante = 1.15
evidência do complementar = 1.00
evidências de outros perfis = 0
```

Uma aplicação pode possuir `evidence_tags` de mais de dois perfis porque pode ser compatível com diferentes pares.

No resultado individual, apenas as evidências pertencentes ao dominante e ao complementar participam do score.

---

## 29.3 Base priority

Usar o valor `base_priority` exatamente como cadastrado em `08_APPLICATION_EXAMPLES.md`.

Para impedir que esse campo domine a personalização por evidências:

```text
priority_component = base_priority / 10
```

---

## 29.4 Score final da aplicação

```text
application_score =
(application_evidence_score × 10)
+ priority_component
```

Não aplicar `pair_bonus`, `dominant_bonus` ou `secondary_bonus`.

Esses bônus seriam constantes ou redundantes dentro do conjunto elegível, porque todas as aplicações já foram filtradas pelo Pair ID e todo Pair ID de uma aplicação é formado por perfis presentes em seus `primary_profiles`.

---

## 29.5 Ordenação inicial

Ordenar aplicações por:

1. `application_score` decrescente;
2. `base_priority` decrescente;
3. `application_id` crescente.

---

## 29.6 Diversidade de contexto

Selecionar a primeira aplicação da lista ordenada.

Para a segunda:

- selecionar a aplicação de maior score pertencente a um `context` diferente da primeira;
- se não houver outra opção de contexto, utilizar a próxima aplicação da lista.

Para a terceira:

- selecionar a aplicação de maior score pertencente a um `context` diferente dos já selecionados;
- se não houver terceiro contexto disponível entre os registros elegíveis remanescentes, utilizar a aplicação de maior score ainda não selecionada.

A biblioteca deve possuir pelo menos 3 contextos por Pair ID, portanto a repetição de contexto é uma contingência de runtime, não o comportamento esperado.

---

## 29.7 Restrições da seleção

Não forçar diversidade por:

- nível de renda;
- gênero;
- idade;
- profissão;
- escolaridade.

A diversidade é aplicada ao campo `context`.

Atividades regulamentadas podem aparecer quando forem aderentes.

O front-end deve utilizar `regulated_activity` e `requires_specific_training` para sinalização adequada quando aplicável.

---

## 29.8 Regra determinística

Não usar sorteio ou qualquer fonte de aleatoriedade.

O mesmo conjunto de respostas, usando a mesma versão do conteúdo, deve produzir os mesmos três `application_id`.

---

# 30. Persistência do conteúdo selecionado

Ao gerar o resultado, salvar em `quiz_results`:

- `selected_skill_ids`;
- `selected_strength_ids`;
- `selected_application_ids`.

A página de resultado deve preferir os IDs persistidos em vez de recalcular a seleção a cada carregamento.

Isso garante que um resultado histórico não mude automaticamente se a biblioteca for ampliada depois.

---

# 31. Reabertura de resultado

Quando uma página de resultado já existente for reaberta:

1. carregar `quiz_results`;
2. carregar os registros referenciados pelos IDs salvos;
3. exibir o mesmo conteúdo selecionado originalmente.

Não recalcular automaticamente.

Se um conteúdo referenciado tiver sido desativado futuramente, o registro histórico deve continuar acessível para resultados já gerados, salvo decisão explícita de migração.

---

# 32. Conteúdo do resultado gratuito

A página deve seguir a ordem definida em `09_RESULTADO_GRATUITO.md`.

## Bloco 1

Perfil dominante.

Fonte:

`profiles`

## Bloco 2

Perfil complementar.

Fonte:

`profiles`

## Bloco 3

Como os dois funcionam juntos.

Fonte:

`directional_interpretations`

## Bloco 4

Principais características.

Fonte:

`directional_interpretations.characteristics`

## Bloco 5

3 habilidades.

Fonte:

`combined_skills`

## Bloco 6

3 pontos fortes e bloqueios.

Fonte:

`directional_strengths`

## Bloco 7

3 aplicações.

Fonte:

`applications`

## Bloco 8

Apresentação do Mapa de Habilidades Monetizáveis.

Fonte:

texto estático definido em `09_RESULTADO_GRATUITO.md`.

---

# 33. Conteúdo que não deve aparecer no resultado gratuito

Não exibir:

- pontuação bruta dos sete perfis, salvo se isso for aprovado em versão futura;
- `evidence_tags`;
- IDs internos;
- Pair ID;
- Combination ID;
- regras de cálculo;
- nomes das coleções;
- pesos;
- scores internos de habilidade ou aplicação;
- bibliotecas completas;
- instruções técnicas;
- conteúdo do produto pago além da apresentação comercial aprovada.

---

# 34. Importação do conteúdo oficial

O conteúdo dos documentos `02` a `09` deve ser convertido em registros persistidos no banco.

A implementação pode utilizar:

- script de seed;
- migração;
- importação JSON;
- rotina administrativa de upsert.

O método deve ser reproduzível.

Não cadastrar manualmente o conteúdo apenas pela interface administrativa se isso dificultar auditoria ou recriação do banco.

---

# 35. Estratégia recomendada de seed

Criar arquivos estruturados dentro do projeto para servir como fonte de seed.

Exemplo:

```text
src/
  data/
    seed/
      profiles.json
      quiz_questions.json
      quiz_options.json
      profile_pairs.json
      directional_interpretations.json
      profile_skills.json
      combined_skills.json
      directional_strengths.json
      applications.json
```

Esses arquivos devem ser produzidos a partir dos documentos oficiais e conter exatamente o mesmo conteúdo.

O banco continua sendo a fonte operacional em runtime.

Os arquivos de seed existem para:

- reproduzir a base;
- versionar conteúdo;
- revisar diferenças;
- facilitar migração.

Não criar conteúdo adicional durante a conversão.

---

# 36. Upsert do conteúdo

O seed deve funcionar por identificador estável.

Chaves de upsert:

| Collection | Chave |
|---|---|
| `profiles` | `code` |
| `quiz_questions` | `question_id + quiz_version` |
| `quiz_options` | `option_id + quiz_version` |
| `profile_pairs` | `pair_id` |
| `directional_interpretations` | `combination_id` |
| `profile_skills` | `skill_id` |
| `combined_skills` | `combined_skill_id` |
| `directional_strengths` | `strength_id` |
| `applications` | `application_id` |

O seed não deve criar duplicatas ao ser executado novamente.

---

# 37. Validações obrigatórias do seed

Antes de considerar a importação concluída, validar automaticamente:

## Profiles

- 7 perfis.

## Quiz

- 21 perguntas;
- 84 alternativas;
- 4 alternativas por pergunta;
- 12 ocorrências de cada perfil nas 84 opções;
- 3 ocorrências de cada perfil em A;
- 3 ocorrências de cada perfil em B;
- 3 ocorrências de cada perfil em C;
- 3 ocorrências de cada perfil em D;
- 28 `evidence_tags` oficiais presentes;
- exatamente 3 ocorrências de cada `evidence_tag` nas 84 alternativas.

## Pairs

- 21 pares.

## Directional interpretations

- 42 combinações;
- 3 características por combinação.

## Profile skills

- 140 habilidades.

## Combined skills

- 105 habilidades;
- 5 por par.

## Directional strengths

- 126 registros;
- 3 por combinação direcional.

## Applications

- 96 registros na versão inicial;
- cada aplicação possui entre 2 e 4 `primary_profiles`;
- todo um dos 21 Pair IDs possui pelo menos 6 aplicações ativas em `compatible_pairs`;
- cada Pair ID possui aplicações em pelo menos 3 valores distintos de `context`.

## Cobertura de evidências na biblioteca de aplicações

As 28 `evidence_tags` oficiais participam da personalização das três
aplicações do resultado. Uma evidência ausente da biblioteca é acionada pelo
quiz mas nunca influencia a escolha, o que torna parte do instrumento inerte
nesse bloco do resultado.

Validar, portanto:

- as 28 `evidence_tags` oficiais aparecem na biblioteca de aplicações;
- cada uma aparece em pelo menos 3 aplicações ativas;
- cada uma aparece em pelo menos 2 valores distintos de `context`.

A exigência é de representação, não de distribuição uniforme. As evidências
não precisam aparecer em quantidades iguais: uma evidência mais frequente na
biblioteca apenas reflete que o mecanismo é mais comum entre as atividades
cadastradas.

Ampliar a cobertura deve ser feito por substituição semanticamente coerente
da evidência daquele perfil dentro do registro, nunca por acréscimo de tags
extras. Acrescentar evidências apenas para atingir o número quebraria a
comparabilidade do ranking, porque uma aplicação com mais tags somaria mais
pontos sem ser mais aderente.

Se qualquer validação falhar, o seed deve encerrar com erro visível.

---

# 38. Validação das relações

Também validar:

- todo `profile_code` existe em `profiles`;
- toda `evidence_tag` começa com um dos sete códigos válidos e pertence à lista oficial;
- todo `pair_id` referenciado existe;
- todo `combination_id` referenciado existe;
- toda habilidade combinada aponta para um Pair ID válido;
- toda aplicação utiliza apenas perfis válidos;
- toda aplicação utiliza apenas Pair IDs válidos;
- toda aplicação utiliza apenas evidence tags válidas;
- todo Pair ID presente em `compatible_pairs` é formado por dois perfis presentes em `primary_profiles` da própria aplicação;
- toda aplicação possui ao menos uma `evidence_tag` correspondente a cada perfil listado em `primary_profiles`.

---

# 39. Funções de domínio

A lógica principal deve ficar isolada de componentes visuais.

Criar funções puras ou serviços equivalentes para:

```text
calculateProfileScores()
countEvidenceTags()
resolveProfileRanking()
resolveTie()
getPairId()
getCombinationId()
rankCombinedSkills()
rankApplications()
buildFreeResult()
```

A UI não deve conter cálculo metodológico espalhado em componentes.

---

# 40. Tipos TypeScript recomendados

```ts
type ProfileCode =
  | "EST"
  | "CRI"
  | "REA"
  | "COM"
  | "CMD"
  | "PIO"
  | "SOL";

type OptionKey = "A" | "B" | "C" | "D";

type QuizVersion = "HM_QUIZ_V2_21_PILOT";

interface SelectedAnswer {
  questionId: string;
  optionId: string;
  optionKey: OptionKey;
  profileCode: ProfileCode;
  evidenceTag: string;
}

interface ProfileScores {
  EST: number;
  CRI: number;
  REA: number;
  COM: number;
  CMD: number;
  PIO: number;
  SOL: number;
}
```

A implementação pode ampliar os tipos, mas não alterar os identificadores oficiais.

---

# 41. Integridade do resultado

Antes de salvar `quiz_results`, verificar:

- existem 21 respostas;
- não existem perguntas duplicadas;
- todas pertencem à mesma `quiz_version`;
- todas as opções existem na base;
- cada `profile_code` corresponde à opção registrada;
- cada `evidence_tag` corresponde à opção registrada;
- a soma de todos os pontos é exatamente 21.

O servidor ou função responsável pelo cálculo não deve confiar em `profile_code` ou `evidence_tag` enviados diretamente pelo front-end.

O cálculo deve recuperar esses valores a partir de `selected_option_id`.

---

# 42. Segurança da pontuação

O front-end envia apenas:

- `session_id`;
- `question_id`;
- `selected_option_id`.

O backend recupera:

- `profile_code`;
- `evidence_tag`;
- versão;
- validade da relação entre pergunta e alternativa.

Isso impede que o usuário altere manualmente o perfil associado à resposta apenas modificando a requisição.

---

# 43. Cálculo no servidor

Sempre que a arquitetura atual permitir, o cálculo final deve acontecer no backend ou em uma função controlada pelo servidor.

Se PocketBase estiver sendo utilizado como backend principal, a implementação pode usar a extensão ou hook compatível com a versão instalada para:

1. validar respostas;
2. calcular resultado;
3. persistir `quiz_results`;
4. devolver ao front-end apenas o resultado necessário.

Evitar duplicar duas implementações independentes da mesma regra.

---

# 44. Estado local do quiz

Durante a resposta das 21 perguntas, o front-end pode manter estado local para melhorar velocidade de navegação.

A sessão deve ser persistida progressivamente ou no momento da finalização, conforme a arquitetura escolhida.

Se houver persistência progressiva:

- alterar resposta atualiza registro existente;
- voltar para pergunta anterior deve carregar seleção existente;
- `answer_count` deve refletir respostas únicas.

---

# 45. Recuperação de sessão

Se a aplicação atual já possui mecanismo de sessão anônima, ele pode ser reutilizado.

Caso contrário, utilizar identificador aleatório de sessão armazenado localmente.

Esse ID serve apenas para continuidade e associação de respostas.

Não utilizar e-mail como chave primária do quiz.

---

# 46. Página de resultado

A página de resultado deve ser capaz de carregar o conteúdo usando um identificador de resultado ou sessão.

Evitar colocar no URL:

- perfil dominante;
- perfil complementar;
- scores;
- evidence tags;
- IDs das aplicações selecionadas.

O resultado deve ser recuperado da base.

---

# 47. Estados de carregamento e erro

Prever pelo menos:

- carregando pergunta;
- erro ao carregar quiz;
- resposta ainda não concluída;
- calculando resultado;
- resultado encontrado;
- resultado inexistente;
- sessão incompleta;
- empate técnico;
- erro de integridade.

Mensagens públicas devem utilizar texto previamente aprovado no produto.

Quando não existir copy aprovada para um estado excepcional, o sistema deve utilizar mensagem funcional neutra, sem criar interpretações metodológicas.

---

# 48. Empate técnico no piloto

Quando `technical_tie = true`:

- persistir a sessão;
- persistir scores e evidências;
- não sortear dominante;
- não criar Combination ID artificial;
- não selecionar habilidades ou aplicações como se houvesse resultado definitivo.

Esse registro deve permanecer disponível para revisão da versão piloto.

---

# 49. Performance

O volume de conteúdo é pequeno.

Não é necessário criar infraestrutura complexa de busca para o resultado gratuito.

Recomendações:

- carregar perguntas por versão;
- indexar identificadores únicos;
- indexar `pair_id`;
- indexar `combination_id`;
- indexar `quiz_version`;
- indexar relação de sessão;
- buscar apenas registros necessários para o resultado.

---

# 50. Índices recomendados

## `quiz_questions`

- `quiz_version`
- `position`

## `quiz_options`

- `quiz_version`
- `question`
- `option_id`

## `directional_interpretations`

- `combination_id`

## `combined_skills`

- `pair`

## `directional_strengths`

- `combination_id`

## `quiz_answers`

- `session`
- `session + question_id`

## `quiz_results`

- `session`
- `combination_id`
- `quiz_version`

---

# 51. Versionamento de conteúdo

Cada resultado deve preservar:

- versão do quiz;
- IDs do conteúdo selecionado;
- data de cálculo.

Alterações futuras nas bibliotecas não devem modificar silenciosamente resultados históricos.

Quando houver nova versão metodológica relevante, criar versão explícita em vez de sobrescrever comportamento histórico sem controle.

---

# 52. Migração de versão do quiz

Uma nova versão do quiz deve poder coexistir com a anterior.

Por isso:

- perguntas possuem `quiz_version`;
- alternativas possuem `quiz_version`;
- sessões possuem `quiz_version`;
- respostas possuem `quiz_version`;
- resultados possuem `quiz_version`.

Não apagar resultados da versão piloto ao publicar uma versão futura.

---

# 53. Administração de conteúdo

A interface administrativa do PocketBase pode ser utilizada para consulta e correções controladas.

Entretanto, alterações de conteúdo oficial devem preferencialmente ser refletidas também nos arquivos de seed correspondentes.

Isso evita divergência entre:

- documentação;
- seed;
- banco.

---

# 54. Escopo do produto pago

O Mapa de Habilidades Monetizáveis é apresentado no resultado gratuito, mas sua lógica interna não faz parte desta especificação.

Esta versão técnica cobre:

- conteúdo metodológico necessário ao quiz;
- quiz gratuito;
- cálculo;
- persistência;
- resultado gratuito;
- chamada para o produto pago.

Não implementar automaticamente dentro deste escopo:

- diagnóstico pago completo;
- geração personalizada do Mapa;
- posicionamento;
- construção de oferta;
- acompanhamento;
- automações comerciais do produto pago.

Esses módulos exigem especificação própria.

---

# 55. Uso do código existente

Ao adaptar o projeto atual:

Pode ser reaproveitado:

- estrutura de front-end;
- componentes;
- estilos;
- responsividade;
- navegação;
- configuração de build;
- integração existente com PocketBase;
- componentes visuais úteis;
- assets válidos.

Deve ser substituído quando divergir dos documentos atuais:

- conteúdo;
- perguntas antigas;
- nomes de perfis antigos;
- regras de pontuação antigas;
- resultados antigos;
- textos antigos;
- estruturas de dados metodológicas incompatíveis.

---

# 56. Conteúdo hardcoded

Evitar manter conteúdo metodológico completo hardcoded dentro de componentes React.

Não fazer:

```ts
const profileText = {
  EST: "...texto inteiro...",
  CRI: "...texto inteiro..."
}
```

Preferir:

```ts
const profile = await getProfile(result.dominant_profile)
```

Textos pequenos puramente de interface podem continuar no front-end quando não fazem parte da metodologia.

---

# 57. Ordem de implementação recomendada

1. revisar estrutura atual do projeto;
2. preservar a interface útil;
3. criar ou ajustar collections;
4. gerar arquivos de seed;
5. importar perfis;
6. importar quiz;
7. importar pares;
8. importar interpretações direcionais;
9. importar habilidades;
10. importar pontos fortes;
11. importar aplicações;
12. executar validações de integridade;
13. implementar sessão e respostas;
14. implementar cálculo;
15. implementar seleção de habilidades;
16. implementar seleção de aplicações;
17. persistir resultado;
18. conectar página de resultado;
19. testar todas as 42 combinações;
20. testar empates;
21. testar responsividade;
22. validar conteúdo visualmente.

---

# 58. Testes obrigatórios

## Teste 1: soma

Qualquer sessão concluída deve produzir:

`sum(profile_scores) = 21`

## Teste 2: repetibilidade

O mesmo conjunto de 21 respostas deve sempre produzir:

- mesmos scores;
- mesmas evidence counts;
- mesmo dominante;
- mesmo complementar;
- mesmo Pair ID;
- mesmo Combination ID;
- mesmas 3 habilidades;
- mesmos 3 pontos fortes;
- mesmas 3 aplicações.

## Teste 3: ausência de aleatoriedade

Executar o mesmo resultado várias vezes não pode alterar a seleção.

## Teste 4: alteração de resposta

Trocar uma resposta deve alterar apenas os cálculos dependentes da nova seleção.

## Teste 5: integridade de opção

Uma opção não pode ser aceita para uma pergunta à qual não pertence.

## Teste 6: versão

Uma resposta da versão A não pode ser misturada com pergunta da versão B.

## Teste 7: 42 combinações

Deve existir interpretação para todos os 42 `Combination ID`.

## Teste 8: 21 pares

Todo par possível deve retornar um Pair ID válido.

## Teste 9: habilidade

Todo resultado não empatado deve retornar exatamente 3 habilidades.

## Teste 10: força e bloqueio

Todo resultado não empatado deve retornar exatamente 3 pontos fortes com 3 bloqueios correspondentes.

## Teste 11: aplicações

Todo resultado não empatado deve retornar exatamente 3 aplicações.

## Teste 12: histórico

Reabrir um resultado existente deve carregar os mesmos IDs persistidos sem recalcular seleção.

## Teste 13: cobertura de aplicações

A validação da biblioteca deve confirmar que:

- todos os 21 Pair IDs possuem pelo menos 6 aplicações ativas;
- todos os 21 Pair IDs possuem pelo menos 3 contextos distintos;
- nenhuma seleção de resultado precisa recorrer a compatibilidade apenas por perfil isolado.

## Teste 14: cobertura de evidências

A validação da biblioteca deve confirmar que:

- as 28 `evidence_tags` oficiais aparecem em pelo menos 3 aplicações ativas cada;
- cada uma aparece em pelo menos 2 contextos econômicos distintos;
- nenhuma evidência acionável pelo quiz fica sem efeito na seleção de aplicações;
- cada aplicação continua com exatamente uma `evidence_tag` por perfil listado
  em `primary_profiles`, para que todas somem sobre a mesma base.

---

# 59. Critério de implementação concluída

A fase é considerada tecnicamente concluída quando:

- os nove conjuntos de conteúdo oficial estão persistidos;
- todas as validações do seed passam;
- o quiz possui 21 perguntas corretas;
- as respostas são preservadas;
- a pontuação é calculada corretamente;
- evidências são contabilizadas;
- dominante e complementar são identificados;
- o Pair ID é resolvido corretamente;
- o Combination ID é resolvido corretamente;
- habilidades são selecionadas deterministicamente;
- pontos fortes são carregados corretamente;
- aplicações são selecionadas deterministicamente;
- o resultado gratuito é montado apenas com conteúdo existente;
- resultados históricos podem ser reabertos;
- nenhuma geração por IA participa do cálculo ou da composição do resultado;
- os testes obrigatórios passam.

---

# 60. Fonte de verdade para implementação

Para conteúdo e comportamento do produto, utilizar:

- `01_METODOLOGIA.md`
- `02_PERFIS.md`
- `03_QUIZ.md`
- `04_COMBINACOES_DE_PERFIS.md`
- `05_INTERPRETACOES_DIRECIONAIS.md`
- `06_HABILIDADES_POR_PERFIL.md`
- `07_HABILIDADES_COMBINADAS.md`
- `08_APPLICATION_EXAMPLES.md`
- `09_RESULTADO_GRATUITO.md`
- `10_ESPECIFICACAO_TECNICA.md`

A aplicação final deve ser uma implementação desses documentos, não uma interpretação livre deles.
