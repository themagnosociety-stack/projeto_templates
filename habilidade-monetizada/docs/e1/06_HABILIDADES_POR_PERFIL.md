# Habilidade Monetizada — 06. Habilidades por Perfil

**Documento:** `06_HABILIDADES_POR_PERFIL.md`  
**Status:** biblioteca consolidada; IDs e copy individual normalizados nesta revisão  
**Versão de conteúdo:** `HM_CONTENT_E1_20261117`  
**Total:** 97 habilidades; 21 selecionadas para o gratuito.

## 1. Função, identificação e escopo

As habilidades são capacidades associadas aos mecanismos dos perfis; não são profissões nem confirmação de domínio. A coluna `free_order` determina 3 habilidades fixas por perfil no gratuito. O restante é repertório para investigação paga, e as selecionadas também podem ser aprofundadas no Mapa. `evidence_tags` preservam vínculos legados semanticamente equivalentes, úteis para análise; não rankeiam o resultado gratuito. IDs semanticamente equivalentes foram preservados quando encontrados no Doc 06 anterior; IDs novos não substituem significados antigos. Consultar a tabela de migração em `dados/migracao_ids_habilidades.csv`. As definições provêm do Doc 06 revisado; as frases públicas são normalizações editoriais propostas a partir das definições e escolhas aprovadas.
# 2. Estrategista (`EST`)


## EST.01 Priorização

**skill_id:** `EST_PRIORIZACAO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_PRIORITY`  
**free_display:** `false`  
**free_order:** `null`

Identificar o que precisa de atenção primeiro entre várias demandas ou possibilidades.


## EST.02 Planejamento

**skill_id:** `EST_PLANEJAMENTO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_DIRECTION`, `EST_PRIORITY`  
**free_display:** `true`  
**free_order:** `2`

Organizar o caminho, as etapas e os recursos antes de começar.

**Frase pública:** Organizar o caminho, as etapas e os recursos antes de começar.


## EST.03 Pesquisa

**skill_id:** `EST_PESQUISA_APLICADA`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_CAUSALITY`, `EST_DIRECTION`  
**free_display:** `true`  
**free_order:** `1`

Buscar as informações certas para compreender melhor uma situação ou tomar uma decisão.

**Frase pública:** Buscar as informações certas para entender uma situação ou tomar uma decisão.


## EST.04 Síntese

**skill_id:** `EST_SINTESE`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_CAUSALITY`, `EST_PRIORITY`  
**free_display:** `false`  
**free_order:** `null`

Resumir muita informação no que realmente importa.


## EST.05 Organização de informações

**skill_id:** `EST_ORG_INFO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_CAUSALITY`  
**free_display:** `true`  
**free_order:** `3`

Estruturar dados e ideias de forma clara, lógica e utilizável.

**Frase pública:** Arrumar informações de um jeito que fique fácil de encontrar e usar.


## EST.06 Comparação de opções

**skill_id:** `EST_COMPARACAO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_DIRECTION`  
**free_display:** `false`  
**free_order:** `null`

Analisar alternativas lado a lado para escolher melhor.


## EST.07 Identificação de padrões

**skill_id:** `EST_PADROES`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_CAUSALITY`  
**free_display:** `false`  
**free_order:** `null`

Perceber relações, repetições e tendências que não estão óbvias.


## EST.08 Análise de causas

**skill_id:** `EST_CAUSA_EFEITO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_CAUSALITY`, `EST_ANTICIPATION`  
**free_display:** `false`  
**free_order:** `null`

Entender o que está provocando determinado resultado ou problema.


## EST.09 Antecipação de riscos

**skill_id:** `EST_AVALIACAO_RISCO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_ANTICIPATION`  
**free_display:** `false`  
**free_order:** `null`

Perceber o que pode dar errado antes de tomar uma decisão.


## EST.10 Diagnóstico de problemas

**skill_id:** `EST_DIAGNOSTICO_PROBLEMAS`  
**primary_profile:** `EST`  
**evidence_tags:** não atribuídas nesta revisão  
**free_display:** `false`  
**free_order:** `null`

Entender onde está o problema antes de partir para uma solução.


## EST.11 Mapeamento de processos

**skill_id:** `EST_MAPEAMENTO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_CAUSALITY`, `EST_DIRECTION`  
**free_display:** `false`  
**free_order:** `null`

Visualizar como etapas, pessoas, recursos e tarefas se conectam.


## EST.12 Tomada de decisão

**skill_id:** `EST_TOMADA_DECISAO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_PRIORITY`, `EST_DIRECTION`  
**free_display:** `false`  
**free_order:** `null`

Escolher um caminho com base nas informações disponíveis.


## EST.13 Organização de recursos

**skill_id:** `EST_ALOCACAO_RECURSOS`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_PRIORITY`  
**free_display:** `false`  
**free_order:** `null`

