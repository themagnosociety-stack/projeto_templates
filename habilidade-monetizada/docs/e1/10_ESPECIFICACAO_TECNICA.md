# Habilidade Monetizada — 10. Especificação técnica do gratuito

**Status:** revisão funcional para migração; curadoria proposta precisa de conferência editorial e testes no sistema real  
**Escopo:** quiz existente e resultado gratuito; Mapa pago tem arquitetura no Doc 11, sem implementação nesta fase.  
**Quiz preservado:** `HM_QUIZ_V2_21_PILOT`  
**Versão editorial de conteúdo proposta:** `HM_CONTENT_E1_20261117`  
**Versão de resultado proposta:** `HM_FREE_E1_20261117`

## 1. Premissas e precedência

Os Docs 01–07, 09, 10 e 12, os arquivos estruturados em `dados/` e a arquitetura do Doc 11 constituem o pacote de revisão. O Doc 08 é repertório ampliado do Mapa. O E1 consolida as decisões, sem substituir os registros oficiais. A matriz `curadoria_por_par_proposta.json` é uma proposta editorial explícita e não deve ser publicada antes da validação. Arquivos em `legado_nao_importar/` são somente referência histórica. A especificação antiga assumia PocketBase; inspeccionar a arquitetura que realmente está em execução no Cloud/Claude antes de escolher migrações. Não recriar nem trocar banco por conveniência. Se um dado estiver ausente ou contraditório, registrar e resolver antes de implementar; não inventar campos metodológicos.

## 2. Regras de negócio preservadas

O quiz continua com as 21 perguntas e 84 alternativas do Doc 03, perfil e evidence_tag por alternativa, +1 por resposta, identificação dos dois perfis por score e regra de confronto direto. A tag é registrada para histórico e análise do piloto, não usada no ranking editorial novo. A entrada para seleção gratuita é o Pair ID válido; os dados do usuário não comprovam as nove habilidades ou pré-requisitos técnicos. Não usar IA no cálculo, seleção ou montagem editorial gratuita. `quiz_version` representa perguntas/pontuação; `content_version` representa biblioteca; `result_version` representa estrutura e lógica de exibição. Não invalidar links anteriores ou recalcular resultados históricos. Em empate persistente, registrar empate técnico sem inventar dois perfis.

## 3. Identificadores e dados

IDs de perfil, pergunta, opção, par e combinação mantidos. `PAIR_*` é não ordenado, conforme Doc 04 (não gerar por alfabeto); `DOMINANTE_COMPLEMENTAR` é ordenado, conforme Doc 05. As 42 direções utilizam os mesmos 21 pares. As duas ordens de um par recebem as mesmas IDs de habilidades combinadas e rendas, porém mudam o texto direcional e a ordem dos blocos de perfil. IDs não são título nem posição. Separar versões de conteúdo em tabelas/registros com chave composta `(id, content_version)` ou snapshots equivalentes. Quando o banco não permitir coexistência, congelar/restaurar explicitamente os dados legados e adaptar o renderizador histórico antes de qualquer upsert. Na versão nova, não reutilizar a chave primária interna de um registro com outro significado.

### Estruturas lógicas (adaptar nomes físicos ao sistema atual)