Decidir como usar melhor tempo, dinheiro, pessoas ou materiais.


## EST.14 Direcionamento

**skill_id:** `EST_DIRECIONAMENTO`  
**primary_profile:** `EST`  
**evidence_tags:** `EST_DIRECTION`, `EST_PRIORITY`  
**free_display:** `false`  
**free_order:** `null`

Transformar análise em uma orientação clara sobre o que fazer.


# 3. Criador (`CRI`)


## CRI.01 Criação de conceitos

**skill_id:** `CRI_CONCEITUACAO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_FORM`, `CRI_IDENTITY`  
**free_display:** `true`  
**free_order:** `1`

Transformar uma ideia solta em uma proposta com lógica e identidade.

**Frase pública:** Transformar uma ideia solta em uma proposta clara, com identidade.


## CRI.02 Combinação de elementos

**skill_id:** `CRI_COMBINACAO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_RECOMBINATION`  
**free_display:** `false`  
**free_order:** `null`

Juntar ideias, referências, materiais ou formatos de um jeito novo e coerente.


## CRI.03 Criação de identidade

**skill_id:** `CRI_IDENTIDADE`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_IDENTITY`  
**free_display:** `false`  
**free_order:** `null`

Definir características que fazem algo ser reconhecido e ter personalidade própria.


## CRI.04 Personalização

**skill_id:** `CRI_PERSONALIZACAO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_IDENTITY`, `CRI_REFINEMENT`  
**free_display:** `true`  
**free_order:** `2`

Adaptar algo para uma pessoa, público, contexto ou necessidade específica.

**Frase pública:** Adaptar algo às necessidades e preferências de uma pessoa.


## CRI.05 Composição

**skill_id:** `CRI_COMPOSICAO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_FORM`  
**free_display:** `true`  
**free_order:** `3`

Organizar elementos visuais, textuais, materiais ou sensoriais para funcionarem bem juntos.

**Frase pública:** Juntar elementos, como imagens, textos e materiais, de um jeito que funcione bem.


## CRI.06 Curadoria

**skill_id:** `CRI_CURADORIA`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_RECOMBINATION`, `CRI_IDENTITY`  
**free_display:** `false`  
**free_order:** `null`

Escolher, entre várias opções, aquilo que melhor combina com uma intenção.


## CRI.07 Refinamento

**skill_id:** `CRI_REFINAMENTO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_REFINEMENT`  
**free_display:** `false`  
**free_order:** `null`

Perceber detalhes e melhorar forma, acabamento ou apresentação.


## CRI.08 Criação de experiências

**skill_id:** `CRI_EXPERIENCIA`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_FORM`, `CRI_IDENTITY`  
**free_display:** `false`  
**free_order:** `null`

Pensar nos detalhes que fazem uma interação ter uma sensação própria.


## CRI.09 Construção narrativa

**skill_id:** `CRI_NARRATIVA`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_FORM`, `CRI_IDENTITY`  
**free_display:** `false`  
**free_order:** `null`

Organizar ideias em uma sequência que tenha ritmo, sentido e identidade.


## CRI.10 Improvisação criativa

**skill_id:** `CRI_IMPROV_CRIATIVA`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_RECOMBINATION`  
**free_display:** `false`  
**free_order:** `null`

Encontrar uma saída usando os recursos disponíveis quando o plano original não funciona.


## CRI.11 Transformação de materiais

**skill_id:** `CRI_TRANSFORMACAO_MATERIAL`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_RECOMBINATION`, `CRI_FORM`  
**free_display:** `false`  
**free_order:** `null`

Imaginar novos usos, combinações ou formas para materiais e recursos existentes.


## CRI.12 Desenvolvimento de produtos

**skill_id:** `CRI_DESENV_PRODUTO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_FORM`, `CRI_IDENTITY`  
**free_display:** `false`  
**free_order:** `null`

Transformar uma ideia em algo com formato, características e apresentação definidos.


## CRI.13 Diferenciação

**skill_id:** `CRI_DIFERENCIACAO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_IDENTITY`  
**free_display:** `false`  
**free_order:** `null`

Perceber o que pode fazer algo deixar de parecer genérico.


## CRI.14 Visualização de possibilidades

**skill_id:** `CRI_VISUALIZACAO`  
**primary_profile:** `CRI`  
**evidence_tags:** `CRI_FORM`  
**free_display:** `false`  
**free_order:** `null`

Imaginar diferentes formas que uma ideia, objeto, ambiente ou experiência pode assumir.


# 4. Realizador (`REA`)


## REA.01 Iniciação

**skill_id:** `REA_INICIACAO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_INITIATION`  
**free_display:** `false`  
**free_order:** `null`

Começar uma tarefa ou projeto sem depender de condições perfeitas.


## REA.02 Organização de tarefas

**skill_id:** `REA_ORGANIZACAO_TAREFAS`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_SEQUENCE`  
**free_display:** `true`  
**free_order:** `1`

Transformar o que precisa ser feito em ações claras e executáveis.

**Frase pública:** Transformar o que precisa ser feito em ações claras, na ordem necessária.


## REA.03 Sequenciamento de execução

**skill_id:** `REA_SEQUENCIAMENTO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_SEQUENCE`  
**free_display:** `false`  
**free_order:** `null`

Colocar as ações na ordem prática necessária para concluir.


## REA.04 Produção consistente

**skill_id:** `REA_PRODUCAO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_SEQUENCE`, `REA_PROGRESS`  
**free_display:** `true`  
**free_order:** `2`

Repetir uma execução de forma estável, mantendo ritmo e padrão.

**Frase pública:** Repetir um trabalho mantendo qualidade e ritmo.


## REA.05 Gestão de pendências

**skill_id:** `REA_GESTAO_PENDENCIAS`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_PROGRESS`, `REA_CLOSURE`  
**free_display:** `false`  
**free_order:** `null`

Acompanhar o que ficou aberto até resolver ou concluir.


## REA.06 Finalização

**skill_id:** `REA_FINALIZACAO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_CLOSURE`  
**free_display:** `false`  
**free_order:** `null`

Levar uma tarefa ou projeto até um ponto claro de conclusão.


## REA.07 Execução sob prazo

**skill_id:** `REA_EXECUCAO_PRAZO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_PROGRESS`, `REA_CLOSURE`  
**free_display:** `true`  
**free_order:** `3`

Concentrar esforço no necessário quando existe limite de tempo.

**Frase pública:** Concentrar esforço no que precisa ficar pronto dentro de um prazo.


## REA.08 Simplificação prática

**skill_id:** `REA_SIMPLIFICACAO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_PROGRESS`  
**free_display:** `false`  
**free_order:** `null`

Reduzir complexidade quando isso ajuda a fazer o trabalho andar.


## REA.09 Priorização prática

**skill_id:** `REA_PRIORIZACAO_PRATICA`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_PROGRESS`  
**free_display:** `false`  
**free_order:** `null`

Decidir rapidamente o que precisa ser feito primeiro para manter o andamento.


## REA.10 Acompanhamento de progresso

**skill_id:** `REA_ACOMPANHAMENTO`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_PROGRESS`  
**free_display:** `false`  
**free_order:** `null`

Perceber o que já foi feito, o que falta e onde ajustar o ritmo.


## REA.11 Execução com recursos disponíveis