| Entidade | Chave lógica / versão | Campos essenciais ou regra |
|---|---|---|
| profiles | code + content_version | dados do Doc 02, incluindo frases de identidade e definições curtas |
| quiz_questions | question_id + quiz_version | position, question_text, status (21 registros) |
| quiz_options | option_id + quiz_version | question_id, option_key, position, option_text, profile_code, evidence_tag, status (84) |
| profile_pairs | pair_id + content_version | profile_a, profile_b, title, meaning, interaction, value_points, natural_tension, status (21) |
| directional_interpretations | combination_id + content_version | pair_id, dominant_profile, secondary_profile, title, directional_summary, papel do complementar, características e tensão; exibir somente título e síntese no gratuito novo (42) |
| profile_skills | skill_id + content_version | primary_profile, name, description, evidence_tags, free_display, free_order, public_phrase (97; 21 selecionadas) |
| combined_skills | combined_skill_id + content_version | pair_id, profiles, name, description, evidence_tags, free_display, free_order, public_phrase, public_example (105; 63 selecionadas) |
| accessible_income_opportunities | opportunity_id + content_version | registro do Doc 12/JSON, com gate_conditions, anchor_skill_ids, support_skill_ids, related_skill_ids, compatible_pairs, family, execução, fricção, flexibilidade, modalidade, comprador, investimento, padronização e prioridade editorial (35) |
| free_pair_curations | pair_id + selection_version | 4 highlight_ids, 8 additional_ids, justificativas por IDs, status de aprovação; armazenar lista ordenada e versionada (21) |
| applications | application_id + versão | repertório legado/econômico de 96 itens do Doc 08; não selecionar no novo gratuito |
| directional_strengths | strength_id + versão | 126 registros legados, três por direção; não exibir na nova versão |
| quiz_sessions | session_id | quiz_version, timestamps, status, answer_count; fixar result_version pretendida no início se necessário |
| quiz_answers | session_id + question_id | selected_option_id, option_key, quiz_version, profile_code/evidence_tag resolvidos pelo servidor; 21 registros |
| quiz_results | result_id/session_id | quiz_version, result_version, content_version, selection_version, profile_scores, evidence_counts, dominant_profile, secondary_profile, pair_id, combination_id, technical_tie, IDs selecionados ordenados, snapshot público ou referências imutáveis, calculated_at |

O resultado novo preserva, no mínimo: selected_primary_skill_ids (3), selected_secondary_skill_ids (3), selected_combined_skill_ids (3), selected_opportunity_ids (12 na ordem), highlighted_opportunity_ids (4), e os textos/versão suficientes para reabrir a mesma entrega. Para resultados antigos, conservar `selected_skill_ids`, `selected_strength_ids`, `selected_application_ids` e seu renderer/versões (ou snapshot idêntico). Não reinterpretar IDs históricos pelo novo catálogo. Conteúdo do quiz resgatado também em `dados/quiz_preservado.json` para conferência de igualdade; não duplicar perguntas sem nova versão.

## 4. Seleção fixa das habilidades e interpretação

Para cada resultado não empatado, resolver pair_id por consulta ao Doc 04 e combination_id pela concatenação conforme Doc 05. Buscar o conteúdo direcional da versão. Selecionar exatamente 3 registros `free_display=true` por perfil, por free_order crescente; buscar 3 combinados do par da mesma forma. Se faltar qualquer campo, erro de integridade. Não utilizar evidence_count, sorteio, IA ou seleção dinâmica de habilidades. Os nomes/descrições canônicos vêm de 06 e 07. As frases públicas de Doc 06 e a copy dos 63 registros do Doc 07 foram incorporadas aos JSONs.

## 5. Seleção de renda extra — regra e proposta de curadoria

Manter 12 opções distintas em cada uma das 21 duplas, 4 destacadas pela aderência direta e 8 adicionais com vínculo à combinação e aos mecanismos de pelo menos um dos perfis. Cada vínculo está registrado por ID. Uma condição de acesso desconhecida não é "aprovada" nem "reprovada" pelo quiz: exibir mensagem condicional; no pago, avaliar elegibilidade individual. As 12 oportunidades de um par podem ser selecionadas previamente e versionadas (recomendado, porque as habilidades públicas são fixas). Isso reduz complexidade e garante repetibilidade; não exige algoritmo em runtime. A curadoria não pode ser preenchida por qualquer renda genérica.

A matriz de proposta fornecida calcula as relações pelos 9 IDs exibidos e ligações manuais do repertório ampliado, com as seguintes regras iniciais para conferência — os pesos exatos são uma decisão de implementação proposta, não calibração validada:

- candidatas: interseção da biblioteca da oportunidade (âncoras/apoios/relações ampliadas) com habilidades reais dos catálogos do par ou dos dois perfis. "Reais" significa cadastradas no catálogo, não confirmadas na pessoa;
- 4 destacadas: pelo menos uma âncora entre as 9 exibidas, ordenar priorizando vínculo direto e prioridade editorial; score de proposta: `3 × âncoras visíveis + 1 × apoios individuais visíveis + 2 × apoios combinados visíveis + min(1, relações ampliadas visíveis) + min(2, vínculos do repertório não exibido)`;
- ordenar pelo indicador de âncora direta, prioridade editorial normal antes da baixa, score decrescente, acessibilidade (barreiras de execução/comercial e flexibilidade) decrescente e opportunity_id como último desempate;
- acessibilidade de referência: execução baixa=2/média=1; fricção baixa=2/média=1/alta=0; flexibilidade alta=1, demais=0;
- preencher as outras 8 com candidatas elegíveis e distintas, buscando novas famílias até 5 representadas; limitar a 3 da mesma família. Sempre manter 4 âncoras diretas e 12 IDs; se não houver cobertura defensável, bloquear a nova versão e revisar a curadoria. RE006, RE010 e RE092 têm prioridade baixa por fricção de venda.

Na revisão atual, os JSONs confirmam cobertura estrutural mediante a associação ampliada proposta. Isso não prova qualidade comercial ou adequação individual. Conferir especialmente pares com menor aderência âncora (CMD+PIO, CMD+SOL, REA+CMD, PIO+SOL) e rejeitar vínculos apenas genéricos. Após aprovação, persistir o conjunto editorial ordenado por par como fonte de runtime; mudar seleção requer nova `selection_version`. Preservar a ordem da direção apenas nos blocos de perfil. Não misturar aplicação APP com renda RE nem usar os `evidence_tags` para completar a lista.

## 6. Montagem do resultado, interface e segurança

Usar exatamente o layout lógico e copy do Doc 09; a UI pode conservar estilos e componentes atuais. Em todos os 12 cards, apresentar condições em linguagem explícita, sem atribuir domínio de ferramentas. Quatro cards mais detalhados, oito compactos. A chamada para o Mapa deve apontar para o fluxo existente de interesse/venda; não publicar um checkout que prometa entrega paga ainda indisponível. Verificar também o e-mail/link de resultado, telas iniciais e quaisquer textos de ajuda que ainda prometam 3 aplicações ou 5 rendas. Manter segurança e privacidade do sistema; não confiar em meta-informações (score, tags, profile_code) fornecidas pelo navegador. Buscar a alternativa no catálogo e finalizar no servidor ou função de domínio controlada. Referências imutáveis ou snapshots devem incluir interpretação, nomes e frases, rendas, condições e CTA conforme a versão histórica. Salvar IDs e versões atomicamente com resultado. Usar links opacos e controle de acesso apropriado, nunca expor pontuações/dados pessoais desnecessariamente. Atualizar uma resposta sem duplicá-la. Mensagens de erro funcionais, sem inventar perfil.

## 7. Regras de cálculo a conservar

O texto abaixo retém as regras de pontuação, evidência, empate, par e direção da especificação anterior em substância. Em divergência de vínculo de alternativa, Doc 03 tem precedência (ex.: Q01_A é SOL, SOL_DIAGNOSIS). Não alterar o instrumento nessa migração.
### 7.1 Regra de pontuação

Cada alternativa escolhida adiciona exatamente:

`+1`

ao perfil vinculado àquela alternativa.

Não existem pesos diferentes entre perguntas na versão atual.

## Exemplo

Se a pessoa escolher:

`Q01_A`

o sistema registra:

- `profile_code = SOL`
- `evidence_tag = SOL_DIAGNOSIS`

e adiciona:

`SOL + 1`

---

### 7.2 Cálculo das evidências

Além da pontuação por perfil, o sistema deve contar quantas vezes cada `evidence_tag` foi selecionada.

Exemplo:

Se `EST_PRIORITY` apareceu em três respostas selecionadas:

`EST_PRIORITY = 3`

Essa contagem é preservada para análise do instrumento, auditoria e reprodução do resultado legado. Não altera a seleção editorial do resultado novo.

---

### 7.3 Identificação do dominante e complementar

Após 21 respostas:

1. somar os pontos de cada perfil;
2. ordenar pelos pontos;
3. resolver empates conforme a regra do item seguinte;
4. o primeiro perfil é o dominante;
5. o segundo é o complementar.

Não utilizar porcentagens para determinar dominante e complementar.

Percentuais podem ser calculados apenas para visualização futura, se necessário, mas não alteram a lógica do resultado.

---

### 7.4 Regra de desempate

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

### 7.5 Determinação do Pair ID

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