**skill_id:** `REA_EXECUCAO_RECURSOS`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_INITIATION`, `REA_PROGRESS`  
**free_display:** `false`  
**free_order:** `null`

Fazer avançar usando o que já existe, sem esperar estrutura ideal.


## REA.12 Gestão de entregas recorrentes

**skill_id:** `REA_ENTREGA_RECORRENTE`  
**primary_profile:** `REA`  
**evidence_tags:** `REA_SEQUENCE`, `REA_CLOSURE`  
**free_display:** `false`  
**free_order:** `null`

Manter atividades repetidas acontecendo sem perder prazo ou padrão.


# 5. Comunicador (`COM`)


## COM.01 Explicação

**skill_id:** `COM_EXPLICACAO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_TRANSLATION`  
**free_display:** `true`  
**free_order:** `1`

Tornar uma informação mais fácil de entender.

**Frase pública:** Explicar uma informação de um jeito que a outra pessoa consiga entender.


## COM.02 Escuta ativa

**skill_id:** `COM_ESCUTA`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_RECEPTOR`, `COM_CONNECTION`  
**free_display:** `true`  
**free_order:** `2`

Captar dúvidas, necessidades e sinais importantes durante uma conversa.

**Frase pública:** Prestar atenção ao que a pessoa diz para perceber dúvidas e necessidades.


## COM.03 Adaptação de linguagem

**skill_id:** `COM_ADAPTACAO_LING`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_RECEPTOR`, `COM_TRANSLATION`  
**free_display:** `false`  
**free_order:** `null`

Ajustar a forma de falar ou escrever conforme a pessoa e o contexto.


## COM.04 Síntese para o receptor

**skill_id:** `COM_SINTESE_RECEPTOR`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_TRANSLATION`, `COM_RECEPTOR`  
**free_display:** `false`  
**free_order:** `null`

Selecionar o que a outra pessoa realmente precisa entender.


## COM.05 Formulação de perguntas

**skill_id:** `COM_PERGUNTAS`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_RECEPTOR`, `COM_CONNECTION`  
**free_display:** `false`  
**free_order:** `null`

Fazer perguntas que ajudam a descobrir necessidades, dúvidas ou objeções.


## COM.06 Alinhamento de expectativas

**skill_id:** `COM_ALINHAMENTO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_ALIGNMENT`  
**free_display:** `false`  
**free_order:** `null`

Esclarecer o que cada pessoa entendeu, espera ou precisa antes de avançar.


## COM.07 Mediação

**skill_id:** `COM_MEDIAÇÃO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_CONNECTION`, `COM_ALIGNMENT`  
**free_display:** `false`  
**free_order:** `null`

Ajudar pessoas com pontos de vista diferentes a chegar a um entendimento.


## COM.08 Negociação

**skill_id:** `COM_NEGOCIACAO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_RECEPTOR`, `COM_ALIGNMENT`  
**free_display:** `false`  
**free_order:** `null`

Construir acordos considerando interesses, objeções e limites.


## COM.09 Persuasão

**skill_id:** `COM_PERSUASAO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_RECEPTOR`, `COM_ALIGNMENT`  
**free_display:** `false`  
**free_order:** `null`

Apresentar razões e benefícios de uma forma que aumente a chance de adesão.


## COM.10 Apresentação oral

**skill_id:** `COM_APRESENTACAO_ORAL`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_TRANSLATION`, `COM_ALIGNMENT`  
**free_display:** `false`  
**free_order:** `null`

Organizar e transmitir uma ideia de forma clara para outras pessoas.


## COM.11 Dar feedback

**skill_id:** `COM_FEEDBACK`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_TRANSLATION`, `COM_CONNECTION`  
**free_display:** `false`  
**free_order:** `null`

Comunicar observações e orientações de forma clara e útil.


## COM.12 Facilitação de conversa

**skill_id:** `COM_FACILITACAO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_CONNECTION`, `COM_ALIGNMENT`  
**free_display:** `false`  
**free_order:** `null`

Conduzir uma conversa para que as pessoas consigam participar e avançar.


## COM.13 Construção de relacionamento

**skill_id:** `COM_RELACIONAMENTO`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_CONNECTION`  
**free_display:** `false`  
**free_order:** `null`

Manter interações de forma consistente e criar confiança.


## COM.14 Comunicação escrita clara

**skill_id:** `COM_COMUNICACAO_ESCRITA`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_TRANSLATION`, `COM_RECEPTOR`  
**free_display:** `true`  
**free_order:** `3`

Escrever mensagens de forma objetiva e fácil de entender.

**Frase pública:** Escrever mensagens que sejam fáceis de entender.


## COM.15 Identificação de objeções

**skill_id:** `COM_IDENT_OBJECÕES`  
**primary_profile:** `COM`  
**evidence_tags:** `COM_RECEPTOR`  
**free_display:** `false`  
**free_order:** `null`

Perceber dúvidas ou resistências que dificultam uma decisão.


# 6. Comandante (`CMD`)


## CMD.01 Delegação

**skill_id:** `CMD_DELEGACAO`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DISTRIBUTION`  
**free_display:** `false`  
**free_order:** `null`

Distribuir responsabilidades de acordo com a necessidade e com quem pode executar.


## CMD.02 Definição de responsáveis

**skill_id:** `CMD_ATRIB_RESP`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_RESPONSIBILITY`  
**free_display:** `false`  
**free_order:** `null`

Garantir que cada demanda importante tenha alguém claramente responsável.


## CMD.03 Coordenação de tarefas

**skill_id:** `CMD_COORD_TAREFAS`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DISTRIBUTION`, `CMD_MOBILIZATION`  
**free_display:** `true`  
**free_order:** `1`

Organizar atividades de várias pessoas para que funcionem em conjunto.

**Frase pública:** Organizar tarefas de várias pessoas para que tudo funcione em conjunto.


## CMD.04 Tomada de decisão

**skill_id:** `CMD_DECISAO`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DECISION`  
**free_display:** `false`  
**free_order:** `null`

Fechar escolhas quando a indefinição está impedindo o grupo de avançar.


## CMD.05 Mobilização

**skill_id:** `CMD_MOBILIZACAO`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_MOBILIZATION`  
**free_display:** `false`  
**free_order:** `null`

Colocar pessoas em movimento em direção a um objetivo comum.


## CMD.06 Distribuição de recursos

**skill_id:** `CMD_ALOC_RECURSOS`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DISTRIBUTION`, `CMD_DECISION`  
**free_display:** `false`  
**free_order:** `null`

Decidir como usar pessoas, tempo, dinheiro ou materiais entre diferentes demandas.


## CMD.07 Acompanhamento de responsabilidades

**skill_id:** `CMD_ACOMP_RESP`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `CMD_MOBILIZATION`  
**free_display:** `true`  
**free_order:** `2`

Verificar se cada pessoa está avançando no que ficou sob sua responsabilidade.

**Frase pública:** Acompanhar se cada pessoa está fazendo o que ficou sob sua responsabilidade.


## CMD.08 Organização de equipe

**skill_id:** `CMD_ORG_EQUIPE`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DISTRIBUTION`  
**free_display:** `false`  
**free_order:** `null`

Estruturar papéis e funções para que o trabalho coletivo fique mais claro.


## CMD.09 Definição de prioridades do grupo

**skill_id:** `CMD_PRIORIDADE_COLETIVA`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DECISION`, `CMD_MOBILIZATION`  
**free_display:** `false`  
**free_order:** `null`

Ajudar várias pessoas a concentrar esforço no que precisa ser resolvido primeiro.


## CMD.10 Fechamento de acordos

**skill_id:** `CMD_FECHAMENTO_ACORDOS`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DECISION`, `CMD_RESPONSIBILITY`  
**free_display:** `false`  
**free_order:** `null`

Transformar discussões em decisões claras, responsabilidades e próximos passos.


## CMD.11 Coordenação de imprevistos

**skill_id:** `CMD_RESPOSTA_IMPREV`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DECISION`, `CMD_MOBILIZATION`  
**free_display:** `false`  
**free_order:** `null`

Reorganizar pessoas e recursos quando algo muda no meio da execução.


## CMD.12 Condução de reuniões

**skill_id:** `CMD_CONDUCAO_REUNIAO`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_DECISION`, `CMD_RESPONSIBILITY`  
**free_display:** `true`  
**free_order:** `3`

Conduzir uma conversa coletiva até chegar a decisões e próximos passos.

**Frase pública:** Conduzir uma conversa em grupo para chegar a decisões e próximos passos.


## CMD.13 Supervisão

**skill_id:** `CMD_SUPERVISAO`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `CMD_MOBILIZATION`  
**free_display:** `false`  
**free_order:** `null`

Acompanhar diferentes frentes de trabalho sem perder a visão do conjunto.