### 7.6 Determinação do Combination ID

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


## 8. Migração, importação e implantação segura

Primeiro mapear a implementação real: linguagem, estrutura, banco e schema, seeds, função de score, tratamento de empate, persistência, renderer, e-mails, rotas, versão do conteúdo e integrações de pagamento. Conservar componentes e fluxos úteis. Verificar a documentação legada somente para comportamento existente; aplicar precedência acima. Produzir plano de impacto, backup dos dados e repositório, branch de migração e teste local/staging antes de produção. Importação reproduzível por IDs e versões; nenhum seed deve reescrever registro histórico ou duplicar conteúdo ao ser repetido. Não apagar perguntas, evidências, aplicações, perfis, respostas, resultados, IDs desativados ou força/bloqueio. Se houver schema antigo com `status`, preservar a disponibilidade histórica e usar filtro de versão nova para o fluxo novo; não transformar arquivamento em perda de dados. Os aliases da migração 06 são relações curatoriais e não autorizam converter IDs históricos em novos. 

Para o novo fluxo: primeiro gerar/validar seeds dos dados; revisar a matriz editorial e marcar aprovada só depois de conferida; migrar/adicionar estrutura de versão, persistência e snapshot; implementar o renderer novo e adaptar e-mail; testar versões em paralelo; publicar apenas após critérios. Um rollback deve restaurar o renderer e a versão anterior sem perder as respostas novas. O banco de produção só pode ser modificado após backup, teste e autorização explícita.

## 9. Testes obrigatórios

- Conteúdo: perfis=7, pares=21, direções=42 únicas; 97 habilidades de perfil; 105 combinadas (5 por par); 21 habilidades de perfil selecionadas (3 por perfil) e 63 combinadas (3 por par); 35 rendas gratuitas únicas; IDs e relações válidos; `free_order` contíguo. 96 aplicações e 126 forças antigas preservadas no acervo. Todo texto obrigatório presente nos itens selecionados. Validar as 21 perguntas e 84 alternativas, uma A, B, C e D por pergunta; cada perfil 12 ocorrências, 3 em cada posição; 28 tags oficiais (3 ocorrências cada, conforme design); cada par se confronta 6 vezes. Se a fonte real divergir, registrar e revisar sem editar silenciosamente.
- Cálculo: mesma sequência de respostas → mesmos scores, tags, empate ou IDs; soma=21; trocar resposta atualiza apenas dependentes; ausência de aleatoriedade; resolver empates e empate triplo relevante conforme o Doc 03; recusar alternativa de outra pergunta; servidor valida vínculo e versão.
- Novo fluxo: todos os 21 pares e suas 42 direções devolvem 3+3+3 habilidades e 4+8 rendas; nessas duas direções, mesmas IDs de renda e combinadas; texto direcional distinto, duas ordens de perfil; condição presente onde exigida; sem mais de 3 por família; >=5 famílias; 4 primeiras têm âncora da seleção visível; checar relevância semântica de cada associação. Não inferir competências não avaliadas. Se falhar, bloquear publicação em vez de completar artificialmente. Não usar gerador de IA em runtime.
- Migração/versionamento: validar seed duas vezes sem duplicatas; confirmar que a versão original de cada resultado e link antigo abre com os mesmos textos e IDs, inclusive os históricos de empate e e-mails; não recalcular nem reescrever conteúdo anterior. Verificar resultado novo em desktop e mobile, e-mail, sessão incompleta e recuperação, estados de falha. Comparar ao menos EST_CRI, CRI_EST e CMD_PIO com a matriz. Verificar acessibilidade e desempenho. Testar rollback e segurança antes da publicação.

## 10. Escopo excluído nesta migração

O Mapa pago será especificado em documento próprio. Não implementar o diagnóstico, ranking, geração de mapa, evidência dinâmica de mercado, pagamentos novos nem Sprints apenas com o Doc 11. A arquitetura de 21 possibilidades (5+5+11) orienta futuras decisões, mas não fornece o instrumento e as regras de orquestração necessários. Preservar o fluxo já existente, registrando inconsistências sem criar promessas não suportadas. Não usar a API/infraestrutura de outra arquitetura sem auditoria do sistema atual.