## CMD.14 Coordenação de atividades simultâneas

**skill_id:** `CMD_COORD_EVENTO`  
**primary_profile:** `CMD`  
**evidence_tags:** `CMD_MOBILIZATION`, `CMD_DISTRIBUTION`  
**free_display:** `false`  
**free_order:** `null`

Organizar várias frentes que precisam acontecer ao mesmo tempo.


# 7. Pioneiro (`PIO`)


## PIO.01 Exploração de possibilidades

**skill_id:** `PIO_EXPLORACAO`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPLORATION`  
**free_display:** `false`  
**free_order:** `null`

Investigar caminhos que ainda não foram testados.


## PIO.02 Experimentação

**skill_id:** `PIO_EXPERIMENTACAO`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPERIMENTATION`  
**free_display:** `true`  
**free_order:** `2`

Testar uma possibilidade em pequena escala para aprender com o resultado.

**Frase pública:** Testar uma possibilidade em pequena escala e aprender com o resultado.


## PIO.03 Adaptação de rota

**skill_id:** `PIO_ADAPTACAO`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_ALTERNATIVES`, `PIO_UNCERTAINTY`  
**free_display:** `true`  
**free_order:** `3`

Mudar o caminho quando novas informações mostram que o plano inicial não funciona bem.

**Frase pública:** Mudar o caminho quando as informações mostram que o plano inicial precisa de ajuste.


## PIO.04 Improvisação

**skill_id:** `PIO_IMPROVISACAO`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_ALTERNATIVES`  
**free_display:** `false`  
**free_order:** `null`

Encontrar uma saída usando os recursos disponíveis no momento.


## PIO.05 Identificação de oportunidades

**skill_id:** `PIO_DESC_OPORT`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPLORATION`  
**free_display:** `true`  
**free_order:** `1`

Perceber possibilidades de ação, uso ou negócio que ainda não foram exploradas.

**Frase pública:** Perceber possibilidades de ação, uso ou negócio que ainda não foram exploradas.


## PIO.06 Abertura de caminhos

**skill_id:** `PIO_ABERTURA_CAMINHOS`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_ALTERNATIVES`  
**free_display:** `false`  
**free_order:** `null`

Criar alternativas quando as opções existentes parecem limitadas.


## PIO.07 Aprendizagem pela prática

**skill_id:** `PIO_APREND_PRATICA`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPERIMENTATION`  
**free_display:** `false`  
**free_order:** `null`

Aprender fazendo, observando o resultado e ajustando.


## PIO.08 Navegação em incerteza

**skill_id:** `PIO_NAVEG_INCERTEZA`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_UNCERTAINTY`  
**free_display:** `false`  
**free_order:** `null`

Continuar agindo mesmo quando ainda não existe uma resposta clara.


## PIO.09 Prototipagem

**skill_id:** `PIO_PROTOTIPAGEM`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPERIMENTATION`  
**free_display:** `false`  
**free_order:** `null`

Criar uma primeira versão simples para testar antes de desenvolver algo por completo.


## PIO.10 Descoberta de novos usos

**skill_id:** `PIO_DESCOBERTA_USO`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPLORATION`, `PIO_ALTERNATIVES`  
**free_display:** `false`  
**free_order:** `null`

Perceber novas formas de usar conhecimentos, materiais ou recursos já existentes.


## PIO.11 Validação prática

**skill_id:** `PIO_VALIDACAO_PRATICA`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPERIMENTATION`  
**free_display:** `false`  
**free_order:** `null`

Testar uma ideia no mundo real para ver se ela funciona.


## PIO.12 Entrada em contextos novos

**skill_id:** `PIO_ENTRADA_CONTEXTO`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_UNCERTAINTY`  
**free_display:** `false`  
**free_order:** `null`

Aprender rapidamente o suficiente para começar a atuar em uma situação pouco familiar.


## PIO.13 Teste de aceitação

**skill_id:** `PIO_EXPERIMENTO_COMERCIAL`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_EXPERIMENTATION`, `PIO_EXPLORATION`  
**free_display:** `false`  
**free_order:** `null`

Testar uma oferta, formato, preço ou ideia em pequena escala para observar a reação real.


## PIO.14 Criação de rotas alternativas

**skill_id:** `PIO_ROTAS_ALTERN`  
**primary_profile:** `PIO`  
**evidence_tags:** `PIO_ALTERNATIVES`  
**free_display:** `false`  
**free_order:** `null`

Encontrar outro caminho quando o procedimento usual está bloqueado.


# 8. Solucionador (`SOL`)


## SOL.01 Identificação de gargalos

**skill_id:** `SOL_IDENT_GARGALO`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_BOTTLENECK`  
**free_display:** `false`  
**free_order:** `null`

Encontrar o ponto específico que está travando um processo ou resultado.


## SOL.02 Diagnóstico

**skill_id:** `SOL_DIAGNOSTICO`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`  
**free_display:** `true`  
**free_order:** `1`

Investigar sinais e sintomas até entender o que está causando o problema.

**Frase pública:** Investigar o que está acontecendo para descobrir a causa de um problema.


## SOL.03 Análise de causa raiz

**skill_id:** `SOL_CAUSA_RAIZ`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`  
**free_display:** `false`  
**free_order:** `null`

Descobrir por que um problema continua acontecendo ou volta a acontecer.


## SOL.04 Teste de hipóteses

**skill_id:** `SOL_TESTE_HIPOTESES`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_TESTING`  
**free_display:** `false`  
**free_order:** `null`

Testar possíveis causas para descobrir qual delas realmente explica o problema.


## SOL.05 Reparo

**skill_id:** `SOL_REPARO`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_RESTORATION`  
**free_display:** `false`  
**free_order:** `null`

Corrigir uma falha concreta para recuperar o funcionamento.


## SOL.06 Adaptação funcional

**skill_id:** `SOL_ADAPT_FUNCIONAL`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_RESTORATION`  
**free_display:** `false`  
**free_order:** `null`

Ajustar recursos, etapas ou configurações para fazer algo funcionar dentro das condições disponíveis.


## SOL.07 Melhoria de processo

**skill_id:** `SOL_MELHORIA_PROCESSO`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `SOL_RESTORATION`  
**free_display:** `true`  
**free_order:** `2`

Mudar etapas ou procedimentos para reduzir falhas, desperdício ou retrabalho.

**Frase pública:** Mudar o jeito de fazer uma tarefa para reduzir erros e retrabalho.


## SOL.08 Prevenção de falhas

**skill_id:** `SOL_PREVENCAO_FALHAS`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`  
**free_display:** `false`  
**free_order:** `null`

Perceber pontos de risco e corrigir antes que o problema aconteça.


## SOL.09 Verificação de funcionamento

**skill_id:** `SOL_VERIFICACAO`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_TESTING`, `SOL_RESTORATION`  
**free_display:** `false`  
**free_order:** `null`

Testar se a solução realmente resolveu o problema.


## SOL.10 Manutenção

**skill_id:** `SOL_MANUTENCAO`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_RESTORATION`  
**free_display:** `false`  
**free_order:** `null`

Fazer ajustes periódicos para evitar que o funcionamento se deteriore.


## SOL.11 Priorização de problemas

**skill_id:** `SOL_PRIOR_PROBLEMAS`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_BOTTLENECK`  
**free_display:** `false`  
**free_order:** `null`

Decidir qual falha precisa ser resolvida primeiro.


## SOL.12 Comparação de soluções

**skill_id:** `SOL_COMPARACAO_SOL`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_TESTING`  
**free_display:** `false`  
**free_order:** `null`

Testar ou comparar alternativas para descobrir qual funciona melhor.


## SOL.13 Documentação de solução

**skill_id:** `SOL_DOCUMENTACAO_SOL`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `SOL_RESTORATION`  
**free_display:** `false`  
**free_order:** `null`

Registrar o problema e como ele foi resolvido para facilitar futuras correções.


## SOL.14 Otimização

**skill_id:** `SOL_OTIMIZACAO_FUNC`  
**primary_profile:** `SOL`  
**evidence_tags:** `SOL_RESTORATION`, `SOL_TESTING`  
**free_display:** `true`  
**free_order:** `3`

Melhorar eficiência ou confiabilidade depois que algo já está funcionando.

**Frase pública:** Melhorar a eficiência ou confiabilidade de algo que já funciona.
