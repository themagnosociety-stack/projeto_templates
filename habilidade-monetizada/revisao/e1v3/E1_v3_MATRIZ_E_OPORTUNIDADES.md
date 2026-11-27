# Habilidade Monetizada — E1 v3: biblioteca ampliada e nova matriz de rendas

**Status:** aprovada por você em 25/11/2026 e congelada para a implementação. Nada foi implementado nem alterado em produção.
**Versões congeladas:** conteúdo `HM_CONTENT_E1_V3` · seleção `HM_SELECTION_E1_V3`.

---

## 1. Resumo

- **Biblioteca ativa do gratuito:** 48 rendas: as 35 anteriores e 13 novas, todas aprovadas (RE107, RE108 e RE109 aprovadas em 25/11). Todas têm evidência classificada (demanda, contratação, riscos ou lacuna) e estimativa editorial separada.
- **Movidas para o pago:** 2 (Atendimento ao cliente por WhatsApp e chat para lojas online `RE101`, Prospecção e agendamento de reuniões para pequenas empresas `RE102`), seção 3.2.
- **Matriz:** 250 das 252 posições preenchidas e validadas. 20 pares com 12 rendas.
  - **Comandante + Pioneiro** fica com 4 destaques + 6 adicionais = 10, por decisão sua de 25/11: nenhuma outra oportunidade passou no critério. As 2 posições ficam vazias de propósito, sem preenchimento artificial.
- **Destaques:** todos têm âncora entre as 9 habilidades exibidas e cobrem os dois perfis do par.
- **Adicionais:** todos têm vínculo concreto, com justificativa escrita, nas bibliotecas integrais dos dois perfis ou da combinação.
- **Repetição:** a renda mais frequente aparece em 10 dos 21 pares; a maior sobreposição entre dois pares é de 9 de 12 rendas.
- **Vínculos:** todos por ID, e nenhum aponta para habilidade legada. A validação automática terminou **sem erros** (seção 11).
- **Contagens:** habilidades de perfil com 97 ativas + 44 legadas; combinadas com 105 ativas + 1 legada (`CS_COM_SOL_03`). `EST_DIAGNOSTICO_PROBLEMAS` está ativa.

---

## 2. Decisões editoriais já aplicadas na base de trabalho

| Item | Antes | Agora |
|---|---|---|
| Frase de Otimização (`SOL_OTIMIZACAO_FUNC`) | Melhorar a eficiência ou confiabilidade de algo que já funciona. | Fazer algo que já funciona ficar mais rápido, mais simples ou com menos falhas. |
| Frase de Identificação de oportunidades (`PIO_DESC_OPORT`) | Perceber possibilidades de ação, uso ou negócio que ainda não foram exploradas. | Perceber possibilidades de ganhar dinheiro ou gerar valor que ainda não foram aproveitadas. |
| Definição de Síntese para decisão (`CS_EST_COM_03`) | Selecionar as informações mais importantes considerando o tema e quem vai recebê-las. | Selecionar e organizar as informações que alguém precisa para tomar uma decisão, deixando claro o que pesa a favor e contra cada opção. |
| `CS_COM_SOL_06` | — | "Investigação por perguntas e testes": exibida em COM+SOL (ordem 1), com a frase e o exemplo do pacote |
| `CS_COM_SOL_03` | Investigação por perguntas e testes | Volta ao texto original, "Atendimento técnico ou funcional", como **legado**, preservado para histórico |
| Condições públicas | Texto interno misturado | Frase pública + "limite do serviço" interno, para todas as rendas (seção 8) |

Os destaques mostram apenas os nomes oficiais das habilidades exibidas que a renda usa diretamente (campo `highlight_skill_names`).

---

## 3. Novas oportunidades

Duas barreiras, avaliadas separadamente (estimativa editorial, não medição):
- **Execução:** dificuldade de fazer bem o trabalho.
- **Comercial:** dificuldade de conseguir clientes e fechar.

Também avalio a facilidade dos primeiros compradores, o investimento, a confiança exigida do cliente e quanto dá para conciliar com a rotina.

### 3.1 Aprovadas por você

#### Assessoria no dia de festas e casamentos `[RE085]`

- **O que entrega:** Coordenação de fornecedores, horários e imprevistos no dia do evento, a partir de um cronograma combinado.
- **Para quem:** Noivos e famílias com festas maiores; assessorias que precisam de reforço.
- **Pedido típico:** "Quero alguém que cuide de tudo no dia do casamento, para eu não me preocupar."
- **Por que alguém paga:** Os donos da festa querem aproveitar o dia sem resolver problemas.
- **Onde encontrar clientes:** Assessorias e cerimoniais que precisam de reforço, buffets, indicação, grupos de noivas.
- **Barreira de execução:** média · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** alta
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** baixa · **Modalidade:** presencial · **Família:** `eventos`
- **Condição pública:** Essa possibilidade faz mais sentido se você já tem disponibilidade em fins de semana e alguma experiência com eventos.
- **Limite do serviço (interno):** Não assumir planejamento completo nem contratação de fornecedores sem experiência e acordo escrito.
- **Habilidades:**
  - âncora: Coordenação de tarefas `CMD_COORD_TAREFAS` — coordenar fornecedores e equipe no dia
  - âncora: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — conferir se cada fornecedor cumpriu o combinado
  - âncora: Coordenação de atividades simultâneas `CMD_COORD_EVENTO` — cuidar de várias frentes ao mesmo tempo
  - âncora: Coordenação de imprevistos `CMD_RESPOSTA_IMPREV` — reorganizar pessoas e horários quando algo muda
  - apoio: Condução de reuniões `CMD_CONDUCAO_REUNIAO` — alinhar cronograma com noivos ou família antes do evento
  - apoio: Planejamento `EST_PLANEJAMENTO` — montar o cronograma do dia
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — fazer o cronograma acontecer no horário
  - apoio: Alinhamento de expectativas `COM_ALINHAMENTO` — alinhar expectativas com contratantes e fornecedores
  - apoio: Gestão de incidentes `CS_CMD_SOL_02` — gerenciar incidentes durante o evento
  - apoio: Reorganização rápida de recursos `CS_CMD_PIO_05` — redistribuir pessoas e recursos rapidamente
  - apoio: Gestão de entregas coletivas `CS_REA_CMD_02` — acompanhar entregas de várias pessoas
  - apoio: Resolução de imprevistos `CS_REA_SOL_01` — resolver imprevistos sem parar o evento
- **Evidências:**
  - **Contratação observada:** [Cronoshare — quanto custa um cerimonialista](https://www.cronoshare.com.br/quanto-custa/cerimonialista-casamento) — Cerimonial do dia: R$ 2.000 a R$ 5.000 em média.
  - **Contratação observada:** [Casamentos.com.br — assessorias](https://www.casamentos.com.br/cerimonialista/l&a-assessoria--e174275) — Muitos fornecedores; faixas a partir de R$ 650.
  - **Lacuna registrada:** Não há dado de volume de demanda; só de oferta e preço.
  - **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida alta · primeiros compradores média · flexibilidade baixa
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 6 pares (6 como destaque)

#### Assistente virtual para pequenos negócios `[RE096]`

- **O que entrega:** Pacote pontual e de escopo definido: organizar agenda, responder e-mails, acompanhar retornos de clientes e fornecedores ou montar planilhas de controle.
- **Para quem:** Pequenos empresários e profissionais liberais sobrecarregados com tarefas administrativas.
- **Pedido típico:** "Preciso de alguém por 10 horas este mês para organizar minha agenda e cobrar os retornos dos fornecedores."
- **Por que alguém paga:** Libera o tempo do dono para o trabalho principal.
- **Onde encontrar clientes:** Workana, 99Freelas, LinkedIn, indicação, grupos de empreendedores.
- **Barreira de execução:** baixa · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** alta
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** digital · **Família:** `assistencia_administrativa`
- **Condição pública:** Essa possibilidade faz mais sentido se você já tem facilidade para se organizar e usa bem e-mail, agenda e planilhas online.
- **Limite do serviço (interno):** Escopo e horas definidos por escrito; não assumir funções contábeis, jurídicas ou financeiras sensíveis.
- **Habilidades:**
  - âncora: Organização de tarefas `REA_ORGANIZACAO_TAREFAS` — transformar pedidos do cliente em tarefas claras
  - âncora: Gestão de pendências `REA_GESTAO_PENDENCIAS` — acompanhar o que ficou aberto até concluir
  - âncora: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — cobrar retornos de fornecedores e clientes em nome do negócio
  - apoio: Coordenação de tarefas `CMD_COORD_TAREFAS` — organizar agenda e compromissos entre várias pessoas
  - apoio: Comunicação escrita clara `COM_COMUNICACAO_ESCRITA` — responder e-mails e mensagens com clareza
  - apoio: Organização de informações `EST_ORG_INFO` — organizar arquivos, planilhas e informações
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — cumprir prazos combinados
  - apoio: Organização de retornos e próximos passos `CS_REA_COM_05` — organizar retornos e próximos passos
  - apoio: Acompanhamento com clareza `CS_REA_COM_02` — acompanhar com clareza o que cada um precisa fazer
  - apoio: Clareza de responsabilidades `CS_COM_CMD_05` — deixar claro quem responde por cada pendência
- **Evidências:**
  - **Demanda observada:** [Sebrae — assistente virtual](https://sebraen2.tel.inf.br/octagora_473680_558282_20241112140125_e6e7ca16db654e01923c245f1614d9ff.pdf) — +126,92% de demanda digital entre 02/2020 e 08/2021 (dado antigo).
  - **Contratação observada:** [Workana — assistente virtual](https://www.workana.com/job/assistente-virtual-para-digitacao-e-mail-e-pesquisa-de-mercado) — Pequenos negócios publicam projetos com escopo definido.
  - **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida alta · primeiros compradores média · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 9 pares (3 como destaque)

#### Revenda de desapegos e brechó online `[RE097]`

- **O que entrega:** Compra, seleção, fotos e venda online de roupas e objetos usados em bom estado.
- **Para quem:** Quem compra usados por preço e por consumo consciente.
- **Pedido típico:** "Tem essa jaqueta no tamanho M? Faz por quanto?"
- **Por que alguém paga:** Peças boas por preço menor; o mercado de segunda mão cresce no Brasil.
- **Onde encontrar clientes:** Enjoei, OLX, Instagram, grupos de WhatsApp e bazares.
- **Barreira de execução:** baixa · **Barreira comercial:** média · **Primeiros compradores:** facilidade alta · **Confiança exigida do cliente:** baixa
- **Investimento:** pequeno · **Conciliar com a rotina (flexibilidade):** alta · **Modalidade:** híbrido · **Família:** `revenda`
- **Condição pública:** Essa possibilidade faz mais sentido se você já pode investir um pouco em peças e tem onde guardá-las.
- **Limite do serviço (interno):** Não comprar itens sem procedência; começar com poucas peças.
- **Habilidades:**
  - âncora: Identificação de oportunidades `PIO_DESC_OPORT` — garimpar peças com bom potencial de revenda
  - âncora: Experimentação `PIO_EXPERIMENTACAO` — começar com poucas peças e aprender com o que vende
  - âncora: Teste de aceitação `PIO_EXPERIMENTO_COMERCIAL` — testar preço, canal e tipo de peça
  - apoio: Adaptação de rota `PIO_ADAPTACAO` — mudar o que compra conforme o que sai
  - apoio: Pesquisa `EST_PESQUISA_APLICADA` — pesquisar preços de referência
  - apoio: Curadoria `CRI_CURADORIA` — selecionar peças que combinam com o público
  - apoio: Composição `CRI_COMPOSICAO` — fotografar e montar anúncios atraentes
  - apoio: Comunicação escrita clara `COM_COMUNICACAO_ESCRITA` — escrever anúncios claros
  - apoio: Teste rápido em ação `CS_REA_PIO_01` — colocar peças à venda rapidamente para testar
  - apoio: Conversão de oportunidade em ação `CS_REA_PIO_05` — transformar a oportunidade em venda
  - apoio: Descoberta de demanda `CS_COM_PIO_05` — descobrir o que o público procura
  - apoio: Mapeamento de oportunidades `CS_EST_PIO_04` — mapear onde estão as boas oportunidades de compra
- **Evidências:**
  - **Demanda observada:** [Enjoei — resultados do 2T26](https://acionista.com.br/enjoei-enju3-apresenta-resultados-do-2t26-e-projecoes-para-o-mercado-de-moda-secondhand/) — Moda de segunda mão estimada em R$ 26 bilhões em 2025.
  - **Demanda observada:** [Band — brechós crescem 32%](https://www.band.com.br/nacional/brasil/mercado-de-brechos-cresce-32-em-um-ano-no-brasil) — Alta de 32% em estabelecimentos entre 2024 e 2025.
  - **Lacuna registrada:** Fontes de mercado são de empresas interessadas no setor.
  - **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento pequeno · confiança exigida baixa · primeiros compradores alta · flexibilidade alta
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 6 pares (5 como destaque)

#### Otimização de anúncios em marketplaces `[RE098]`

- **O que entrega:** Revisão de anúncios que já estão no ar: títulos, fotos, descrições e preço, com ajustes testados para aumentar as vendas.
- **Para quem:** Vendedores pequenos do Mercado Livre, Shopee e Amazon.
- **Pedido típico:** "Meus anúncios têm visita, mas quase não vendem. Você revisa os 20 principais?"
- **Por que alguém paga:** Anúncio melhor aparece mais na busca e converte mais.
- **Onde encontrar clientes:** Workana, grupos de vendedores de marketplace, indicação.
- **Barreira de execução:** média · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** média
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** alta · **Modalidade:** digital · **Família:** `marketplace`
- **Condição pública:** Essa possibilidade faz mais sentido se você já conhece como funcionam os anúncios e a busca do Mercado Livre, da Shopee ou da Amazon.
- **Limite do serviço (interno):** Não prometer aumento de vendas; trabalhar com pacote fechado de anúncios.
- **Habilidades:**
  - âncora: Diagnóstico `SOL_DIAGNOSTICO` — descobrir por que um anúncio não vende
  - âncora: Otimização `SOL_OTIMIZACAO_FUNC` — melhorar anúncios que já estão no ar
  - âncora: Experimentação `PIO_EXPERIMENTACAO` — testar títulos, fotos e preços
  - apoio: Teste de hipóteses `SOL_TESTE_HIPOTESES` — testar qual mudança explica o resultado
  - apoio: Pesquisa `EST_PESQUISA_APLICADA` — pesquisar palavras de busca e concorrentes
  - apoio: Comunicação escrita clara `COM_COMUNICACAO_ESCRITA` — reescrever títulos e descrições
  - apoio: Leitura estratégica de testes `CS_EST_PIO_03` — ler o resultado dos testes
  - apoio: Experimentação orientada `CS_EST_PIO_01` — experimentar com objetivo definido
  - apoio: Priorização de gargalos `CS_EST_SOL_02` — achar o ponto que mais trava as vendas
  - apoio: Resolução por testes `CS_PIO_SOL_02` — resolver por testes sucessivos
  - apoio: Ajuste progressivo de soluções `CS_PIO_SOL_05` — ajustar progressivamente até melhorar
  - apoio: Teste de mensagens `CS_COM_PIO_03` — testar mensagens diferentes
  - apoio: Teste rápido em ação `CS_REA_PIO_01` — aplicar e medir mudanças rapidamente
- **Evidências:**
  - **Contratação observada:** [Workana — revisão e otimização de anúncios](https://www.workana.com/pt/job/revisao-e-otimizacao-anuncios-mercado-livre) — Títulos, descrições, imagens e palavras-chave.
  - **Contratação observada:** [Workana — gestão de conta Mercado Livre (05/2026)](https://www.workana.com/job/gestao-completa-de-conta-mercado-livre-para-aumento-de-vendas-e-otimizacao) — Demanda recente.
  - **Lacuna registrada:** Algumas vagas pedem experiência com lojistas grandes.
  - **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 10 pares (8 como destaque)

#### Pequenos reparos domésticos `[RE099]`

- **O que entrega:** Consertos simples em casa: fixar prateleiras e quadros, regular portas e gavetas, trocar torneiras, sifões e vedações.
- **Para quem:** Moradores que precisam de pequenos consertos e não encontram profissional para serviços pequenos.
- **Pedido típico:** "Preciso fixar duas prateleiras e trocar a torneira da cozinha."
- **Por que alguém paga:** Serviço pequeno demais para chamar empresa, mas que a pessoa não sabe fazer.
- **Onde encontrar clientes:** GetNinjas, indicação, grupos de bairro e de condomínio.
- **Barreira de execução:** média · **Barreira comercial:** baixa · **Primeiros compradores:** facilidade alta · **Confiança exigida do cliente:** alta
- **Investimento:** pequeno · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** presencial · **Família:** `casa_reparos`
- **Condição pública:** Essa possibilidade faz mais sentido se você já sabe fazer pequenos reparos com segurança e tem ferramentas básicas.
- **Limite do serviço (interno):** Não fazer instalação elétrica, de gás ou estrutural que exija habilitação ou responsável técnico.
- **Habilidades:**
  - âncora: Diagnóstico `SOL_DIAGNOSTICO` — descobrir a causa do problema na casa
  - âncora: Reparo `SOL_REPARO` — corrigir a falha concreta
  - apoio: Teste de hipóteses `SOL_TESTE_HIPOTESES` — testar possíveis causas
  - apoio: Verificação de funcionamento `SOL_VERIFICACAO` — conferir se o reparo resolveu
  - apoio: Prevenção de falhas `SOL_PREVENCAO_FALHAS` — apontar o que pode dar problema depois
  - apoio: Execução com recursos disponíveis `REA_EXECUCAO_RECURSOS` — resolver com as ferramentas disponíveis
  - apoio: Improvisação funcional `CS_PIO_SOL_03` — improvisar com segurança com o que existe
  - apoio: Busca de soluções alternativas `CS_PIO_SOL_04` — procurar outro caminho quando o reparo comum não serve
  - apoio: Resolução completa de problemas `CS_REA_SOL_05` — levar o problema até a solução verificada
- **Evidências:**
  - **Demanda observada:** [Mercado & Consumo — reparos puxam alta de 51% (02/2026)](https://mercadoeconsumo.com.br/26/02/2026/servicos/servicos-domesticos-e-reparos-puxam-salto-de-51-na-demanda-em-janeiro/amp/) — Serviços domésticos e reparos lideram a alta de pedidos.
  - **Contratação observada:** [GetNinjas — marido de aluguel (preço)](https://www.getninjas.com.br/reformas-e-reparos/marido-de-aluguel/preco/marido-de-aluguel) — Categoria entre as mais pedidas em várias capitais, com preços de referência.
  - **Estimativa editorial (não é medição):** execução média · comercial baixa · investimento pequeno · confiança exigida alta · primeiros compradores alta · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 6 pares (1 como destaque)

#### Montagem de móveis `[RE100]`

- **O que entrega:** Montagem de móveis comprados prontos para montar, seguindo o manual, com fixação e conferência final.
- **Para quem:** Quem comprou móveis pela internet ou em lojas sem montagem inclusa.
- **Pedido típico:** "Comprei um guarda-roupa de 6 portas e preciso montar no sábado."
- **Por que alguém paga:** Montar exige tempo, ferramenta e jeito; muita gente prefere pagar.
- **Onde encontrar clientes:** GetNinjas, lojas de móveis, indicação, grupos de bairro.
- **Barreira de execução:** baixa · **Barreira comercial:** baixa · **Primeiros compradores:** facilidade alta · **Confiança exigida do cliente:** alta
- **Investimento:** pequeno · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** presencial · **Família:** `casa_reparos`
- **Condição pública:** Essa possibilidade faz mais sentido se você já sabe montar móveis seguindo o manual e tem ferramentas básicas.
- **Limite do serviço (interno):** Fixação em parede só com material adequado; não fazer marcenaria sob medida.
- **Habilidades:**
  - âncora: Sequenciamento de execução `REA_SEQUENCIAMENTO` — seguir a ordem de montagem do manual
  - âncora: Adaptação funcional `SOL_ADAPT_FUNCIONAL` — ajustar quando uma peça não encaixa no espaço
  - apoio: Produção consistente `REA_PRODUCAO` — montar várias peças mantendo o padrão
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — concluir no horário combinado
  - apoio: Finalização `REA_FINALIZACAO` — entregar o móvel pronto e firme
  - apoio: Diagnóstico `SOL_DIAGNOSTICO` — descobrir por que uma porta ou gaveta não fecha
  - apoio: Verificação de funcionamento `SOL_VERIFICACAO` — conferir nível, fixação e funcionamento
  - apoio: Ajuste durante a execução `CS_REA_SOL_04` — corrigir durante a montagem
  - apoio: Resolução de imprevistos `CS_REA_SOL_01` — resolver imprevistos sem parar o serviço
- **Evidências:**
  - **Demanda observada:** [GetNinjas — montador de móveis](https://www.getninjas.com.br/reformas-e-reparos/montador-de-moveis) — Entre os 10 serviços mais pedidos em capitais; a plataforma declara 440 mil pedidos por mês no total.
  - **Contratação observada:** [Cronoshare — quanto custa a montagem de móveis](https://www.cronoshare.com.br/quanto-custa/montagens-moveis) — Preços por peça.
  - **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento pequeno · confiança exigida alta · primeiros compradores alta · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 6 pares (0 como destaque)

#### Cestas e kits de presente por encomenda `[RE103]`

- **O que entrega:** Montagem de cestas e kits de presente personalizados para datas comemorativas, com itens comprados prontos.
- **Para quem:** Quem quer presentear em aniversários, Dia das Mães, Natal e outras datas.
- **Pedido típico:** "Quero uma cesta de café da manhã para minha mãe no domingo, até R$ 150."
- **Por que alguém paga:** Presente pronto, personalizado e entregue na data.
- **Onde encontrar clientes:** Instagram, WhatsApp, indicação; picos em datas comemorativas.
- **Barreira de execução:** baixa · **Barreira comercial:** média · **Primeiros compradores:** facilidade alta · **Confiança exigida do cliente:** média
- **Investimento:** pequeno · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** presencial · **Família:** `presentes_encomenda`
- **Condição pública:** Essa possibilidade faz mais sentido se você já pode investir um pouco em itens e embalagens a cada pedido.
- **Limite do serviço (interno):** Usar itens industrializados ou de fornecedores regularizados; produzir alimentos próprios exige cumprir regras sanitárias.
- **Habilidades:**
  - âncora: Personalização `CRI_PERSONALIZACAO` — montar a cesta para a pessoa presenteada
  - âncora: Composição `CRI_COMPOSICAO` — combinar itens, embalagem e apresentação
  - apoio: Curadoria `CRI_CURADORIA` — escolher itens que combinam com a ocasião
  - apoio: Identificação de oportunidades `PIO_DESC_OPORT` — aproveitar datas comemorativas
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — entregar na data exata
  - apoio: Pesquisa `EST_PESQUISA_APLICADA` — pesquisar fornecedores e custos
  - apoio: Desenvolvimento de produto autoral `CS_CRI_REA_05` — transformar a ideia em produto vendável
  - apoio: Materialização de ideias `CS_CRI_REA_01` — materializar o pedido do cliente
  - apoio: Teste de aceitação `PIO_EXPERIMENTO_COMERCIAL` — testar modelos e preços em pequena escala
- **Evidências:**
  - **Demanda observada:** [Diário do Pará — Dia das Mães](https://diariodopara.com.br/para/dia-das-maes-procura-por-cestas-de-cafe-da-manha-aumenta/) — Picos de pedidos em datas comemorativas.
  - **Contratação observada:** [Sebrae MG — produção caseira](https://www.sebrae.com.br/Sebrae/Portal Sebrae/UFs/MG/Imagens/Produção de Biscoitos, Pães e Bolos Caseiros.pdf) — Empresas de cestas citadas como canal de compra estabelecido.
  - **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento pequeno · confiança exigida média · primeiros compradores alta · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 4 pares (1 como destaque)

#### Organização de feiras e bazares em condomínios `[RE105]`

- **O que entrega:** Organização de feiras ou bazares de moradores e expositores em condomínios: autorização, espaço, expositores, divulgação e o dia do evento.
- **Para quem:** Condomínios, expositores locais e moradores que querem vender desapegos ou produtos.
- **Pedido típico:** "Queremos fazer um bazar no salão de festas no próximo mês. Você organiza?"
- **Por que alguém paga:** Moradores querem vender e comprar perto de casa, e alguém precisa organizar.
- **Onde encontrar clientes:** Síndicos e administradoras, grupos de moradores, expositores de feiras da região.
- **Barreira de execução:** média · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** média
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** presencial · **Família:** `eventos_comunitarios`
- **Condição pública:** Essa possibilidade faz mais sentido se você já tem facilidade para negociar com síndicos e reunir expositores.
- **Limite do serviço (interno):** Seguir as regras da convenção do condomínio e combinar por escrito taxas e destinação do dinheiro.
- **Habilidades:**
  - âncora: Coordenação de tarefas `CMD_COORD_TAREFAS` — coordenar expositores, montagem e horários
  - âncora: Coordenação de atividades simultâneas `CMD_COORD_EVENTO` — cuidar de várias frentes no dia da feira
  - âncora: Identificação de oportunidades `PIO_DESC_OPORT` — perceber condomínios e públicos sem esse tipo de feira
  - apoio: Fechamento de acordos `CMD_FECHAMENTO_ACORDOS` — fechar regras, taxas e espaços com síndico e expositores
  - apoio: Mobilização `CMD_MOBILIZACAO` — atrair expositores e moradores
  - apoio: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — conferir se cada expositor cumpriu o combinado
  - apoio: Abertura de caminhos `PIO_ABERTURA_CAMINHOS` — abrir um canal de venda onde não existia
  - apoio: Experimentação `PIO_EXPERIMENTACAO` — testar a primeira edição antes de repetir
  - apoio: Abertura de novas frentes `CS_CMD_PIO_04` — transformar a oportunidade em iniciativa coletiva
  - apoio: Liderança de testes-piloto `CS_CMD_PIO_03` — fazer uma edição piloto com responsáveis e critérios
- **Evidências:**
  - **Contratação observada:** [SíndicoNet — feirinha em condomínio](https://www.sindiconet.com.br/informese/feirinha-em-condominio-se-torna-fonte-de-renda-noticias-convivencia) — Taxa por barraca paga por expositores.
  - **Contratação observada:** [Condomínio SC — organizador de feiras](https://condominiosc.com.br/radar/3022-empreendedor-fatura-organizando-feira-livre-dentro-de-condominios) — Há quem organize feiras em condomínios cobrando participação.
  - **Lacuna registrada:** Poucas fontes; depende de autorização do condomínio.
  - **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 10 pares (1 como destaque)

#### Coordenação de equipe de apoio para eventos `[RE106]`

- **O que entrega:** Liderar, por diária, a equipe de apoio de um evento (garçons, recepção e auxiliares) contratada e paga pelo buffet ou pela assessoria: distribuir funções, acompanhar e resolver faltas no dia.
- **Para quem:** Buffets e assessorias de eventos que precisam de um líder de equipe no dia.
- **Pedido típico:** "Temos um casamento de 200 convidados no sábado e precisamos de alguém para coordenar a equipe de salão."
- **Por que alguém paga:** O buffet ou a assessoria precisa de uma pessoa responsável pela equipe enquanto cuida do resto do evento.
- **Onde encontrar clientes:** Buffets, assessorias e casas de festa; indicação depois de trabalhar em eventos.
- **Barreira de execução:** média · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** alta
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** baixa · **Modalidade:** presencial · **Família:** `eventos`
- **Condição pública:** Essa possibilidade faz mais sentido se você já trabalhou em eventos e tem contato com buffets ou assessorias que contratam líderes de equipe.
- **Limite do serviço (interno):** Não contratar nem pagar a equipe em nome próprio: isso cria custo antecipado e responsabilidade trabalhista e civil sobre terceiros. Se o cliente pedir que você monte a equipe, cada pessoa precisa ser contratada e paga diretamente por ele, com acordo escrito. Trabalho recorrente para o mesmo contratante pode gerar vínculo de emprego.
- **Habilidades:**
  - âncora: Organização de equipe `CMD_ORG_EQUIPE` — montar e organizar a equipe de apoio do evento
  - âncora: Delegação `CMD_DELEGACAO` — distribuir funções entre garçons, recepção e apoio
  - âncora: Supervisão `CMD_SUPERVISAO` — acompanhar a equipe durante o evento
  - âncora: Coordenação de tarefas `CMD_COORD_TAREFAS` — fazer as funções da equipe funcionarem juntas
  - âncora: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — conferir se cada pessoa está cumprindo sua função
  - apoio: Coordenação de imprevistos `CMD_RESPOSTA_IMPREV` — cobrir faltas e mudanças de última hora
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — ter tudo pronto no horário
  - apoio: Redistribuição de trabalho `CS_REA_CMD_04` — redistribuir trabalho quando um setor sobrecarrega
  - apoio: Mobilização para resultado `CS_REA_CMD_03` — mobilizar a equipe para o resultado do evento
  - apoio: Reorganização rápida de recursos `CS_CMD_PIO_05` — reorganizar a equipe rapidamente
- **Evidências:**
  - **Contratação observada:** [GetNinjas — recepcionistas para eventos](https://www.getninjas.com.br/eventos/recepcionistas-e-cerimonialistas) — Pedidos de equipes pontuais.
  - **Contratação observada:** [Indeed — freelancer para eventos](https://br.indeed.com/freelancer-para-eventos-vagas-jobs?fromage=3) — Vagas de coordenação pedem liderança de equipe.
  - **Riscos e limites:** [SEDEP — vínculo reconhecido para diarista de eventos (TST)](https://www.sedep.com.br/?p=65771) — Trabalho recorrente para o mesmo contratante pode gerar vínculo de emprego.
  - **Riscos e limites:** [Âmbito Jurídico — diarista e vínculo](https://ambitojuridico.com.br/servico-domestico-diarista/) — O vínculo é decidido pelos fatos da relação, não só pelo número de dias.
  - **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida alta · primeiros compradores média · flexibilidade baixa
  - *Pesquisa em 2026-11-17.*
- **Reformulação (D2):** agora é a pessoa contratada e paga por diária pelo buffet ou pela assessoria para liderar a equipe do dia. Ela não contrata nem paga a equipe em nome próprio, e assim não assume responsabilidade trabalhista e civil por terceiros nem os custos da equipe. O limite do serviço também alerta para o risco de vínculo quando a diária vira rotina com o mesmo contratante.
- **Aparece em:** 6 pares (6 como destaque)

#### Apoio operacional a workshops, aulas e eventos online `[RE107]`

- **O que entrega:** Cuidar da operação de uma aula, workshop ou evento online, por sessão: preparar a sala, receber participantes, organizar o chat e as salas de grupo e resolver problemas de acesso enquanto o palestrante conduz.
- **Para quem:** Professores, mentores, empresas e quem vende cursos ao vivo.
- **Pedido típico:** "Vou dar um workshop de 3 horas no Zoom para 80 pessoas e preciso de alguém cuidando da sala."
- **Por que alguém paga:** Quem apresenta não consegue cuidar da tecnologia e das pessoas ao mesmo tempo.
- **Onde encontrar clientes:** Workana, Fiverr, comunidades de professores e mentores, indicação.
- **Barreira de execução:** média · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** média
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** digital · **Família:** `eventos_online`
- **Condição pública:** Essa possibilidade faz mais sentido se você já usa com segurança Zoom, Google Meet ou Teams.
- **Limite do serviço (interno):** Combinar por sessão o que está incluído; não assumir conteúdo, vendas nem gravação profissional.
- **Habilidades:**
  - âncora: Condução de reuniões `CMD_CONDUCAO_REUNIAO` — conduzir a abertura, os intervalos e as dinâmicas da sessão
  - âncora: Coordenação de tarefas `CMD_COORD_TAREFAS` — coordenar palestrante, participantes e materiais
  - âncora: Coordenação de atividades simultâneas `CMD_COORD_EVENTO` — cuidar de chat, salas e inscrições ao mesmo tempo
  - âncora: Adaptação de rota `PIO_ADAPTACAO` — mudar o plano quando a conexão, a sala ou a programação falham
  - apoio: Entrada em contextos novos `PIO_ENTRADA_CONTEXTO` — aprender rapidamente cada plataforma (Zoom, Meet, Teams)
  - apoio: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — conferir se cada pessoa fez sua parte antes de começar
  - apoio: Coordenação de imprevistos `CMD_RESPOSTA_IMPREV` — reorganizar quando algo muda no meio da sessão
  - apoio: Diagnóstico `SOL_DIAGNOSTICO` — descobrir por que áudio, vídeo ou acesso não funcionam
  - apoio: Explicação `COM_EXPLICACAO` — orientar participantes a entrar e usar a sala
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — cumprir o horário de início e de fim
  - apoio: Reorganização rápida de recursos `CS_CMD_PIO_05` — realocar salas e pessoas rapidamente
  - apoio: Coordenação na incerteza `CS_CMD_PIO_02` — manter tudo andando mesmo com imprevistos
  - apoio: Gestão de incidentes `CS_CMD_SOL_02` — gerenciar incidentes técnicos ao vivo
- **Evidências:**
  - **Contratação observada:** [Workana — suporte técnico e operacional de aulas online](https://www.workana.com/job/suporte-tecnico-e-operacional-de-aulas-online) — Criar salas, configurar grupos, monitorar o chat e resolver conexão durante aulas ao vivo (08/2025).
  - **Contratação observada:** [Workana — suporte para Zoom e Google Workspace](https://www.workana.com/pt/job/freelancer-para-suporte-tecnico-google-workspace-zoom-calendly-e-integracoes) — Projeto avulso de suporte a equipe não técnica (04/2025).
  - **Contratação observada:** [Fiverr — gestão de webinars](https://br.fiverr.com/competentcorine/be-your-virtual-event-manager-and-help-you-host-exceptional-online-events) — Serviço vendido por evento.
  - **Lacuna registrada:** Parte das vagas pede experiência prévia em cursos ao vivo.
  - **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 9 pares (4 como destaque)

#### Assistente de lançamento de cursos online `[RE108]`

- **O que entrega:** Cuidar das tarefas operacionais de um lançamento, do cronograma até a abertura das vendas: datas, materiais, plataformas e cobrança de entregas das pessoas envolvidas. Contratado por lançamento.
- **Para quem:** Professores, especialistas e pequenos produtores de cursos online.
- **Pedido típico:** "Vou lançar meu curso em 30 dias e preciso de alguém que organize tudo e cobre os prazos."
- **Por que alguém paga:** O lançamento tem muitas frentes e prazo fixo; o especialista não dá conta de coordenar sozinho.
- **Onde encontrar clientes:** Workana, comunidades de produtores de cursos, indicação.
- **Barreira de execução:** média · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** média
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** digital · **Família:** `eventos_online`
- **Condição pública:** Essa possibilidade faz mais sentido se você já tem facilidade para organizar prazos e conhece ferramentas como Hotmart, Kiwify ou Canva.
- **Limite do serviço (interno):** Escopo por lançamento, definido por escrito; não assumir anúncios pagos, textos de venda ou estratégia.
- **Habilidades:**
  - âncora: Coordenação de tarefas `CMD_COORD_TAREFAS` — coordenar tarefas de várias pessoas até a data do lançamento
  - âncora: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — cobrar entregas de designer, editor e especialista
  - âncora: Execução sob prazo `REA_EXECUCAO_PRAZO` — fazer cada etapa acontecer antes da abertura das vendas
  - apoio: Coordenação de atividades simultâneas `CMD_COORD_EVENTO` — cuidar de várias frentes ao mesmo tempo
  - apoio: Organização de tarefas `REA_ORGANIZACAO_TAREFAS` — transformar o cronograma em tarefas claras
  - apoio: Gestão de pendências `REA_GESTAO_PENDENCIAS` — acompanhar pendências até fechar
  - apoio: Planejamento `EST_PLANEJAMENTO` — montar o cronograma de trás para frente
  - apoio: Entrada em contextos novos `PIO_ENTRADA_CONTEXTO` — aprender rapidamente plataformas como Hotmart e Kiwify
  - apoio: Adaptação de rota `PIO_ADAPTACAO` — ajustar o plano quando algo atrasa
  - apoio: Coordenação na incerteza `CS_CMD_PIO_02` — coordenar quando parte do caminho ainda está indefinida
  - apoio: Abertura de novas frentes `CS_CMD_PIO_04` — abrir uma nova frente de venda para o cliente
  - apoio: Gestão de entregas coletivas `CS_REA_CMD_02` — acompanhar entregas de várias pessoas
  - apoio: Transformação de direção em ação `CS_EST_CMD_03` — transformar a estratégia em tarefas e responsáveis
- **Evidências:**
  - **Contratação observada:** [Workana — assistente de lançamentos](https://www.workana.com/job/assistente-lancamentos) — Auxiliar de lançamento com prazo até a data do lançamento.
  - **Contratação observada:** [Workana — gestor de projetos de lançamento (2025)](https://www.workana.com/job/gestor-de-projetos-lancamento-de-infoproduto-e-perpetuo) — Responsável operacional pelo cronograma.
  - **Lacuna registrada:** Muitas vagas são de 2021 a 2025; conferir as atuais.
  - **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade média
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 7 pares (2 como destaque)

#### Pesquisa e montagem de listas de potenciais clientes `[RE109]`

- **O que entrega:** Pesquisar e entregar, por lote, uma lista organizada de empresas que se encaixam no perfil pedido, com dados públicos de contato verificados.
- **Para quem:** Agências, prestadores de serviço e pequenas empresas que vendem para outras empresas.
- **Pedido típico:** "Preciso de uma lista de 100 clínicas odontológicas de Curitiba com site e telefone comercial."
- **Por que alguém paga:** A empresa quer prospectar, mas não tem tempo de pesquisar quem abordar.
- **Onde encontrar clientes:** Workana, 99Freelas, agências de marketing.
- **Barreira de execução:** baixa · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** baixa
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** alta · **Modalidade:** digital · **Família:** `pesquisa_organização`
- **Condição pública:** Essa possibilidade faz mais sentido se você já sabe pesquisar na internet e organizar dados em planilhas.
- **Limite do serviço (interno):** Não comprar nem vender bases de dados pessoais; seguir a LGPD; preço e volume combinados por lote.
- **Habilidades:**
  - âncora: Pesquisa `EST_PESQUISA_APLICADA` — pesquisar empresas que se encaixam no perfil pedido
  - âncora: Organização de informações `EST_ORG_INFO` — organizar a lista com os dados combinados
  - âncora: Identificação de oportunidades `PIO_DESC_OPORT` — identificar empresas com potencial para o cliente
  - apoio: Verificação de funcionamento `SOL_VERIFICACAO` — conferir se os contatos são válidos
  - apoio: Produção consistente `REA_PRODUCAO` — entregar o lote no volume combinado
  - apoio: Comparação de opções `EST_COMPARACAO` — filtrar pelos critérios do cliente
  - apoio: Mapeamento de oportunidades `CS_EST_PIO_04` — mapear oportunidades de clientes
  - apoio: Descoberta de demanda `CS_COM_PIO_05` — perceber onde está a demanda
  - apoio: Exploração de possibilidades `PIO_EXPLORACAO` — explorar fontes e nichos ainda não usados
- **Evidências:**
  - **Contratação observada:** [Workana — criação de lista de 30 contatos](https://www.workana.com/job/criacao-de-lista-de-30-contatos-para-prospeccao-ativa) — Lote fechado de contatos para prospecção.
  - **Contratação observada:** [Workana — mineração e validação de leads B2B (2026)](https://www.workana.com/job/mineracao-e-validacao-de-leads-b2b-qualificados-whatsapp-pmes-brasil) — Piloto de 20 contatos e lote de 500 contatos válidos.
  - **Contratação observada:** [Workana — prospecção de 50 leads](https://www.workana.com/job/prospeccao-de-50-leads-enviados-como-sdr) — Pagamento por lote entregue.
  - **Lacuna registrada:** Preços não informados nas vagas; é preciso cuidar da LGPD (usar só dados públicos de empresas).
  - **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 10 pares (3 como destaque)

#### Ajustes e pequenos consertos de roupas `[RE104]`

- **O que entrega:** Bainhas, ajustes de cintura, troca de zíper e pequenos consertos em roupas.
- **Para quem:** Quem compra roupa que não serve perfeitamente ou quer recuperar peças.
- **Pedido típico:** "Comprei uma calça pela internet e preciso fazer a barra e ajustar a cintura."
- **Por que alguém paga:** Ajuste é barato perto de comprar outra peça, e falta quem faça.
- **Onde encontrar clientes:** Indicação, grupos de bairro e condomínio, GetNinjas.
- **Barreira de execução:** média · **Barreira comercial:** baixa · **Primeiros compradores:** facilidade alta · **Confiança exigida do cliente:** média
- **Investimento:** pequeno · **Conciliar com a rotina (flexibilidade):** alta · **Modalidade:** presencial · **Família:** `reparos_roupas`
- **Condição pública:** Essa possibilidade faz mais sentido se você já sabe costurar e tem acesso a uma máquina de costura.
- **Limite do serviço (interno):** Começar por ajustes simples; não aceitar peças delicadas sem prática.
- **Habilidades:**
  - âncora: Reparo `SOL_REPARO` — consertar rasgos, zíperes e costuras
  - âncora: Personalização `CRI_PERSONALIZACAO` — ajustar a roupa ao corpo da pessoa
  - apoio: Refinamento `CRI_REFINAMENTO` — cuidar do acabamento
  - apoio: Diagnóstico `SOL_DIAGNOSTICO` — avaliar o que precisa ser ajustado
  - apoio: Adaptação funcional `SOL_ADAPT_FUNCIONAL` — adaptar a peça ao uso
  - apoio: Transformação de materiais `CRI_TRANSFORMACAO_MATERIAL` — transformar peças em pequenas reformas
  - apoio: Execução sob prazo `REA_EXECUCAO_PRAZO` — entregar no prazo combinado
- **Evidências:**
  - **Demanda observada:** [Correio Braziliense (11/2025)](https://edicao.correiobraziliense.com.br/correiobraziliense/2025/11/02/1133c7/pdf/R09-REV-0211-DIG.pdf) — Há mais roupas para ajustar e falta quem faça.
  - **Contratação observada:** [Cronoshare — quanto custa costureira](https://cronoshare.com.br/quanto-custa/costureira) — Pequenos ajustes de R$ 15 a R$ 50.
  - **Estimativa editorial (não é medição):** execução média · comercial baixa · investimento pequeno · confiança exigida média · primeiros compradores alta · flexibilidade alta
  - *Pesquisa em 2026-11-17.*
- **Aparece em:** 6 pares (0 como destaque)

Pela decisão D2, atendimento por WhatsApp e prospecção só ficariam no gratuito se tivessem serviço pontual, escopo definido e autonomia de horário. A pesquisa não confirmou isso:
- **RE101 Atendimento por WhatsApp e chat:** a demanda encontrada é de turnos fixos e recorrentes (por exemplo, "das 9h às 13h"), o que tira a autonomia de horário e aproxima de um vínculo de trabalho.
- **RE102 Prospecção e agendamento:** a remuneração é quase sempre por comissão e o trabalho é contínuo. No gratuito, o lugar dela é ocupado pela **RE109**, um pacote pontual (lista entregue uma vez, com escopo e prazo).

As duas ficam guardadas no repertório do pago (`status: paid_repertoire`), com o registro completo e as evidências, e não entram na matriz.

### 3.2 Movidas para o pago

#### Atendimento ao cliente por WhatsApp e chat para lojas online `[RE101]`

- **O que entrega:** Responder clientes de lojas online em horários combinados: dúvidas, acompanhamento de pedidos, trocas e atrasos.
- **Para quem:** Lojas online e vendedores de marketplace.
- **Pedido típico:** "Preciso de alguém para responder o WhatsApp da loja das 9h às 13h."
- **Por que alguém paga:** Quem demora a responder perde venda; o dono não consegue atender e cuidar do resto.
- **Onde encontrar clientes:** Workana, grupos de lojistas, indicação.
- **Barreira de execução:** baixa · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** média
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** baixa · **Modalidade:** digital · **Família:** `atendimento_vendas`
- **Condição pública:** Essa possibilidade faz mais sentido se você já tem disponibilidade em horários fixos e escreve com clareza.
- **Limite do serviço (interno):** Seguir as políticas da loja; não prometer prazos ou reembolsos sem autorização.
- **Habilidades:**
  - âncora: Comunicação escrita clara `COM_COMUNICACAO_ESCRITA` — responder clientes por escrito com clareza
  - âncora: Escuta ativa `COM_ESCUTA` — entender o que o cliente realmente precisa
  - âncora: Atendimento resolutivo `CS_REA_COM_04` — atender e resolver, sem deixar o cliente sem resposta
  - âncora: Tratamento de reclamações `CS_COM_SOL_05` — tratar reclamações de troca e atraso
  - âncora: Gestão de pendências `REA_GESTAO_PENDENCIAS` — acompanhar atendimentos abertos até fechar
  - apoio: Acompanhamento de responsabilidades `CMD_ACOMP_RESP` — acompanhar pedidos junto à loja e à transportadora
  - apoio: Alinhamento de expectativas `COM_ALINHAMENTO` — alinhar o que o cliente espera
  - apoio: Organização de retornos e próximos passos `CS_REA_COM_05` — organizar retornos e próximos passos
  - apoio: Orientação para resolução `CS_COM_SOL_04` — orientar o cliente até resolver
  - apoio: Direcionamento de problemas `CS_CMD_SOL_04` — encaminhar cada problema para quem resolve na loja
- **Evidências:**
  - **Contratação observada:** [Workana — atendimento ao cliente via WhatsApp](https://www.workana.com/job/atendimento-ao-cliente-e-vendas-pelo-whatsapp) — Projetos de atendimento com horário fixo.
  - **Lacuna registrada:** A versão pontual (reforço em datas de pico) só tem evidência indireta (guias de varejo); por isso fica no pago.
  - **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade baixa
  - *Pesquisa em 2026-11-17.*

#### Prospecção e agendamento de reuniões para pequenas empresas `[RE102]`

- **O que entrega:** Contato com empresas indicadas pelo contratante por WhatsApp, e-mail ou telefone, para qualificar interessados e agendar reuniões de venda.
- **Para quem:** Agências, prestadores de serviço e pequenas empresas que vendem para outras empresas.
- **Pedido típico:** "Preciso de alguém para fazer 30 contatos por dia e agendar reuniões para a minha agência."
- **Por que alguém paga:** O dono não tem tempo de prospectar, e reunião agendada vira venda.
- **Onde encontrar clientes:** Workana, LinkedIn, agências de marketing.
- **Barreira de execução:** baixa · **Barreira comercial:** média · **Primeiros compradores:** facilidade média · **Confiança exigida do cliente:** baixa
- **Investimento:** baixo ou nenhum · **Conciliar com a rotina (flexibilidade):** média · **Modalidade:** digital · **Família:** `atendimento_vendas`
- **Condição pública:** Essa possibilidade faz mais sentido se você já se sente à vontade abordando desconhecidos e aceita ganhar parte por comissão.
- **Limite do serviço (interno):** Combinar por escrito como é a remuneração; evitar contratos só de comissão sem lista de contatos fornecida.
- **Habilidades:**
  - âncora: Formulação de perguntas `COM_PERGUNTAS` — fazer perguntas que qualificam o interessado
  - âncora: Persuasão `COM_PERSUASAO` — apresentar razões para a pessoa aceitar uma reunião
  - âncora: Identificação de oportunidades `PIO_DESC_OPORT` — identificar empresas que podem precisar do serviço
  - apoio: Escuta ativa `COM_ESCUTA` — perceber necessidades durante a conversa
  - apoio: Comunicação escrita clara `COM_COMUNICACAO_ESCRITA` — escrever abordagens por WhatsApp e e-mail
  - apoio: Identificação de objeções `COM_IDENT_OBJECÕES` — perceber resistências
  - apoio: Experimentação `PIO_EXPERIMENTACAO` — testar abordagens diferentes
  - apoio: Produção consistente `REA_PRODUCAO` — manter um volume diário de contatos
  - apoio: Exploração por interação `CS_COM_PIO_01` — descobrir interesse conversando
  - apoio: Teste de mensagens `CS_COM_PIO_03` — testar mensagens e ajustar
  - apoio: Descoberta de demanda `CS_COM_PIO_05` — descobrir demanda
  - apoio: Mapeamento de oportunidades `CS_EST_PIO_04` — mapear empresas com potencial
- **Evidências:**
  - **Contratação observada:** [Workana — SDR freelancer](https://www.workana.com/job/sdr-freelancer-para-prospeccao-ativa-de-clientes-por-telefone-e-qualificacao-de-leads) — Prospecção contínua, muitas vezes só por comissão.
  - **Lacuna registrada:** Não encontrei formato pontual viável de "agendamento"; fica no pago. A parte pontual virou RE109.
  - **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade média
  - *Pesquisa em 2026-11-17.*

---

## 4. Investigadas e não incluídas

- **Revenda por catálogo (venda direta: Natura, Boticário, Avon).** Demanda real e enorme (ABEVD: cerca de 3,1 milhões de revendedores ativos e R$ 50 bi em 2024), mas a viabilidade como renda extra acessível é fraca: comissão de 15% a 35%, kit inicial de cerca de R$ 170 a R$ 200, pedido mínimo por ciclo de cerca de R$ 170 a R$ 200, aprovação de crédito, compra antecipada com venda a prazo (o risco de calote fica com a revendedora) e ganho muito dependente da prospecção na própria rede (Avon cita cerca de R$ 200 por mês para 20 horas). Também se apoia em persuasão e relacionamento, que não estão entre as 9 habilidades exibidas. Recomendação: não incluir no gratuito; avaliar no pago, com o contexto da pessoa. Fontes: [1](https://timesbrasil.com.br/brasil/adriana-colloca-da-abevd-venda-direta-esta-mais-digital-mais-jovem-e-cada-vez-mais-feminina/), [2](https://www.idinheiro.com.br/ganhar-dinheiro/revenda/como-ser-revendedora-natura-e-ganhar-renda-extra/), [3](https://neon.com.br/aprenda/mei/como-revender-boticario/), [4](https://www.serasa.com.br/limpa-nome-online/blog/quanto-ganha-uma-revendedora/)
- **Instalação de câmeras e interfones.** Mantida no repertório do pago, por decisão sua.
- **Testes de software e aplicativos (freelancer).** Existe demanda, mas a maior parte pede inglês técnico, cadastro em plataformas internacionais e tem poucos testes avulsos. Barreira comercial alta para iniciantes. Recomendação: avaliar no pago. Fontes: [1](https://monitordomercado.com.br/noticias/348846-erros-cacados-antes-do-prejuizo-e-pagamento-em-dolar-transformam-esta-funcao-na-porta-de-entrada-do-mercado-global/)
- **Pesquisa, cotação e negociação com fornecedores (para pequenos negócios).** Hipótese de D1 para Comandante + Pioneiro. Encontrei plataformas de cotação usadas pelas próprias empresas e vagas fixas de comprador, mas nenhum pedido observável de serviço avulso de cotação feito por pessoa física. Sem compradores identificáveis, fica fora.
- **Organização de compras coletivas.** Hipótese de D1. Não encontrei demanda observável por alguém que organize compras coletivas como serviço pago; o modelo comum é a própria pessoa revender (sobreposto à revenda por atacado, já descartada) e envolve guardar dinheiro e mercadoria de terceiros. Fica fora.
- **Coordenação de produção de ensaios fotográficos.** Hipótese de D1. A demanda é pelo fotógrafo; a produção de ensaio aparece como parte do serviço do próprio fotógrafo ou de agências, sem pedidos avulsos observáveis para quem está começando. Fica fora.
- **Coordenação de inventários de estoque.** Hipótese de D1. Inventário é feito por equipe própria da loja ou por empresas especializadas com contrato; não encontrei contratação de pessoa física avulsa para coordenar. Fica fora.
- **Recrutamento de participantes para pesquisas e eventos.** Investigada para Comandante + Pioneiro. A demanda existe dentro de institutos e agências, com vínculo; não encontrei serviço avulso acessível. Fica fora.
- **Apoio à inauguração de lojas e ações promocionais.** Investigada para Comandante + Pioneiro. As vagas são de promotor por diária, função de execução sobreposta à recepção de eventos (RE095); o vínculo com coordenação e iniciativa seria fraco. Fica fora.
- **Organização de confraternizações e eventos internos de pequenas empresas.** Investigada para Comandante + Pioneiro. Existe a categoria no GetNinjas e o oHub cita agências entre R$ 2.000 e R$ 5.000, mas não encontrei dado de volume para quem atua sozinha, e ela se sobrepõe à RE085 (assessoria no dia) e à RE106 (líder de equipe por diária). Por decisão sua, não entra; o par fica com 10. Fontes: [1](https://www.getninjas.com.br/eventos/organizacao-de-eventos/corporativo), [2](https://www.ohub.com.br/mkt/eventos-corporativos)
- **Organização de festas infantis em casa.** Encontrei preços de referência (GetNinjas: decoração com média de R$ 2.000; recreador a partir de R$ 150 por hora), mas nenhum dado de volume para quem coordena a festa; também se sobrepõe à assessoria do dia (RE085). Fontes: [1](https://www.getninjas.com.br/eventos/decoracao/preco/decoracao-de-festa), [2](https://www.getninjas.com.br/eventos/animacao-de-festas/recreacao-infantil/sp/sao-paulo)
- **Apoio de produção de eventos por diária.** Existem vagas de diária (ex.: R$ 220), mas a função é de execução e se sobrepõe à recepção de eventos (RE095); o vínculo com coordenação seria fraco. Fontes: [1](https://br.indeed.com/freelancer-para-eventos-vagas-jobs?fromage=3)
- **Venda de desapegos de terceiros por comissão (consignação).** Não encontrei serviço individual organizado com demanda observável; fica como variação possível da revenda (RE097).
- **Revenda de produtos de atacado em grupos de WhatsApp.** Demanda existe, mas exige estoque, viagem ou frete até o atacado e prospecção constante; não encontrei dados confiáveis de margem. Mesmos riscos da venda por catálogo, com mais investimento. Recomendação: avaliar no pago. Fontes: [1](https://braziljournal.com/sacoleiros-do-bras-seus-problemas-acabaram), [2](https://blog.cielo.com.br/empreender/como-comprar-roupas-direto-da-fabrica-para-revender/)
- **Criação de loja online em plataformas prontas.** As plataformas oferecem criação gratuita e assistida, e não encontrei evidência de demanda por esse serviço avulso para iniciantes. Fica fora. Fontes: [1](https://mercadoeconsumo.com.br/12/06/2023/noticias/nuvemshop-lanca-iniciativa-gratuita-de-criacao-de-lojas-online-para-empreendedores/?noamp=mobile)
- **Cliente oculto.** Excluído por decisão sua.
- **Achadinhos como afiliado (RE086) e automações sem programação (RE057).** Mantidos no repertório do pago, por decisão sua.

---

## 5. Revisão dos vínculos das 35 rendas anteriores

**Critério:**
- **âncora** = a atividade depende da habilidade;
- **apoio** = a habilidade ajuda de forma concreta;
- as "associações ampliadas" do pacote foram reavaliadas uma a uma; as que se sustentaram viraram apoio com justificativa, e as demais saíram.

| Renda | Âncoras antes | Âncoras agora | Mudança relevante |
|---|---|---|---|
| RE004 Planilhas simples sob encomenda | Organização de informações, Planejamento | Organização de informações | sai: Planejamento; entra: — |
| RE006 Planilha financeira pronta e nichada | Organização de informações, Planejamento | Organização de informações | sai: Planejamento; entra: — |
| RE010 Planner digital para uma necessidade específica | Planejamento, Organização de informações, Composição | Composição, Planejamento | sai: Organização de informações; entra: — |
| RE025 Logo básico para negócio iniciante | Criação de conceitos, Personalização, Composição | Criação de conceitos, Criação de identidade, Composição | sai: Personalização; entra: Criação de identidade |
| RE029 Capas para vídeos do YouTube | Composição, Criação de conceitos, Experimentação | Composição, Criação de conceitos | sai: Experimentação; entra: — |
| RE032 Edição de vídeos curtos | Produção consistente, Composição | Composição, Construção narrativa | sai: Produção consistente; entra: Construção narrativa |
| RE062 Aulas particulares | Explicação, Escuta ativa | Explicação, Escuta ativa, Adaptação de linguagem | sai: —; entra: Adaptação de linguagem |
| RE067 Vídeos UGC para marcas | Explicação, Experimentação, Criação de conceitos | Explicação, Apresentação oral | sai: Criação de conceitos, Experimentação; entra: Apresentação oral |
| RE068 Correção de planilhas com erro | Diagnóstico, Otimização | Diagnóstico, Reparo | sai: Otimização; entra: Reparo |
| RE069 Cadastro de produtos em marketplaces | Produção consistente, Organização de informações, Execução sob prazo | Produção consistente, Organização de informações | sai: Execução sob prazo; entra: — |
| RE075 Suporte de informática no bairro | Diagnóstico, Adaptação de rota | Diagnóstico, Reparo | sai: Adaptação de rota; entra: Reparo |
| RE077 Configuração do Perfil da Empresa no Google | Organização de informações, Identificação de oportunidades | Organização de informações | sai: Identificação de oportunidades; entra: — |
| RE079 Correção de redações para ENEM e vestibular | Explicação, Comunicação escrita clara | Explicação, Comunicação escrita clara, Dar feedback | sai: —; entra: Dar feedback |
| RE083 Tradução de textos | Comunicação escrita clara | Comunicação escrita clara, Adaptação de linguagem | sai: —; entra: Adaptação de linguagem |
| RE084 Diagramação de e-books e apostilas | Composição, Organização de informações, Produção consistente | Composição, Organização de informações | sai: Produção consistente; entra: — |
| RE088 Montagem de vídeo de aniversário, casamento ou viagem | Personalização, Composição | Personalização, Composição, Construção narrativa | sai: —; entra: Construção narrativa |
| RE089 Restauração e melhoria de fotos antigas | Diagnóstico, Otimização | Reparo, Refinamento | sai: Diagnóstico, Otimização; entra: Refinamento, Reparo |
| RE091 Configuração de celular novo e transferência de arquivos | Organização de informações, Diagnóstico, Explicação | Sequenciamento de execução, Explicação | sai: Organização de informações, Diagnóstico; entra: Sequenciamento de execução |
| RE092 Kit de festa imprimível para vender | Composição, Criação de conceitos, Produção consistente | Composição, Criação de conceitos | sai: Produção consistente; entra: — |
| RE093 Personal organizer residencial | Organização de informações, Planejamento | Planejamento | sai: Organização de informações; entra: — |
| RE094 Organização de mudança | Planejamento, Coordenação de tarefas, Acompanhamento de responsabilidades | Planejamento, Sequenciamento de execução, Coordenação de tarefas | sai: Acompanhamento de responsabilidades; entra: Sequenciamento de execução |
| RE095 Recepção ou apoio de evento por diária | Coordenação de tarefas, Acompanhamento de responsabilidades, Escuta ativa | Construção de relacionamento | sai: Acompanhamento de responsabilidades, Coordenação de tarefas, Escuta ativa; entra: Construção de relacionamento |

As outras 13 rendas mantiveram as âncoras; nelas mudaram só os apoios: RE009, RE012, RE021, RE024, RE028, RE030, RE031, RE039, RE056, RE078, RE082, RE087, RE090.

Os 8 vínculos fracos da v2 foram removidos ou rebaixados:
- RE095 ↔ Coordenação de tarefas e Acompanhamento de responsabilidades;
- RE089 ↔ Diagnóstico e Otimização (a restauração agora se apoia em Reparo e Refinamento);
- RE075 ↔ Adaptação de rota;
- RE077 ↔ Identificação de oportunidades;
- RE067 ↔ Experimentação;
- RE029 ↔ Experimentação (que virou apoio, porque testar capas é uma prática concreta).

A justificativa de cada vínculo está nos dados (`link_reasons`).

---

## 6. Nova matriz (21 pares × 12)

As duas direções de cada par recebem as mesmas 12 rendas, na mesma ordem.

**Legenda:**
- **D** = destaque; **+** = adicional;
- ★ = habilidade exibida na tela;

### Estrategista + Criador (`PAIR_EST_CRI`) — 12 de 12

Habilidades exibidas: Composição, Criação de conceitos, Personalização, Curadoria estratégica, Diferenciação estratégica, Transformação de ideia em proposta, Organização de informações, Pesquisa, Planejamento.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Roteiro de viagem personalizado `RE009` | Organização de informações · Pesquisa · Planejamento | ★ Organização de informações: entregar um roteiro claro, dia a dia; ★ Pesquisa: pesquisar atrações, deslocamentos e horários atualizados; ★ Planejamento: distribuir os passeios pelos dias e pelo orçamento |
| D | Montagem de álbum digital `RE090` | Composição · Personalização · Organização de informações | ★ Composição: diagramar fotos e textos nas páginas; ★ Personalização: adaptar o álbum ao estilo do cliente; ★ Organização de informações: organizar as fotos por ordem e tema |
| D | Kit digital personalizado para festas `RE087` | Composição · Criação de conceitos · Personalização | ★ Composição: montar peças visuais que funcionam juntas; ★ Criação de conceitos: definir o conceito do tema; ★ Personalização: adaptar o kit ao tema e ao nome do aniversariante |
| D | Logo básico para negócio iniciante `RE025` | Composição · Criação de conceitos | ★ Composição: compor símbolo, letras e cores; ★ Criação de conceitos: transformar a ideia do negócio em conceito visual; ★ Personalização: adaptar ao público do cliente |
| + | Montagem de vídeo de aniversário, casamento ou viagem `RE088` |  | ★ Composição: combinar fotos, vídeos, música e texto; ★ Personalização: fazer o vídeo com a cara da pessoa homenageada; ★ Organização de informações: organizar o material bruto recebido |
| + | Criação e reformatação de apresentações `RE021` |  | ★ Composição: montar slides visualmente equilibrados; ★ Organização de informações: organizar o conteúdo em uma sequência lógica; ★ Transformação de ideia em proposta: transformar um conteúdo solto em proposta apresentável |
| + | Cestas e kits de presente por encomenda `RE103` |  | ★ Composição: combinar itens, embalagem e apresentação; ★ Personalização: montar a cesta para a pessoa presenteada; ★ Pesquisa: pesquisar fornecedores e custos |
| + | Convites digitais personalizados `RE024` |  | ★ Composição: combinar imagem, texto e cores; ★ Personalização: adaptar o convite ao tema e à família; Criação de identidade: criar um tema reconhecível para a festa |
| + | Cardápios digitais `RE031` |  | ★ Composição: montar um cardápio visualmente claro; ★ Organização de informações: organizar categorias, preços e opções; Criação de identidade: manter a identidade visual do negócio |
| + | Capas para vídeos do YouTube `RE029` |  | ★ Composição: compor imagem e título para chamar o clique; ★ Criação de conceitos: traduzir o tema do vídeo em uma ideia visual; Diferenciação: destacar a capa entre outras |
| + | Diagramação de e-books e apostilas `RE084` |  | ★ Composição: diagramar páginas, títulos e imagens; ★ Organização de informações: organizar a estrutura do conteúdo; Refinamento: cuidar do acabamento |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Organização de informações: organizar a lista com os dados combinados; ★ Pesquisa: pesquisar empresas que se encaixam no perfil pedido; Comparação de opções: filtrar pelos critérios do cliente |

### Estrategista + Realizador (`PAIR_EST_REA`) — 12 de 12

Habilidades exibidas: Priorização para ação, Transformação de análise em ação, Redução estratégica de escopo, Organização de informações, Pesquisa, Planejamento, Execução sob prazo, Organização de tarefas, Produção consistente.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Roteiro de viagem personalizado `RE009` | Organização de informações · Pesquisa · Planejamento | ★ Organização de informações: entregar um roteiro claro, dia a dia; ★ Pesquisa: pesquisar atrações, deslocamentos e horários atualizados; ★ Planejamento: distribuir os passeios pelos dias e pelo orçamento |
| D | Cadastro de produtos em marketplaces `RE069` | Organização de informações · Produção consistente | ★ Organização de informações: organizar variações, preços e categorias; ★ Produção consistente: cadastrar muitos produtos no mesmo padrão; ★ Execução sob prazo: entregar o pacote de cadastros no prazo |
| D | Formatação de trabalhos nas normas ABNT `RE078` | Organização de informações · Produção consistente | ★ Organização de informações: estruturar sumário, citações e referências; ★ Produção consistente: aplicar o mesmo padrão em todas as páginas sem falhas; ★ Execução sob prazo: entregar antes da data de depósito do trabalho |
| D | Pesquisa e montagem de listas de potenciais clientes `RE109` | Organização de informações · Pesquisa | ★ Organização de informações: organizar a lista com os dados combinados; ★ Pesquisa: pesquisar empresas que se encaixam no perfil pedido; ★ Produção consistente: entregar o lote no volume combinado |
| + | Assistente virtual para pequenos negócios `RE096` |  | ★ Organização de tarefas: transformar pedidos do cliente em tarefas claras; ★ Organização de informações: organizar arquivos, planilhas e informações; ★ Execução sob prazo: cumprir prazos combinados |
| + | Digitalização e organização de documentos e recordações `RE082` |  | ★ Organização de informações: nomear e organizar os arquivos para serem encontrados; ★ Produção consistente: digitalizar e digitar muitos itens no mesmo padrão; Sequenciamento de execução: definir a ordem de trabalho do acervo |
| + | Organização de mudança `RE094` |  | ★ Planejamento: planejar etapas, caixas e prazos da mudança; ★ Execução sob prazo: cumprir a data da mudança; Sequenciamento de execução: definir a ordem prática de embalar e desembalar |
| + | Planilhas simples sob encomenda `RE004` |  | ★ Organização de informações: estruturar os dados da planilha; ★ Planejamento: prever o que o cliente vai precisar controlar; Mapeamento de processos: entender o fluxo de pedidos, estoque ou gastos |
| + | Assistente de lançamento de cursos online `RE108` |  | ★ Execução sob prazo: fazer cada etapa acontecer antes da abertura das vendas; ★ Planejamento: montar o cronograma de trás para frente; ★ Organização de tarefas: transformar o cronograma em tarefas claras |
| + | Montagem de móveis `RE100` |  | ★ Execução sob prazo: concluir no horário combinado; ★ Produção consistente: montar várias peças mantendo o padrão; Sequenciamento de execução: seguir a ordem de montagem do manual |
| + | Diagramação de e-books e apostilas `RE084` |  | ★ Organização de informações: organizar a estrutura do conteúdo; ★ Produção consistente: manter o padrão em muitas páginas |
| + | Configuração de celular novo e transferência de arquivos `RE091` |  | ★ Organização de informações: organizar contatos, fotos e arquivos transferidos; Sequenciamento de execução: seguir a ordem certa: backup, transferência, configuração |

### Estrategista + Comunicador (`PAIR_EST_COM`) — 12 de 12

Habilidades exibidas: Comunicação escrita clara, Escuta ativa, Explicação, Estruturação de argumentos, Síntese para decisão, Comunicação de cenários, Organização de informações, Pesquisa, Planejamento.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Roteiro de viagem personalizado `RE009` | Organização de informações · Pesquisa · Planejamento | ★ Organização de informações: entregar um roteiro claro, dia a dia; ★ Pesquisa: pesquisar atrações, deslocamentos e horários atualizados; ★ Planejamento: distribuir os passeios pelos dias e pelo orçamento |
| D | Aulas particulares `RE062` | Escuta ativa · Explicação | ★ Escuta ativa: perceber as dúvidas reais do aluno durante a aula; ★ Explicação: explicar o conteúdo de forma que o aluno entenda; ★ Planejamento: planejar a sequência das aulas |
| D | Refazer currículo `RE030` | Comunicação escrita clara · Organização de informações | ★ Comunicação escrita clara: escrever experiências de forma clara e objetiva; ★ Organização de informações: organizar a trajetória em seções fáceis de ler; ★ Estruturação de argumentos: estruturar os argumentos de por que contratar a pessoa |
| D | Correção de redações para ENEM e vestibular `RE079` | Comunicação escrita clara · Explicação | ★ Comunicação escrita clara: dominar a escrita que está sendo avaliada; ★ Explicação: explicar o que tirou ponto e como melhorar; Dar feedback: devolver comentários claros e úteis |
| + | Criação e reformatação de apresentações `RE021` |  | ★ Organização de informações: organizar o conteúdo em uma sequência lógica; ★ Estruturação de argumentos: estruturar os argumentos da apresentação; Síntese para o receptor: deixar em cada slide só o que a plateia precisa |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Organização de informações: organizar a lista com os dados combinados; ★ Pesquisa: pesquisar empresas que se encaixam no perfil pedido; Comparação de opções: filtrar pelos critérios do cliente |
| + | Recepção ou apoio de evento por diária `RE095` |  | ★ Escuta ativa: entender o que cada convidado precisa; ★ Explicação: orientar convidados com clareza; Construção de relacionamento: receber bem e criar confiança com os convidados |
| + | Planilhas simples sob encomenda `RE004` |  | ★ Organização de informações: estruturar os dados da planilha; ★ Planejamento: prever o que o cliente vai precisar controlar; Mapeamento de processos: entender o fluxo de pedidos, estoque ou gastos |
| + | Vídeos UGC para marcas `RE067` |  | ★ Explicação: demonstrar o produto de forma clara; Apresentação oral: falar com naturalidade para a câmera |
| + | Tradução de textos `RE083` |  | ★ Comunicação escrita clara: escrever com clareza no idioma de destino; Adaptação de linguagem: adaptar expressões ao idioma e ao público |
| + | Cadastro de produtos em marketplaces `RE069` |  | ★ Organização de informações: organizar variações, preços e categorias; ★ Comunicação escrita clara: escrever títulos e descrições claros |
| + | Configuração do WhatsApp Business `RE056` |  | ★ Organização de informações: organizar catálogo, etiquetas e respostas; ★ Comunicação escrita clara: escrever mensagens automáticas claras |

### Estrategista + Comandante (`PAIR_EST_CMD`) — 12 de 12

Habilidades exibidas: Acompanhamento de responsabilidades, Condução de reuniões, Coordenação de tarefas, Tomada de decisão estruturada, Transformação de direção em ação, Distribuição estratégica de recursos, Organização de informações, Pesquisa, Planejamento.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Roteiro de viagem personalizado `RE009` | Organização de informações · Pesquisa · Planejamento | ★ Organização de informações: entregar um roteiro claro, dia a dia; ★ Pesquisa: pesquisar atrações, deslocamentos e horários atualizados; ★ Planejamento: distribuir os passeios pelos dias e pelo orçamento |
| D | Assessoria no dia de festas e casamentos `RE085` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada fornecedor cumpriu o combinado; ★ Coordenação de tarefas: coordenar fornecedores e equipe no dia; ★ Condução de reuniões: alinhar cronograma com noivos ou família antes do evento |
| D | Coordenação de equipe de apoio para eventos `RE106` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada pessoa está cumprindo sua função; ★ Coordenação de tarefas: fazer as funções da equipe funcionarem juntas; Delegação: distribuir funções entre garçons, recepção e apoio |
| D | Organização de mudança `RE094` | Coordenação de tarefas · Planejamento | ★ Coordenação de tarefas: coordenar quem embala, quem transporta e em que ordem; ★ Planejamento: planejar etapas, caixas e prazos da mudança; ★ Acompanhamento de responsabilidades: conferir se cada pessoa ou empresa fez sua parte |
| + | Apoio operacional a workshops, aulas e eventos online `RE107` |  | ★ Condução de reuniões: conduzir a abertura, os intervalos e as dinâmicas da sessão; ★ Coordenação de tarefas: coordenar palestrante, participantes e materiais; ★ Acompanhamento de responsabilidades: conferir se cada pessoa fez sua parte antes de começar |
| + | Assistente de lançamento de cursos online `RE108` |  | ★ Acompanhamento de responsabilidades: cobrar entregas de designer, editor e especialista; ★ Coordenação de tarefas: coordenar tarefas de várias pessoas até a data do lançamento; ★ Transformação de direção em ação: transformar a estratégia em tarefas e responsáveis |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Coordenação de tarefas: coordenar expositores, montagem e horários; ★ Acompanhamento de responsabilidades: conferir se cada expositor cumpriu o combinado; Coordenação de atividades simultâneas: cuidar de várias frentes no dia da feira |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Organização de informações: organizar a lista com os dados combinados; ★ Pesquisa: pesquisar empresas que se encaixam no perfil pedido; Comparação de opções: filtrar pelos critérios do cliente |
| + | Assistente virtual para pequenos negócios `RE096` |  | ★ Acompanhamento de responsabilidades: cobrar retornos de fornecedores e clientes em nome do negócio; ★ Coordenação de tarefas: organizar agenda e compromissos entre várias pessoas; ★ Organização de informações: organizar arquivos, planilhas e informações |
| + | Planilhas simples sob encomenda `RE004` |  | ★ Organização de informações: estruturar os dados da planilha; ★ Planejamento: prever o que o cliente vai precisar controlar; Mapeamento de processos: entender o fluxo de pedidos, estoque ou gastos |
| + | Refazer currículo `RE030` |  | ★ Organização de informações: organizar a trajetória em seções fáceis de ler; Síntese: resumir a experiência no que importa para a vaga |
| + | Cardápios digitais `RE031` |  | ★ Organização de informações: organizar categorias, preços e opções |

### Estrategista + Pioneiro (`PAIR_EST_PIO`) — 12 de 12

Habilidades exibidas: Exploração com critérios, Leitura estratégica de testes, Validação antes de expandir, Organização de informações, Pesquisa, Planejamento, Adaptação de rota, Identificação de oportunidades, Experimentação.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Roteiro de viagem personalizado `RE009` | Organização de informações · Pesquisa · Planejamento | ★ Organização de informações: entregar um roteiro claro, dia a dia; ★ Pesquisa: pesquisar atrações, deslocamentos e horários atualizados; ★ Planejamento: distribuir os passeios pelos dias e pelo orçamento |
| D | Pesquisa e montagem de listas de potenciais clientes `RE109` | Organização de informações · Pesquisa · Identificação de oportunidades | ★ Organização de informações: organizar a lista com os dados combinados; ★ Pesquisa: pesquisar empresas que se encaixam no perfil pedido; ★ Identificação de oportunidades: identificar empresas com potencial para o cliente |
| D | Revenda de desapegos e brechó online `RE097` | Identificação de oportunidades · Experimentação | ★ Identificação de oportunidades: garimpar peças com bom potencial de revenda; ★ Experimentação: começar com poucas peças e aprender com o que vende; ★ Pesquisa: pesquisar preços de referência |
| D | Otimização de anúncios em marketplaces `RE098` | Experimentação | ★ Experimentação: testar títulos, fotos e preços; ★ Leitura estratégica de testes: ler o resultado dos testes; ★ Pesquisa: pesquisar palavras de busca e concorrentes |
| + | Planilhas simples sob encomenda `RE004` |  | ★ Organização de informações: estruturar os dados da planilha; ★ Planejamento: prever o que o cliente vai precisar controlar; Mapeamento de processos: entender o fluxo de pedidos, estoque ou gastos |
| + | Planilha financeira pronta e nichada `RE006` |  | ★ Organização de informações: estruturar categorias e cálculos da planilha; ★ Planejamento: pensar no uso mês a mês; Teste de aceitação: testar se o público compra antes de investir mais |
| + | Personal organizer residencial `RE093` |  | ★ Planejamento: planejar categorias, etapas e o resultado do espaço; Descoberta de novos usos: encontrar novos usos para móveis e objetos |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Identificação de oportunidades: perceber condomínios e públicos sem esse tipo de feira; ★ Experimentação: testar a primeira edição antes de repetir; Abertura de caminhos: abrir um canal de venda onde não existia |
| + | Refazer currículo `RE030` |  | ★ Organização de informações: organizar a trajetória em seções fáceis de ler; Síntese: resumir a experiência no que importa para a vaga |
| + | Cardápios digitais `RE031` |  | ★ Organização de informações: organizar categorias, preços e opções |
| + | Cadastro de produtos em marketplaces `RE069` |  | ★ Organização de informações: organizar variações, preços e categorias |
| + | Criação e reformatação de apresentações `RE021` |  | ★ Organização de informações: organizar o conteúdo em uma sequência lógica |

### Estrategista + Solucionador (`PAIR_EST_SOL`) — 12 de 12

Habilidades exibidas: Priorização de gargalos, Resolução pela causa, Avaliação de impacto da solução, Organização de informações, Pesquisa, Planejamento, Diagnóstico, Melhoria de processo, Otimização.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Roteiro de viagem personalizado `RE009` | Organização de informações · Pesquisa · Planejamento | ★ Organização de informações: entregar um roteiro claro, dia a dia; ★ Pesquisa: pesquisar atrações, deslocamentos e horários atualizados; ★ Planejamento: distribuir os passeios pelos dias e pelo orçamento |
| D | Otimização de anúncios em marketplaces `RE098` | Diagnóstico · Otimização | ★ Diagnóstico: descobrir por que um anúncio não vende; ★ Otimização: melhorar anúncios que já estão no ar; ★ Priorização de gargalos: achar o ponto que mais trava as vendas |
| D | Pesquisa e montagem de listas de potenciais clientes `RE109` | Organização de informações · Pesquisa | ★ Organização de informações: organizar a lista com os dados combinados; ★ Pesquisa: pesquisar empresas que se encaixam no perfil pedido; Comparação de opções: filtrar pelos critérios do cliente |
| D | Configuração do WhatsApp Business `RE056` | Organização de informações · Melhoria de processo | ★ Organização de informações: organizar catálogo, etiquetas e respostas; ★ Melhoria de processo: criar mensagens automáticas que reduzem retrabalho |
| + | Correção de planilhas com erro `RE068` |  | ★ Diagnóstico: descobrir por que o total ou a fórmula está errado; ★ Resolução pela causa: corrigir pela causa, não pelo sintoma; ★ Otimização: simplificar a planilha que já funciona |
| + | Planilhas simples sob encomenda `RE004` |  | ★ Organização de informações: estruturar os dados da planilha; ★ Planejamento: prever o que o cliente vai precisar controlar; ★ Melhoria de processo: reduzir o retrabalho de controle do cliente |
| + | Pequenos reparos domésticos `RE099` |  | ★ Diagnóstico: descobrir a causa do problema na casa; Reparo: corrigir a falha concreta; Prevenção de falhas: apontar o que pode dar problema depois |
| + | Suporte de informática no bairro `RE075` |  | ★ Diagnóstico: descobrir por que o computador, a internet ou a impressora falham; Reparo: corrigir a falha concreta; Manutenção: fazer ajustes preventivos |
| + | Personal organizer residencial `RE093` |  | ★ Planejamento: planejar categorias, etapas e o resultado do espaço; ★ Otimização: fazer o espaço que já é usado ficar mais simples de usar; Adaptação funcional: ajustar a organização ao espaço disponível |
| + | Ajustes e pequenos consertos de roupas `RE104` |  | ★ Diagnóstico: avaliar o que precisa ser ajustado; Reparo: consertar rasgos, zíperes e costuras; Adaptação funcional: adaptar a peça ao uso |
| + | Formatação de trabalhos nas normas ABNT `RE078` |  | ★ Organização de informações: estruturar sumário, citações e referências; Verificação de funcionamento: conferir se as normas foram aplicadas |
| + | Configuração de celular novo e transferência de arquivos `RE091` |  | ★ Organização de informações: organizar contatos, fotos e arquivos transferidos; ★ Diagnóstico: resolver o que não transferiu; Verificação de funcionamento: conferir se tudo passou e está funcionando |

### Criador + Realizador (`PAIR_CRI_REA`) — 12 de 12

Habilidades exibidas: Composição, Criação de conceitos, Personalização, Materialização de ideias, Refinamento para entrega, Desenvolvimento de produto autoral, Execução sob prazo, Organização de tarefas, Produção consistente.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Kit digital personalizado para festas `RE087` | Composição · Criação de conceitos · Personalização | ★ Composição: montar peças visuais que funcionam juntas; ★ Criação de conceitos: definir o conceito do tema; ★ Personalização: adaptar o kit ao tema e ao nome do aniversariante |
| D | Cestas e kits de presente por encomenda `RE103` | Composição · Personalização | ★ Composição: combinar itens, embalagem e apresentação; ★ Personalização: montar a cesta para a pessoa presenteada; ★ Materialização de ideias: materializar o pedido do cliente |
| D | Logo básico para negócio iniciante `RE025` | Composição · Criação de conceitos | ★ Composição: compor símbolo, letras e cores; ★ Criação de conceitos: transformar a ideia do negócio em conceito visual; ★ Personalização: adaptar ao público do cliente |
| D | Tratamento de fotos de produtos `RE028` | Composição · Produção consistente | ★ Composição: enquadrar, recortar e ajustar a imagem; ★ Produção consistente: tratar lotes de fotos no mesmo padrão; Refinamento: ajustar luz, cor e detalhes |
| + | Convites digitais personalizados `RE024` |  | ★ Composição: combinar imagem, texto e cores; ★ Personalização: adaptar o convite ao tema e à família; ★ Materialização de ideias: transformar a ideia do cliente em peça pronta |
| + | Montagem de vídeo de aniversário, casamento ou viagem `RE088` |  | ★ Composição: combinar fotos, vídeos, música e texto; ★ Personalização: fazer o vídeo com a cara da pessoa homenageada; Construção narrativa: contar a história em sequência |
| + | Edição de vídeos curtos `RE032` |  | ★ Composição: combinar imagem, texto e som no vídeo; ★ Execução sob prazo: entregar a tempo da publicação; ★ Produção consistente: editar vários vídeos mantendo o padrão do cliente |
| + | Formatação de trabalhos nas normas ABNT `RE078` |  | ★ Produção consistente: aplicar o mesmo padrão em todas as páginas sem falhas; ★ Refinamento para entrega: acertar detalhes de formatação sem atrasar a entrega; ★ Execução sob prazo: entregar antes da data de depósito do trabalho |
| + | Montagem de álbum digital `RE090` |  | ★ Composição: diagramar fotos e textos nas páginas; ★ Personalização: adaptar o álbum ao estilo do cliente; Curadoria: selecionar as fotos que entram |
| + | Kit de festa imprimível para vender `RE092` |  | ★ Composição: montar as peças do kit; ★ Criação de conceitos: definir o tema do kit; ★ Desenvolvimento de produto autoral: transformar a ideia em algo vendável |
| + | Planner digital para uma necessidade específica `RE010` |  | ★ Composição: diagramar as páginas do planner; ★ Desenvolvimento de produto autoral: transformar a ideia em algo vendável; ★ Organização de tarefas: estruturar listas e tarefas |
| + | Capas para vídeos do YouTube `RE029` |  | ★ Composição: compor imagem e título para chamar o clique; ★ Criação de conceitos: traduzir o tema do vídeo em uma ideia visual; Diferenciação: destacar a capa entre outras |

### Criador + Comunicador (`PAIR_CRI_COM`) — 12 de 12

Habilidades exibidas: Comunicação escrita clara, Escuta ativa, Explicação, Composição, Criação de conceitos, Personalização, Narrativa com identidade, Adaptação criativa de mensagem, Conceituação de comunicação.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Kit digital personalizado para festas `RE087` | Composição · Criação de conceitos · Personalização | ★ Composição: montar peças visuais que funcionam juntas; ★ Criação de conceitos: definir o conceito do tema; ★ Personalização: adaptar o kit ao tema e ao nome do aniversariante |
| D | Montagem de vídeo de aniversário, casamento ou viagem `RE088` | Composição · Personalização | ★ Composição: combinar fotos, vídeos, música e texto; ★ Personalização: fazer o vídeo com a cara da pessoa homenageada; ★ Narrativa com identidade: dar identidade à narrativa |
| D | Logo básico para negócio iniciante `RE025` | Composição · Criação de conceitos | ★ Composição: compor símbolo, letras e cores; ★ Criação de conceitos: transformar a ideia do negócio em conceito visual; ★ Personalização: adaptar ao público do cliente |
| D | Aulas particulares `RE062` | Escuta ativa · Explicação | ★ Escuta ativa: perceber as dúvidas reais do aluno durante a aula; ★ Explicação: explicar o conteúdo de forma que o aluno entenda; Adaptação de linguagem: ajustar a explicação ao nível de cada aluno |
| + | Montagem de álbum digital `RE090` |  | ★ Composição: diagramar fotos e textos nas páginas; ★ Personalização: adaptar o álbum ao estilo do cliente; ★ Narrativa com identidade: dar identidade à narrativa do álbum |
| + | Vídeos UGC para marcas `RE067` |  | ★ Explicação: demonstrar o produto de forma clara; ★ Conceituação de comunicação: definir o conceito da mensagem; Apresentação oral: falar com naturalidade para a câmera |
| + | Correção de redações para ENEM e vestibular `RE079` |  | ★ Comunicação escrita clara: dominar a escrita que está sendo avaliada; ★ Explicação: explicar o que tirou ponto e como melhorar; Dar feedback: devolver comentários claros e úteis |
| + | Edição de vídeos curtos `RE032` |  | ★ Composição: combinar imagem, texto e som no vídeo; ★ Adaptação criativa de mensagem: adaptar o conteúdo ao formato curto das redes; Construção narrativa: dar ritmo e sequência ao que foi gravado |
| + | Tradução de textos `RE083` |  | ★ Comunicação escrita clara: escrever com clareza no idioma de destino; ★ Adaptação criativa de mensagem: adaptar a mensagem sem perder o sentido; Adaptação de linguagem: adaptar expressões ao idioma e ao público |
| + | Convites digitais personalizados `RE024` |  | ★ Composição: combinar imagem, texto e cores; ★ Personalização: adaptar o convite ao tema e à família; Criação de identidade: criar um tema reconhecível para a festa |
| + | Cestas e kits de presente por encomenda `RE103` |  | ★ Composição: combinar itens, embalagem e apresentação; ★ Personalização: montar a cesta para a pessoa presenteada; Curadoria: escolher itens que combinam com a ocasião |
| + | Capas para vídeos do YouTube `RE029` |  | ★ Composição: compor imagem e título para chamar o clique; ★ Criação de conceitos: traduzir o tema do vídeo em uma ideia visual; Diferenciação: destacar a capa entre outras |

### Criador + Comandante (`PAIR_CRI_CMD`) — 12 de 12

Habilidades exibidas: Acompanhamento de responsabilidades, Condução de reuniões, Coordenação de tarefas, Composição, Criação de conceitos, Personalização, Direção criativa, Transformação de visão em briefing, Padronização de identidade.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Kit digital personalizado para festas `RE087` | Composição · Criação de conceitos · Personalização | ★ Composição: montar peças visuais que funcionam juntas; ★ Criação de conceitos: definir o conceito do tema; ★ Personalização: adaptar o kit ao tema e ao nome do aniversariante |
| D | Logo básico para negócio iniciante `RE025` | Composição · Criação de conceitos | ★ Composição: compor símbolo, letras e cores; ★ Criação de conceitos: transformar a ideia do negócio em conceito visual; ★ Personalização: adaptar ao público do cliente |
| D | Coordenação de equipe de apoio para eventos `RE106` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada pessoa está cumprindo sua função; ★ Coordenação de tarefas: fazer as funções da equipe funcionarem juntas; Delegação: distribuir funções entre garçons, recepção e apoio |
| D | Assessoria no dia de festas e casamentos `RE085` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada fornecedor cumpriu o combinado; ★ Coordenação de tarefas: coordenar fornecedores e equipe no dia; ★ Condução de reuniões: alinhar cronograma com noivos ou família antes do evento |
| + | Apoio operacional a workshops, aulas e eventos online `RE107` |  | ★ Condução de reuniões: conduzir a abertura, os intervalos e as dinâmicas da sessão; ★ Coordenação de tarefas: coordenar palestrante, participantes e materiais; ★ Acompanhamento de responsabilidades: conferir se cada pessoa fez sua parte antes de começar |
| + | Montagem de vídeo de aniversário, casamento ou viagem `RE088` |  | ★ Composição: combinar fotos, vídeos, música e texto; ★ Personalização: fazer o vídeo com a cara da pessoa homenageada; Construção narrativa: contar a história em sequência |
| + | Kit de festa imprimível para vender `RE092` |  | ★ Composição: montar as peças do kit; ★ Criação de conceitos: definir o tema do kit; ★ Padronização de identidade: manter as peças coordenadas |
| + | Montagem de álbum digital `RE090` |  | ★ Composição: diagramar fotos e textos nas páginas; ★ Personalização: adaptar o álbum ao estilo do cliente; Curadoria: selecionar as fotos que entram |
| + | Capas para vídeos do YouTube `RE029` |  | ★ Composição: compor imagem e título para chamar o clique; ★ Criação de conceitos: traduzir o tema do vídeo em uma ideia visual; Diferenciação: destacar a capa entre outras |
| + | Tratamento de fotos de produtos `RE028` |  | ★ Composição: enquadrar, recortar e ajustar a imagem; ★ Padronização de identidade: manter as fotos da loja padronizadas; Refinamento: ajustar luz, cor e detalhes |
| + | Diagramação de e-books e apostilas `RE084` |  | ★ Composição: diagramar páginas, títulos e imagens; ★ Padronização de identidade: padronizar a identidade visual do material; Refinamento: cuidar do acabamento |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Coordenação de tarefas: coordenar expositores, montagem e horários; ★ Acompanhamento de responsabilidades: conferir se cada expositor cumpriu o combinado; Coordenação de atividades simultâneas: cuidar de várias frentes no dia da feira |

### Criador + Pioneiro (`PAIR_CRI_PIO`) — 12 de 12

Habilidades exibidas: Composição, Criação de conceitos, Personalização, Desenvolvimento de novos formatos, Exploração de combinações, Prototipagem autoral, Adaptação de rota, Identificação de oportunidades, Experimentação.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Kit digital personalizado para festas `RE087` | Composição · Criação de conceitos · Personalização | ★ Composição: montar peças visuais que funcionam juntas; ★ Criação de conceitos: definir o conceito do tema; ★ Personalização: adaptar o kit ao tema e ao nome do aniversariante |
| D | Revenda de desapegos e brechó online `RE097` | Identificação de oportunidades · Experimentação | ★ Identificação de oportunidades: garimpar peças com bom potencial de revenda; ★ Experimentação: começar com poucas peças e aprender com o que vende; ★ Composição: fotografar e montar anúncios atraentes |
| D | Capas para vídeos do YouTube `RE029` | Composição · Criação de conceitos | ★ Composição: compor imagem e título para chamar o clique; ★ Criação de conceitos: traduzir o tema do vídeo em uma ideia visual; ★ Desenvolvimento de novos formatos: explorar formatos novos de capa |
| D | Logo básico para negócio iniciante `RE025` | Composição · Criação de conceitos | ★ Composição: compor símbolo, letras e cores; ★ Criação de conceitos: transformar a ideia do negócio em conceito visual; ★ Personalização: adaptar ao público do cliente |
| + | Montagem de vídeo de aniversário, casamento ou viagem `RE088` |  | ★ Composição: combinar fotos, vídeos, música e texto; ★ Personalização: fazer o vídeo com a cara da pessoa homenageada; Construção narrativa: contar a história em sequência |
| + | Cestas e kits de presente por encomenda `RE103` |  | ★ Composição: combinar itens, embalagem e apresentação; ★ Personalização: montar a cesta para a pessoa presenteada; ★ Identificação de oportunidades: aproveitar datas comemorativas |
| + | Edição de vídeos curtos `RE032` |  | ★ Composição: combinar imagem, texto e som no vídeo; ★ Desenvolvimento de novos formatos: experimentar formatos novos de vídeo; Construção narrativa: dar ritmo e sequência ao que foi gravado |
| + | Montagem de álbum digital `RE090` |  | ★ Composição: diagramar fotos e textos nas páginas; ★ Personalização: adaptar o álbum ao estilo do cliente; Curadoria: selecionar as fotos que entram |
| + | Convites digitais personalizados `RE024` |  | ★ Composição: combinar imagem, texto e cores; ★ Personalização: adaptar o convite ao tema e à família; Criação de identidade: criar um tema reconhecível para a festa |
| + | Kit de festa imprimível para vender `RE092` |  | ★ Composição: montar as peças do kit; ★ Criação de conceitos: definir o tema do kit; Desenvolvimento de produtos: transformar o tema em produto padronizado |
| + | Ajustes e pequenos consertos de roupas `RE104` |  | ★ Personalização: ajustar a roupa ao corpo da pessoa; Refinamento: cuidar do acabamento; Transformação de materiais: transformar peças em pequenas reformas |
| + | Cardápios digitais `RE031` |  | ★ Composição: montar um cardápio visualmente claro; Criação de identidade: manter a identidade visual do negócio |

### Criador + Solucionador (`PAIR_CRI_SOL`) — 12 de 12

Habilidades exibidas: Composição, Criação de conceitos, Personalização, Resolução criativa de problemas, Design funcional, Redesenho de solução, Diagnóstico, Melhoria de processo, Otimização.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Kit digital personalizado para festas `RE087` | Composição · Criação de conceitos · Personalização | ★ Composição: montar peças visuais que funcionam juntas; ★ Criação de conceitos: definir o conceito do tema; ★ Personalização: adaptar o kit ao tema e ao nome do aniversariante |
| D | Logo básico para negócio iniciante `RE025` | Composição · Criação de conceitos | ★ Composição: compor símbolo, letras e cores; ★ Criação de conceitos: transformar a ideia do negócio em conceito visual; ★ Personalização: adaptar ao público do cliente |
| D | Montagem de vídeo de aniversário, casamento ou viagem `RE088` | Composição · Personalização | ★ Composição: combinar fotos, vídeos, música e texto; ★ Personalização: fazer o vídeo com a cara da pessoa homenageada; Construção narrativa: contar a história em sequência |
| D | Otimização de anúncios em marketplaces `RE098` | Diagnóstico · Otimização | ★ Diagnóstico: descobrir por que um anúncio não vende; ★ Otimização: melhorar anúncios que já estão no ar; Teste de hipóteses: testar qual mudança explica o resultado |
| + | Ajustes e pequenos consertos de roupas `RE104` |  | ★ Personalização: ajustar a roupa ao corpo da pessoa; ★ Diagnóstico: avaliar o que precisa ser ajustado; Reparo: consertar rasgos, zíperes e costuras |
| + | Correção de planilhas com erro `RE068` |  | ★ Diagnóstico: descobrir por que o total ou a fórmula está errado; ★ Otimização: simplificar a planilha que já funciona; Reparo: corrigir fórmulas e referências |
| + | Montagem de álbum digital `RE090` |  | ★ Composição: diagramar fotos e textos nas páginas; ★ Personalização: adaptar o álbum ao estilo do cliente; Curadoria: selecionar as fotos que entram |
| + | Convites digitais personalizados `RE024` |  | ★ Composição: combinar imagem, texto e cores; ★ Personalização: adaptar o convite ao tema e à família; Criação de identidade: criar um tema reconhecível para a festa |
| + | Capas para vídeos do YouTube `RE029` |  | ★ Composição: compor imagem e título para chamar o clique; ★ Criação de conceitos: traduzir o tema do vídeo em uma ideia visual; Diferenciação: destacar a capa entre outras |
| + | Pequenos reparos domésticos `RE099` |  | ★ Diagnóstico: descobrir a causa do problema na casa; Reparo: corrigir a falha concreta; Prevenção de falhas: apontar o que pode dar problema depois |
| + | Cardápios digitais `RE031` |  | ★ Composição: montar um cardápio visualmente claro; ★ Design funcional: facilitar a leitura no celular; Criação de identidade: manter a identidade visual do negócio |
| + | Criação e reformatação de apresentações `RE021` |  | ★ Composição: montar slides visualmente equilibrados; ★ Design funcional: deixar os slides bonitos e fáceis de acompanhar; Construção narrativa: dar ritmo e sequência à apresentação |

### Realizador + Comunicador (`PAIR_REA_COM`) — 12 de 12

Habilidades exibidas: Comunicação escrita clara, Escuta ativa, Explicação, Comunicação para ação, Transformação de acordo em ação, Atendimento resolutivo, Execução sob prazo, Organização de tarefas, Produção consistente.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Aulas particulares `RE062` | Escuta ativa · Explicação | ★ Escuta ativa: perceber as dúvidas reais do aluno durante a aula; ★ Explicação: explicar o conteúdo de forma que o aluno entenda; Adaptação de linguagem: ajustar a explicação ao nível de cada aluno |
| D | Correção de redações para ENEM e vestibular `RE079` | Comunicação escrita clara · Explicação | ★ Comunicação escrita clara: dominar a escrita que está sendo avaliada; ★ Explicação: explicar o que tirou ponto e como melhorar; Dar feedback: devolver comentários claros e úteis |
| D | Assistente virtual para pequenos negócios `RE096` | Organização de tarefas | ★ Organização de tarefas: transformar pedidos do cliente em tarefas claras; ★ Comunicação escrita clara: responder e-mails e mensagens com clareza; ★ Execução sob prazo: cumprir prazos combinados |
| D | Cadastro de produtos em marketplaces `RE069` | Produção consistente | ★ Produção consistente: cadastrar muitos produtos no mesmo padrão; ★ Comunicação escrita clara: escrever títulos e descrições claros; ★ Execução sob prazo: entregar o pacote de cadastros no prazo |
| + | Recepção ou apoio de evento por diária `RE095` |  | ★ Escuta ativa: entender o que cada convidado precisa; ★ Explicação: orientar convidados com clareza; ★ Comunicação para ação: passar instruções que fazem as pessoas agirem |
| + | Formatação de trabalhos nas normas ABNT `RE078` |  | ★ Produção consistente: aplicar o mesmo padrão em todas as páginas sem falhas; ★ Execução sob prazo: entregar antes da data de depósito do trabalho; Finalização: levar o documento até a versão final |
| + | Vídeos UGC para marcas `RE067` |  | ★ Explicação: demonstrar o produto de forma clara; Apresentação oral: falar com naturalidade para a câmera |
| + | Tradução de textos `RE083` |  | ★ Comunicação escrita clara: escrever com clareza no idioma de destino; Adaptação de linguagem: adaptar expressões ao idioma e ao público |
| + | Configuração de celular novo e transferência de arquivos `RE091` |  | ★ Explicação: ensinar a pessoa a usar o aparelho novo; Sequenciamento de execução: seguir a ordem certa: backup, transferência, configuração |
| + | Montagem de móveis `RE100` |  | ★ Execução sob prazo: concluir no horário combinado; ★ Produção consistente: montar várias peças mantendo o padrão; Sequenciamento de execução: seguir a ordem de montagem do manual |
| + | Suporte de tecnologia por videochamada `RE039` |  | ★ Explicação: explicar o passo a passo para quem não é da área; Adaptação de linguagem: falar sem termos técnicos, principalmente com pessoas mais velhas; Formulação de perguntas: perguntar o que aparece na tela para entender o caso |
| + | Digitalização e organização de documentos e recordações `RE082` |  | ★ Produção consistente: digitalizar e digitar muitos itens no mesmo padrão; Sequenciamento de execução: definir a ordem de trabalho do acervo |

### Realizador + Comandante (`PAIR_REA_CMD`) — 12 de 12

Habilidades exibidas: Acompanhamento de responsabilidades, Condução de reuniões, Coordenação de tarefas, Gestão de entregas coletivas, Mobilização para resultado, Redistribuição de trabalho, Execução sob prazo, Organização de tarefas, Produção consistente.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Assistente de lançamento de cursos online `RE108` | Acompanhamento de responsabilidades · Coordenação de tarefas · Execução sob prazo | ★ Acompanhamento de responsabilidades: cobrar entregas de designer, editor e especialista; ★ Coordenação de tarefas: coordenar tarefas de várias pessoas até a data do lançamento; ★ Execução sob prazo: fazer cada etapa acontecer antes da abertura das vendas |
| D | Coordenação de equipe de apoio para eventos `RE106` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada pessoa está cumprindo sua função; ★ Coordenação de tarefas: fazer as funções da equipe funcionarem juntas; ★ Mobilização para resultado: mobilizar a equipe para o resultado do evento |
| D | Assessoria no dia de festas e casamentos `RE085` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada fornecedor cumpriu o combinado; ★ Coordenação de tarefas: coordenar fornecedores e equipe no dia; ★ Condução de reuniões: alinhar cronograma com noivos ou família antes do evento |
| D | Apoio operacional a workshops, aulas e eventos online `RE107` | Condução de reuniões · Coordenação de tarefas | ★ Condução de reuniões: conduzir a abertura, os intervalos e as dinâmicas da sessão; ★ Coordenação de tarefas: coordenar palestrante, participantes e materiais; ★ Acompanhamento de responsabilidades: conferir se cada pessoa fez sua parte antes de começar |
| + | Organização de mudança `RE094` |  | ★ Coordenação de tarefas: coordenar quem embala, quem transporta e em que ordem; ★ Acompanhamento de responsabilidades: conferir se cada pessoa ou empresa fez sua parte; ★ Gestão de entregas coletivas: acompanhar entregas de várias pessoas |
| + | Assistente virtual para pequenos negócios `RE096` |  | ★ Acompanhamento de responsabilidades: cobrar retornos de fornecedores e clientes em nome do negócio; ★ Organização de tarefas: transformar pedidos do cliente em tarefas claras; ★ Coordenação de tarefas: organizar agenda e compromissos entre várias pessoas |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Coordenação de tarefas: coordenar expositores, montagem e horários; ★ Acompanhamento de responsabilidades: conferir se cada expositor cumpriu o combinado; Coordenação de atividades simultâneas: cuidar de várias frentes no dia da feira |
| + | Cadastro de produtos em marketplaces `RE069` |  | ★ Produção consistente: cadastrar muitos produtos no mesmo padrão; ★ Execução sob prazo: entregar o pacote de cadastros no prazo; Gestão de pendências: acompanhar o que falta de fotos e dados |
| + | Formatação de trabalhos nas normas ABNT `RE078` |  | ★ Produção consistente: aplicar o mesmo padrão em todas as páginas sem falhas; ★ Execução sob prazo: entregar antes da data de depósito do trabalho; Finalização: levar o documento até a versão final |
| + | Montagem de móveis `RE100` |  | ★ Execução sob prazo: concluir no horário combinado; ★ Produção consistente: montar várias peças mantendo o padrão; Sequenciamento de execução: seguir a ordem de montagem do manual |
| + | Digitalização e organização de documentos e recordações `RE082` |  | ★ Produção consistente: digitalizar e digitar muitos itens no mesmo padrão; Sequenciamento de execução: definir a ordem de trabalho do acervo |
| + | Tratamento de fotos de produtos `RE028` |  | ★ Produção consistente: tratar lotes de fotos no mesmo padrão |

### Realizador + Pioneiro (`PAIR_REA_PIO`) — 12 de 12

Habilidades exibidas: Teste rápido em ação, Validação pela prática, Implementação de novidade, Adaptação de rota, Identificação de oportunidades, Experimentação, Execução sob prazo, Organização de tarefas, Produção consistente.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Revenda de desapegos e brechó online `RE097` | Identificação de oportunidades · Experimentação | ★ Identificação de oportunidades: garimpar peças com bom potencial de revenda; ★ Experimentação: começar com poucas peças e aprender com o que vende; ★ Teste rápido em ação: colocar peças à venda rapidamente para testar |
| D | Assistente de lançamento de cursos online `RE108` | Execução sob prazo | ★ Execução sob prazo: fazer cada etapa acontecer antes da abertura das vendas; ★ Adaptação de rota: ajustar o plano quando algo atrasa; ★ Organização de tarefas: transformar o cronograma em tarefas claras |
| D | Assistente virtual para pequenos negócios `RE096` | Organização de tarefas | ★ Organização de tarefas: transformar pedidos do cliente em tarefas claras; ★ Execução sob prazo: cumprir prazos combinados; Gestão de pendências: acompanhar o que ficou aberto até concluir |
| D | Otimização de anúncios em marketplaces `RE098` | Experimentação | ★ Experimentação: testar títulos, fotos e preços; ★ Teste rápido em ação: aplicar e medir mudanças rapidamente |
| + | Cadastro de produtos em marketplaces `RE069` |  | ★ Produção consistente: cadastrar muitos produtos no mesmo padrão; ★ Execução sob prazo: entregar o pacote de cadastros no prazo; Gestão de pendências: acompanhar o que falta de fotos e dados |
| + | Formatação de trabalhos nas normas ABNT `RE078` |  | ★ Produção consistente: aplicar o mesmo padrão em todas as páginas sem falhas; ★ Execução sob prazo: entregar antes da data de depósito do trabalho; Finalização: levar o documento até a versão final |
| + | Montagem de móveis `RE100` |  | ★ Execução sob prazo: concluir no horário combinado; ★ Produção consistente: montar várias peças mantendo o padrão; Sequenciamento de execução: seguir a ordem de montagem do manual |
| + | Apoio operacional a workshops, aulas e eventos online `RE107` |  | ★ Adaptação de rota: mudar o plano quando a conexão, a sala ou a programação falham; ★ Execução sob prazo: cumprir o horário de início e de fim; Entrada em contextos novos: aprender rapidamente cada plataforma (Zoom, Meet, Teams) |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Identificação de oportunidades: identificar empresas com potencial para o cliente; ★ Produção consistente: entregar o lote no volume combinado; Exploração de possibilidades: explorar fontes e nichos ainda não usados |
| + | Digitalização e organização de documentos e recordações `RE082` |  | ★ Produção consistente: digitalizar e digitar muitos itens no mesmo padrão; Sequenciamento de execução: definir a ordem de trabalho do acervo |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Identificação de oportunidades: perceber condomínios e públicos sem esse tipo de feira; ★ Experimentação: testar a primeira edição antes de repetir; Abertura de caminhos: abrir um canal de venda onde não existia |
| + | Organização de mudança `RE094` |  | ★ Execução sob prazo: cumprir a data da mudança; Sequenciamento de execução: definir a ordem prática de embalar e desembalar |

### Realizador + Solucionador (`PAIR_REA_SOL`) — 12 de 12

Habilidades exibidas: Resolução de imprevistos, Implementação de soluções, Ajuste durante a execução, Execução sob prazo, Organização de tarefas, Produção consistente, Diagnóstico, Melhoria de processo, Otimização.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Otimização de anúncios em marketplaces `RE098` | Diagnóstico · Otimização | ★ Diagnóstico: descobrir por que um anúncio não vende; ★ Otimização: melhorar anúncios que já estão no ar; Teste de hipóteses: testar qual mudança explica o resultado |
| D | Pequenos reparos domésticos `RE099` | Diagnóstico | ★ Diagnóstico: descobrir a causa do problema na casa; Reparo: corrigir a falha concreta; Resolução completa de problemas: levar o problema até a solução verificada |
| D | Correção de planilhas com erro `RE068` | Diagnóstico | ★ Diagnóstico: descobrir por que o total ou a fórmula está errado; ★ Otimização: simplificar a planilha que já funciona; Reparo: corrigir fórmulas e referências |
| D | Assistente virtual para pequenos negócios `RE096` | Organização de tarefas | ★ Organização de tarefas: transformar pedidos do cliente em tarefas claras; ★ Execução sob prazo: cumprir prazos combinados; Gestão de pendências: acompanhar o que ficou aberto até concluir |
| + | Montagem de móveis `RE100` |  | ★ Resolução de imprevistos: resolver imprevistos sem parar o serviço; ★ Ajuste durante a execução: corrigir durante a montagem; ★ Execução sob prazo: concluir no horário combinado |
| + | Suporte de informática no bairro `RE075` |  | ★ Diagnóstico: descobrir por que o computador, a internet ou a impressora falham; Reparo: corrigir a falha concreta; Manutenção: fazer ajustes preventivos |
| + | Organização de mudança `RE094` |  | ★ Resolução de imprevistos: resolver imprevistos sem parar a mudança; ★ Execução sob prazo: cumprir a data da mudança; Sequenciamento de execução: definir a ordem prática de embalar e desembalar |
| + | Configuração do WhatsApp Business `RE056` |  | ★ Melhoria de processo: criar mensagens automáticas que reduzem retrabalho; ★ Implementação de soluções: colocar a configuração em uso no negócio |
| + | Formatação de trabalhos nas normas ABNT `RE078` |  | ★ Produção consistente: aplicar o mesmo padrão em todas as páginas sem falhas; ★ Execução sob prazo: entregar antes da data de depósito do trabalho; Finalização: levar o documento até a versão final |
| + | Ajustes e pequenos consertos de roupas `RE104` |  | ★ Execução sob prazo: entregar no prazo combinado; ★ Diagnóstico: avaliar o que precisa ser ajustado; Reparo: consertar rasgos, zíperes e costuras |
| + | Cadastro de produtos em marketplaces `RE069` |  | ★ Produção consistente: cadastrar muitos produtos no mesmo padrão; ★ Execução sob prazo: entregar o pacote de cadastros no prazo; Gestão de pendências: acompanhar o que falta de fotos e dados |
| + | Recepção ou apoio de evento por diária `RE095` |  | ★ Resolução de imprevistos: resolver imprevistos sem parar o atendimento; ★ Execução sob prazo: cumprir horários do evento |

### Comunicador + Comandante (`PAIR_COM_CMD`) — 12 de 12

Habilidades exibidas: Acompanhamento de responsabilidades, Condução de reuniões, Coordenação de tarefas, Comunicação escrita clara, Escuta ativa, Explicação, Mobilização pela comunicação, Delegação com clareza, Mediação para decisão.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Coordenação de equipe de apoio para eventos `RE106` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada pessoa está cumprindo sua função; ★ Coordenação de tarefas: fazer as funções da equipe funcionarem juntas; Delegação: distribuir funções entre garçons, recepção e apoio |
| D | Assessoria no dia de festas e casamentos `RE085` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada fornecedor cumpriu o combinado; ★ Coordenação de tarefas: coordenar fornecedores e equipe no dia; ★ Condução de reuniões: alinhar cronograma com noivos ou família antes do evento |
| D | Apoio operacional a workshops, aulas e eventos online `RE107` | Condução de reuniões · Coordenação de tarefas | ★ Condução de reuniões: conduzir a abertura, os intervalos e as dinâmicas da sessão; ★ Coordenação de tarefas: coordenar palestrante, participantes e materiais; ★ Acompanhamento de responsabilidades: conferir se cada pessoa fez sua parte antes de começar |
| D | Aulas particulares `RE062` | Escuta ativa · Explicação | ★ Escuta ativa: perceber as dúvidas reais do aluno durante a aula; ★ Explicação: explicar o conteúdo de forma que o aluno entenda; Adaptação de linguagem: ajustar a explicação ao nível de cada aluno |
| + | Correção de redações para ENEM e vestibular `RE079` |  | ★ Comunicação escrita clara: dominar a escrita que está sendo avaliada; ★ Explicação: explicar o que tirou ponto e como melhorar; Dar feedback: devolver comentários claros e úteis |
| + | Assistente virtual para pequenos negócios `RE096` |  | ★ Acompanhamento de responsabilidades: cobrar retornos de fornecedores e clientes em nome do negócio; ★ Coordenação de tarefas: organizar agenda e compromissos entre várias pessoas; ★ Comunicação escrita clara: responder e-mails e mensagens com clareza |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Coordenação de tarefas: coordenar expositores, montagem e horários; ★ Acompanhamento de responsabilidades: conferir se cada expositor cumpriu o combinado; Coordenação de atividades simultâneas: cuidar de várias frentes no dia da feira |
| + | Vídeos UGC para marcas `RE067` |  | ★ Explicação: demonstrar o produto de forma clara; Apresentação oral: falar com naturalidade para a câmera |
| + | Tradução de textos `RE083` |  | ★ Comunicação escrita clara: escrever com clareza no idioma de destino; Adaptação de linguagem: adaptar expressões ao idioma e ao público |
| + | Assistente de lançamento de cursos online `RE108` |  | ★ Acompanhamento de responsabilidades: cobrar entregas de designer, editor e especialista; ★ Coordenação de tarefas: coordenar tarefas de várias pessoas até a data do lançamento; Coordenação de atividades simultâneas: cuidar de várias frentes ao mesmo tempo |
| + | Organização de mudança `RE094` |  | ★ Coordenação de tarefas: coordenar quem embala, quem transporta e em que ordem; ★ Acompanhamento de responsabilidades: conferir se cada pessoa ou empresa fez sua parte; Coordenação de atividades simultâneas: cuidar de várias frentes no mesmo dia |
| + | Recepção ou apoio de evento por diária `RE095` |  | ★ Escuta ativa: entender o que cada convidado precisa; ★ Explicação: orientar convidados com clareza; Construção de relacionamento: receber bem e criar confiança com os convidados |

### Comunicador + Pioneiro (`PAIR_COM_PIO`) — 12 de 12

Habilidades exibidas: Comunicação escrita clara, Escuta ativa, Explicação, Exploração por interação, Comunicação de novidade, Descoberta de demanda, Adaptação de rota, Identificação de oportunidades, Experimentação.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Revenda de desapegos e brechó online `RE097` | Identificação de oportunidades · Experimentação | ★ Identificação de oportunidades: garimpar peças com bom potencial de revenda; ★ Experimentação: começar com poucas peças e aprender com o que vende; ★ Comunicação escrita clara: escrever anúncios claros |
| D | Aulas particulares `RE062` | Escuta ativa · Explicação | ★ Escuta ativa: perceber as dúvidas reais do aluno durante a aula; ★ Explicação: explicar o conteúdo de forma que o aluno entenda; Adaptação de linguagem: ajustar a explicação ao nível de cada aluno |
| D | Correção de redações para ENEM e vestibular `RE079` | Comunicação escrita clara · Explicação | ★ Comunicação escrita clara: dominar a escrita que está sendo avaliada; ★ Explicação: explicar o que tirou ponto e como melhorar; Dar feedback: devolver comentários claros e úteis |
| D | Vídeos UGC para marcas `RE067` | Explicação | ★ Explicação: demonstrar o produto de forma clara; ★ Comunicação de novidade: apresentar uma novidade de forma convincente; Apresentação oral: falar com naturalidade para a câmera |
| + | Recepção ou apoio de evento por diária `RE095` |  | ★ Escuta ativa: entender o que cada convidado precisa; ★ Explicação: orientar convidados com clareza; Construção de relacionamento: receber bem e criar confiança com os convidados |
| + | Tradução de textos `RE083` |  | ★ Comunicação escrita clara: escrever com clareza no idioma de destino; Adaptação de linguagem: adaptar expressões ao idioma e ao público |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Identificação de oportunidades: identificar empresas com potencial para o cliente; ★ Descoberta de demanda: perceber onde está a demanda; Exploração de possibilidades: explorar fontes e nichos ainda não usados |
| + | Otimização de anúncios em marketplaces `RE098` |  | ★ Experimentação: testar títulos, fotos e preços; ★ Comunicação escrita clara: reescrever títulos e descrições; Teste de mensagens: testar mensagens diferentes |
| + | Apoio operacional a workshops, aulas e eventos online `RE107` |  | ★ Adaptação de rota: mudar o plano quando a conexão, a sala ou a programação falham; ★ Explicação: orientar participantes a entrar e usar a sala; Entrada em contextos novos: aprender rapidamente cada plataforma (Zoom, Meet, Teams) |
| + | Suporte de tecnologia por videochamada `RE039` |  | ★ Explicação: explicar o passo a passo para quem não é da área; Adaptação de linguagem: falar sem termos técnicos, principalmente com pessoas mais velhas; Formulação de perguntas: perguntar o que aparece na tela para entender o caso |
| + | Revisão de textos `RE012` |  | ★ Comunicação escrita clara: corrigir e deixar o texto claro; Adaptação de linguagem: ajustar o tom ao tipo de texto e ao leitor |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Identificação de oportunidades: perceber condomínios e públicos sem esse tipo de feira; ★ Experimentação: testar a primeira edição antes de repetir; Abertura de caminhos: abrir um canal de venda onde não existia |

### Comunicador + Solucionador (`PAIR_COM_SOL`) — 12 de 12

Habilidades exibidas: Comunicação escrita clara, Escuta ativa, Explicação, Orientação para resolução, Tratamento de reclamações, Investigação por perguntas e testes, Diagnóstico, Melhoria de processo, Otimização.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Correção de redações para ENEM e vestibular `RE079` | Comunicação escrita clara · Explicação | ★ Comunicação escrita clara: dominar a escrita que está sendo avaliada; ★ Explicação: explicar o que tirou ponto e como melhorar; ★ Orientação para resolução: orientar o passo a passo para corrigir o problema |
| D | Suporte de tecnologia por videochamada `RE039` | Explicação · Diagnóstico | ★ Explicação: explicar o passo a passo para quem não é da área; ★ Diagnóstico: descobrir a causa do problema no aparelho ou conta; ★ Orientação para resolução: orientar a pessoa até resolver |
| D | Aulas particulares `RE062` | Escuta ativa · Explicação | ★ Escuta ativa: perceber as dúvidas reais do aluno durante a aula; ★ Explicação: explicar o conteúdo de forma que o aluno entenda; ★ Orientação para resolução: orientar o aluno a resolver exercícios |
| D | Otimização de anúncios em marketplaces `RE098` | Diagnóstico · Otimização | ★ Diagnóstico: descobrir por que um anúncio não vende; ★ Otimização: melhorar anúncios que já estão no ar; ★ Comunicação escrita clara: reescrever títulos e descrições |
| + | Correção de planilhas com erro `RE068` |  | ★ Diagnóstico: descobrir por que o total ou a fórmula está errado; ★ Otimização: simplificar a planilha que já funciona; Reparo: corrigir fórmulas e referências |
| + | Configuração de celular novo e transferência de arquivos `RE091` |  | ★ Explicação: ensinar a pessoa a usar o aparelho novo; ★ Orientação para resolução: orientar até a pessoa conseguir usar; ★ Diagnóstico: resolver o que não transferiu |
| + | Pequenos reparos domésticos `RE099` |  | ★ Diagnóstico: descobrir a causa do problema na casa; Reparo: corrigir a falha concreta; Prevenção de falhas: apontar o que pode dar problema depois |
| + | Suporte de informática no bairro `RE075` |  | ★ Diagnóstico: descobrir por que o computador, a internet ou a impressora falham; Reparo: corrigir a falha concreta; Manutenção: fazer ajustes preventivos |
| + | Recepção ou apoio de evento por diária `RE095` |  | ★ Escuta ativa: entender o que cada convidado precisa; ★ Explicação: orientar convidados com clareza; Construção de relacionamento: receber bem e criar confiança com os convidados |
| + | Vídeos UGC para marcas `RE067` |  | ★ Explicação: demonstrar o produto de forma clara; Apresentação oral: falar com naturalidade para a câmera |
| + | Tradução de textos `RE083` |  | ★ Comunicação escrita clara: escrever com clareza no idioma de destino; Adaptação de linguagem: adaptar expressões ao idioma e ao público |
| + | Configuração do WhatsApp Business `RE056` |  | ★ Melhoria de processo: criar mensagens automáticas que reduzem retrabalho; ★ Comunicação escrita clara: escrever mensagens automáticas claras |

### Comandante + Pioneiro (`PAIR_CMD_PIO`) — 10 de 12

Habilidades exibidas: Acompanhamento de responsabilidades, Condução de reuniões, Coordenação de tarefas, Liderança de testes-piloto, Abertura de novas frentes, Reorganização rápida de recursos, Adaptação de rota, Identificação de oportunidades, Experimentação.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Apoio operacional a workshops, aulas e eventos online `RE107` | Condução de reuniões · Coordenação de tarefas · Adaptação de rota | ★ Condução de reuniões: conduzir a abertura, os intervalos e as dinâmicas da sessão; ★ Coordenação de tarefas: coordenar palestrante, participantes e materiais; ★ Adaptação de rota: mudar o plano quando a conexão, a sala ou a programação falham |
| D | Organização de feiras e bazares em condomínios `RE105` | Coordenação de tarefas · Identificação de oportunidades | ★ Coordenação de tarefas: coordenar expositores, montagem e horários; ★ Identificação de oportunidades: perceber condomínios e públicos sem esse tipo de feira; ★ Acompanhamento de responsabilidades: conferir se cada expositor cumpriu o combinado |
| D | Coordenação de equipe de apoio para eventos `RE106` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada pessoa está cumprindo sua função; ★ Coordenação de tarefas: fazer as funções da equipe funcionarem juntas; ★ Reorganização rápida de recursos: reorganizar a equipe rapidamente |
| D | Assessoria no dia de festas e casamentos `RE085` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada fornecedor cumpriu o combinado; ★ Coordenação de tarefas: coordenar fornecedores e equipe no dia; ★ Condução de reuniões: alinhar cronograma com noivos ou família antes do evento |
| + | Assistente de lançamento de cursos online `RE108` |  | ★ Acompanhamento de responsabilidades: cobrar entregas de designer, editor e especialista; ★ Coordenação de tarefas: coordenar tarefas de várias pessoas até a data do lançamento; ★ Abertura de novas frentes: abrir uma nova frente de venda para o cliente |
| + | Revenda de desapegos e brechó online `RE097` |  | ★ Identificação de oportunidades: garimpar peças com bom potencial de revenda; ★ Experimentação: começar com poucas peças e aprender com o que vende; ★ Adaptação de rota: mudar o que compra conforme o que sai |
| + | Organização de mudança `RE094` |  | ★ Coordenação de tarefas: coordenar quem embala, quem transporta e em que ordem; ★ Acompanhamento de responsabilidades: conferir se cada pessoa ou empresa fez sua parte; Coordenação de atividades simultâneas: cuidar de várias frentes no mesmo dia |
| + | Assistente virtual para pequenos negócios `RE096` |  | ★ Acompanhamento de responsabilidades: cobrar retornos de fornecedores e clientes em nome do negócio; ★ Coordenação de tarefas: organizar agenda e compromissos entre várias pessoas |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Identificação de oportunidades: identificar empresas com potencial para o cliente; Exploração de possibilidades: explorar fontes e nichos ainda não usados |
| + | Otimização de anúncios em marketplaces `RE098` |  | ★ Experimentação: testar títulos, fotos e preços |

**Exceção aprovada:** 10 rendas. Nenhuma outra oportunidade passou no critério de compradores, acessibilidade e aderência. Por decisão sua, o par mostra 10 rendas sólidas (4 destaques + 6 adicionais), sem preenchimento artificial. As hipóteses investigadas para este par estão na seção 4.

### Comandante + Solucionador (`PAIR_CMD_SOL`) — 12 de 12

Habilidades exibidas: Acompanhamento de responsabilidades, Condução de reuniões, Coordenação de tarefas, Gestão de incidentes, Transformação de diagnóstico em ação, Direcionamento de problemas, Diagnóstico, Melhoria de processo, Otimização.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Assessoria no dia de festas e casamentos `RE085` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada fornecedor cumpriu o combinado; ★ Coordenação de tarefas: coordenar fornecedores e equipe no dia; ★ Condução de reuniões: alinhar cronograma com noivos ou família antes do evento |
| D | Apoio operacional a workshops, aulas e eventos online `RE107` | Condução de reuniões · Coordenação de tarefas | ★ Condução de reuniões: conduzir a abertura, os intervalos e as dinâmicas da sessão; ★ Coordenação de tarefas: coordenar palestrante, participantes e materiais; ★ Acompanhamento de responsabilidades: conferir se cada pessoa fez sua parte antes de começar |
| D | Coordenação de equipe de apoio para eventos `RE106` | Acompanhamento de responsabilidades · Coordenação de tarefas | ★ Acompanhamento de responsabilidades: conferir se cada pessoa está cumprindo sua função; ★ Coordenação de tarefas: fazer as funções da equipe funcionarem juntas; Delegação: distribuir funções entre garçons, recepção e apoio |
| D | Otimização de anúncios em marketplaces `RE098` | Diagnóstico · Otimização | ★ Diagnóstico: descobrir por que um anúncio não vende; ★ Otimização: melhorar anúncios que já estão no ar; Teste de hipóteses: testar qual mudança explica o resultado |
| + | Correção de planilhas com erro `RE068` |  | ★ Diagnóstico: descobrir por que o total ou a fórmula está errado; ★ Otimização: simplificar a planilha que já funciona; Reparo: corrigir fórmulas e referências |
| + | Pequenos reparos domésticos `RE099` |  | ★ Diagnóstico: descobrir a causa do problema na casa; Reparo: corrigir a falha concreta; Prevenção de falhas: apontar o que pode dar problema depois |
| + | Suporte de informática no bairro `RE075` |  | ★ Diagnóstico: descobrir por que o computador, a internet ou a impressora falham; Reparo: corrigir a falha concreta; Manutenção: fazer ajustes preventivos |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Coordenação de tarefas: coordenar expositores, montagem e horários; ★ Acompanhamento de responsabilidades: conferir se cada expositor cumpriu o combinado; Coordenação de atividades simultâneas: cuidar de várias frentes no dia da feira |
| + | Assistente de lançamento de cursos online `RE108` |  | ★ Acompanhamento de responsabilidades: cobrar entregas de designer, editor e especialista; ★ Coordenação de tarefas: coordenar tarefas de várias pessoas até a data do lançamento; Coordenação de atividades simultâneas: cuidar de várias frentes ao mesmo tempo |
| + | Organização de mudança `RE094` |  | ★ Coordenação de tarefas: coordenar quem embala, quem transporta e em que ordem; ★ Acompanhamento de responsabilidades: conferir se cada pessoa ou empresa fez sua parte; Coordenação de atividades simultâneas: cuidar de várias frentes no mesmo dia |
| + | Ajustes e pequenos consertos de roupas `RE104` |  | ★ Diagnóstico: avaliar o que precisa ser ajustado; Reparo: consertar rasgos, zíperes e costuras; Adaptação funcional: adaptar a peça ao uso |
| + | Assistente virtual para pequenos negócios `RE096` |  | ★ Acompanhamento de responsabilidades: cobrar retornos de fornecedores e clientes em nome do negócio; ★ Coordenação de tarefas: organizar agenda e compromissos entre várias pessoas |

### Pioneiro + Solucionador (`PAIR_PIO_SOL`) — 12 de 12

Habilidades exibidas: Resolução por testes, Improvisação funcional, Busca de soluções alternativas, Adaptação de rota, Identificação de oportunidades, Experimentação, Diagnóstico, Melhoria de processo, Otimização.

| | Renda | Na tela (destaques) | Por que está aqui |
|---|---|---|---|
| D | Otimização de anúncios em marketplaces `RE098` | Experimentação · Diagnóstico · Otimização | ★ Experimentação: testar títulos, fotos e preços; ★ Diagnóstico: descobrir por que um anúncio não vende; ★ Otimização: melhorar anúncios que já estão no ar |
| D | Revenda de desapegos e brechó online `RE097` | Identificação de oportunidades · Experimentação | ★ Identificação de oportunidades: garimpar peças com bom potencial de revenda; ★ Experimentação: começar com poucas peças e aprender com o que vende; ★ Adaptação de rota: mudar o que compra conforme o que sai |
| D | Suporte de informática no bairro `RE075` | Diagnóstico | ★ Diagnóstico: descobrir por que o computador, a internet ou a impressora falham; ★ Resolução por testes: resolver por tentativas orientadas; ★ Improvisação funcional: improvisar soluções com o que existe na casa |
| D | Correção de planilhas com erro `RE068` | Diagnóstico | ★ Diagnóstico: descobrir por que o total ou a fórmula está errado; ★ Resolução por testes: resolver por testes sucessivos; ★ Otimização: simplificar a planilha que já funciona |
| + | Pequenos reparos domésticos `RE099` |  | ★ Diagnóstico: descobrir a causa do problema na casa; ★ Improvisação funcional: improvisar com segurança com o que existe; ★ Busca de soluções alternativas: procurar outro caminho quando o reparo comum não serve |
| + | Suporte de tecnologia por videochamada `RE039` |  | ★ Diagnóstico: descobrir a causa do problema no aparelho ou conta; ★ Resolução por testes: tentar alternativas até achar uma que funcione; Teste de hipóteses: testar possíveis causas uma a uma |
| + | Apoio operacional a workshops, aulas e eventos online `RE107` |  | ★ Adaptação de rota: mudar o plano quando a conexão, a sala ou a programação falham; ★ Diagnóstico: descobrir por que áudio, vídeo ou acesso não funcionam; Entrada em contextos novos: aprender rapidamente cada plataforma (Zoom, Meet, Teams) |
| + | Ajustes e pequenos consertos de roupas `RE104` |  | ★ Diagnóstico: avaliar o que precisa ser ajustado; Reparo: consertar rasgos, zíperes e costuras; Adaptação funcional: adaptar a peça ao uso |
| + | Organização de feiras e bazares em condomínios `RE105` |  | ★ Identificação de oportunidades: perceber condomínios e públicos sem esse tipo de feira; ★ Experimentação: testar a primeira edição antes de repetir; Abertura de caminhos: abrir um canal de venda onde não existia |
| + | Montagem de móveis `RE100` |  | ★ Diagnóstico: descobrir por que uma porta ou gaveta não fecha; Adaptação funcional: ajustar quando uma peça não encaixa no espaço; Verificação de funcionamento: conferir nível, fixação e funcionamento |
| + | Configuração do WhatsApp Business `RE056` |  | ★ Melhoria de processo: criar mensagens automáticas que reduzem retrabalho |
| + | Pesquisa e montagem de listas de potenciais clientes `RE109` |  | ★ Identificação de oportunidades: identificar empresas com potencial para o cliente; Exploração de possibilidades: explorar fontes e nichos ainda não usados; Verificação de funcionamento: conferir se os contatos são válidos |

---

## 7. Repetição, famílias e sobreposição

A aderência tem prioridade. Família e repetição funcionaram como parâmetros de otimização:
- penalidade a partir da 3ª renda da mesma família no par (máximo 2 da mesma família entre os destaques);
- penalidade leve para rendas acima de 6 pares.

**Rendas por número de pares**

| Renda | Pares | Destaques |
|---|---:|---:|
| Otimização de anúncios em marketplaces `RE098` | 10 | 8 |
| Organização de feiras e bazares em condomínios `RE105` | 10 | 1 |
| Pesquisa e montagem de listas de potenciais clientes `RE109` | 10 | 3 |
| Assistente virtual para pequenos negócios `RE096` | 9 | 3 |
| Apoio operacional a workshops, aulas e eventos online `RE107` | 9 | 4 |
| Organização de mudança `RE094` | 8 | 1 |
| Cadastro de produtos em marketplaces `RE069` | 7 | 2 |
| Formatação de trabalhos nas normas ABNT `RE078` | 7 | 1 |
| Assistente de lançamento de cursos online `RE108` | 7 | 2 |
| Roteiro de viagem personalizado `RE009` | 6 | 6 |
| Logo básico para negócio iniciante `RE025` | 6 | 6 |
| Capas para vídeos do YouTube `RE029` | 6 | 1 |
| Aulas particulares `RE062` | 6 | 6 |
| Vídeos UGC para marcas `RE067` | 6 | 1 |
| Correção de planilhas com erro `RE068` | 6 | 2 |
| Correção de redações para ENEM e vestibular `RE079` | 6 | 4 |
| Tradução de textos `RE083` | 6 | 0 |
| Assessoria no dia de festas e casamentos `RE085` | 6 | 6 |
| Kit digital personalizado para festas `RE087` | 6 | 6 |
| Montagem de vídeo de aniversário, casamento ou viagem `RE088` | 6 | 2 |
| Montagem de álbum digital `RE090` | 6 | 1 |
| Recepção ou apoio de evento por diária `RE095` | 6 | 0 |
| Revenda de desapegos e brechó online `RE097` | 6 | 5 |
| Pequenos reparos domésticos `RE099` | 6 | 1 |
| Montagem de móveis `RE100` | 6 | 0 |
| Ajustes e pequenos consertos de roupas `RE104` | 6 | 0 |
| Coordenação de equipe de apoio para eventos `RE106` | 6 | 6 |
| Planilhas simples sob encomenda `RE004` | 5 | 0 |
| Convites digitais personalizados `RE024` | 5 | 0 |
| Cardápios digitais `RE031` | 5 | 0 |
| Configuração do WhatsApp Business `RE056` | 5 | 1 |
| Suporte de informática no bairro `RE075` | 5 | 1 |
| Criação e reformatação de apresentações `RE021` | 4 | 0 |
| Suporte de tecnologia por videochamada `RE039` | 4 | 1 |
| Digitalização e organização de documentos e recordações `RE082` | 4 | 0 |
| Configuração de celular novo e transferência de arquivos `RE091` | 4 | 0 |
| Cestas e kits de presente por encomenda `RE103` | 4 | 1 |
| Tratamento de fotos de produtos `RE028` | 3 | 1 |
| Refazer currículo `RE030` | 3 | 1 |
| Edição de vídeos curtos `RE032` | 3 | 0 |
| Diagramação de e-books e apostilas `RE084` | 3 | 0 |
| Kit de festa imprimível para vender `RE092` | 3 | 0 |
| Personal organizer residencial `RE093` | 2 | 0 |
| Planilha financeira pronta e nichada `RE006` | 1 | 0 |
| Planner digital para uma necessidade específica `RE010` | 1 | 0 |
| Revisão de textos `RE012` | 1 | 0 |

**Não aparecem em nenhum par:** Configuração do Perfil da Empresa no Google `RE077`, Restauração e melhoria de fotos antigas `RE089`. Não foram forçadas: não há par em que sejam mais aderentes que as escolhidas.

**Maiores sobreposições entre pares**

| Pares | Rendas em comum |
|---|---:|
| Realizador + Comandante × Realizador + Pioneiro | 9 de 12 |
| Criador + Realizador × Criador + Pioneiro | 9 de 12 |
| Realizador + Pioneiro × Comandante + Pioneiro | 8 de 12 |
| Estrategista + Realizador × Realizador + Pioneiro | 8 de 12 |
| Estrategista + Criador × Criador + Solucionador | 8 de 12 |
| Estrategista + Criador × Criador + Pioneiro | 8 de 12 |
| Estrategista + Comandante × Comandante + Pioneiro | 8 de 12 |
| Criador + Realizador × Criador + Comunicador | 8 de 12 |

**Famílias por par:** Estrategista + Criador: 7; Estrategista + Realizador: 11; Estrategista + Comunicador: 9; Estrategista + Comandante: 9; Estrategista + Pioneiro: 9; Estrategista + Solucionador: 9; Criador + Realizador: 7; Criador + Comunicador: 7; Criador + Comandante: 8; Criador + Pioneiro: 8; Criador + Solucionador: 9; Realizador + Comunicador: 9; Realizador + Comandante: 10; Realizador + Pioneiro: 11; Realizador + Solucionador: 11; Comunicador + Comandante: 8; Comunicador + Pioneiro: 10; Comunicador + Solucionador: 9; Comandante + Pioneiro: 8; Comandante + Solucionador: 10; Pioneiro + Solucionador: 10.

---

## 8. Condições públicas de acesso (toda a biblioteca)

Frase exibida: **"Essa possibilidade faz mais sentido se você já …"**. O limite do serviço é interno: orienta o Mapa e a curadoria e não aparece na tela.

| Renda | Condição pública (complemento) | Limite do serviço (interno) |
|---|---|---|
| Planilhas simples sob encomenda `RE004` | …sabe usar Excel ou Google Sheets, inclusive fórmulas. | limitar complexidade e testar os cálculos. |
| Planilha financeira pronta e nichada `RE006` | …sabe montar planilhas com fórmulas e tem disposição para divulgar um produto digital. | ter canal de distribuição; não prestar consultoria financeira. |
| Roteiro de viagem personalizado `RE009` | …gosta de pesquisar destinos e consegue checar informações em fontes atualizadas. | limitar o serviço ao roteiro, sem venda de passagens ou reservas. |
| Planner digital para uma necessidade específica `RE010` | …sabe usar uma ferramenta de design e tem disposição para divulgar um produto digital. | ter canal de distribuição. |
| Revisão de textos `RE012` | …domina bem a língua portuguesa e a gramática. | respeitar autoria e confidencialidade. |
| Criação e reformatação de apresentações `RE021` | …sabe usar Canva, PowerPoint ou Google Slides. | — |
| Convites digitais personalizados `RE024` | …sabe usar uma ferramenta de design, como o Canva. | — |
| Logo básico para negócio iniciante `RE025` | …tem prática com design e uma ferramenta como Canva ou Illustrator. | delimitar revisões e licenças; sem prometer registro de marca. |
| Tratamento de fotos de produtos `RE028` | …tem prática com edição de imagens ou aplicativos de remoção de fundo. | — |
| Capas para vídeos do YouTube `RE029` | …sabe usar uma ferramenta de design, como o Canva. | não garantir cliques. |
| Refazer currículo `RE030` | …escreve com clareza e sabe usar um editor de documentos. | não prometer contratação. |
| Cardápios digitais `RE031` | …sabe usar uma ferramenta de design, como o Canva. | conferir dados com o cliente. |
| Edição de vídeos curtos `RE032` | …tem prática com algum aplicativo de edição de vídeo. | computador ou celular adequado; usar materiais licenciados. |
| Suporte de tecnologia por videochamada `RE039` | …resolve com facilidade problemas de celular, computador e aplicativos. | nunca solicitar senha ou códigos, orientar o cliente a executar ações sensíveis. |
| Configuração do WhatsApp Business `RE056` | …conhece bem os recursos do WhatsApp Business. | cliente mantém controle das contas e confirma informações. |
| Aulas particulares `RE062` | …domina o conteúdo que vai ensinar. | respeitar requisitos legais quando aplicáveis. |
| Vídeos UGC para marcas `RE067` | …se sente à vontade gravando vídeos e falando para a câmera. | cumprir regras de publicidade e autorização de uso. |
| Correção de planilhas com erro `RE068` | …conhece bem fórmulas de Excel ou Google Sheets. | — |
| Cadastro de produtos em marketplaces `RE069` | …tem familiaridade com o painel de vendedor do Mercado Livre, da Shopee ou de outro marketplace. | — |
| Suporte de informática no bairro `RE075` | …resolve com facilidade problemas de computador, internet e impressora e pode atender presencialmente. | preservar dados, encaminhar hardware, rede ou falhas que exijam especialista. |
| Configuração do Perfil da Empresa no Google `RE077` | …conhece o Perfil da Empresa no Google e suas regras. | cliente deve controlar a conta; não garantir ranking nem aprovação. |
| Formatação de trabalhos nas normas ABNT `RE078` | …conhece as normas da ABNT e usa bem o Word ou o Google Docs. | não escrever o trabalho pelo aluno. |
| Correção de redações para ENEM e vestibular `RE079` | …domina os critérios de correção do ENEM e escreve muito bem. | não garantir nota. |
| Digitalização e organização de documentos e recordações `RE082` | …tem um scanner ou um bom aplicativo de digitalização e cuidado com documentos. | cuidar de documentos confidenciais. |
| Tradução de textos `RE083` | …domina bem outro idioma, além do português. | excluir tradução juramentada e áreas especializadas sem habilitação. |
| Diagramação de e-books e apostilas `RE084` | …sabe usar uma ferramenta de diagramação ou design. | — |
| Assessoria no dia de festas e casamentos `RE085` | …tem disponibilidade em fins de semana e alguma experiência com eventos. | Não assumir planejamento completo nem contratação de fornecedores sem experiência e acordo escrito. |
| Kit digital personalizado para festas `RE087` | …sabe usar uma ferramenta de design e preparar arquivos para impressão. | respeitar licenças. |
| Montagem de vídeo de aniversário, casamento ou viagem `RE088` | …tem prática com algum aplicativo de edição de vídeo. | — |
| Restauração e melhoria de fotos antigas `RE089` | …tem prática com edição de imagens. | preservar originais. |
| Montagem de álbum digital `RE090` | …sabe usar uma ferramenta de design ou de diagramação. | respeitar privacidade e especificações de impressão. |
| Configuração de celular novo e transferência de arquivos `RE091` | …conhece bem Android ou iPhone e sabe fazer backup e transferência de dados. | confirmar cópias antes de alterar dados; cliente controla credenciais. |
| Kit de festa imprimível para vender `RE092` | …sabe usar uma ferramenta de design e tem disposição para divulgar um produto digital. | ter canal de distribuição. |
| Personal organizer residencial `RE093` | …pode atender presencialmente e tem jeito para organizar espaços. | cliente decide descarte. |
| Organização de mudança `RE094` | …pode atender presencialmente e tem disposição física para o trabalho. | não assumir transporte ou objetos perigosos sem capacidade e acordo. |
| Recepção ou apoio de evento por diária `RE095` | …tem disponibilidade em fins de semana e gosta de lidar com o público. | delimitar funções, sem assumir responsabilidade integral pelo evento. |
| Assistente virtual para pequenos negócios `RE096` | …tem facilidade para se organizar e usa bem e-mail, agenda e planilhas online. | Escopo e horas definidos por escrito; não assumir funções contábeis, jurídicas ou financeiras sensíveis. |
| Revenda de desapegos e brechó online `RE097` | …pode investir um pouco em peças e tem onde guardá-las. | Não comprar itens sem procedência; começar com poucas peças. |
| Otimização de anúncios em marketplaces `RE098` | …conhece como funcionam os anúncios e a busca do Mercado Livre, da Shopee ou da Amazon. | Não prometer aumento de vendas; trabalhar com pacote fechado de anúncios. |
| Pequenos reparos domésticos `RE099` | …sabe fazer pequenos reparos com segurança e tem ferramentas básicas. | Não fazer instalação elétrica, de gás ou estrutural que exija habilitação ou responsável técnico. |
| Montagem de móveis `RE100` | …sabe montar móveis seguindo o manual e tem ferramentas básicas. | Fixação em parede só com material adequado; não fazer marcenaria sob medida. |
| Cestas e kits de presente por encomenda `RE103` | …pode investir um pouco em itens e embalagens a cada pedido. | Usar itens industrializados ou de fornecedores regularizados; produzir alimentos próprios exige cumprir regras sanitárias. |
| Ajustes e pequenos consertos de roupas `RE104` | …sabe costurar e tem acesso a uma máquina de costura. | Começar por ajustes simples; não aceitar peças delicadas sem prática. |
| Organização de feiras e bazares em condomínios `RE105` | …tem facilidade para negociar com síndicos e reunir expositores. | Seguir as regras da convenção do condomínio e combinar por escrito taxas e destinação do dinheiro. |
| Coordenação de equipe de apoio para eventos `RE106` | …trabalhou em eventos e tem contato com buffets ou assessorias que contratam líderes de equipe. | Não contratar nem pagar a equipe em nome próprio: isso cria custo antecipado e responsabilidade trabalhista e civil sobre terceiros. Se o cliente pedir que você monte a equipe, cada pessoa precisa ser contratada e paga diretamente por ele, com acordo escrito. Trabalho recorrente para o mesmo contratante pode gerar vínculo de emprego. |
| Apoio operacional a workshops, aulas e eventos online `RE107` | …usa com segurança Zoom, Google Meet ou Teams. | Combinar por sessão o que está incluído; não assumir conteúdo, vendas nem gravação profissional. |
| Assistente de lançamento de cursos online `RE108` | …tem facilidade para organizar prazos e conhece ferramentas como Hotmart, Kiwify ou Canva. | Escopo por lançamento, definido por escrito; não assumir anúncios pagos, textos de venda ou estratégia. |
| Pesquisa e montagem de listas de potenciais clientes `RE109` | …sabe pesquisar na internet e organizar dados em planilhas. | Não comprar nem vender bases de dados pessoais; seguir a LGPD; preço e volume combinados por lote. |

---

## 9. Correções de importação (registro e recuperação)

No banco, os registros originais **não são alterados**: continuam como legado, com o texto exato que foi exibido. Nos snapshots dos resultados antigos, a correção é aplicada com a marcação `correcao_importacao` e uma referência ao original, o que permite recuperar o texto anterior a qualquer momento. As versões novas (E1) já vêm limpas.

- **SOL_OTIMIZACAO_FUNC** (`profile_skills`): O extrator colou a tabela de contagem do doc 06 no último registro.
  - Corrigido: "Melhorar funcionamento, confiabilidade ou eficiência depois que a função básica já está estabelecida."
  - Trecho removido: "| Perfil | Quantidade de habilidades | |---|---:| | Estrategista | 20 | | Criador | 20 | | Realizador | 20 | | Comunicador | 20 | | Comandante | 20 | | Pioneiro…"
- **CS_PIO_SOL_05** (`combined_skills`): O extrator colou uma frase de rodapé do doc 07 no último registro.
  - Corrigido: "Ajustar repetidamente uma resposta com base no resultado de cada teste até atingir funcionamento suficiente."
  - Trecho removido: "Cada um dos 21 pares possui 5 habilidades combinadas nesta versão da biblioteca.…"
- **APP096** (`applications`): O extrator colou as tabelas de contagem do doc 08 no último registro.
  - Corrigido: "Participação ou gestão de uma operação familiar em comércio, serviços, produção, alimentação ou outra atividade econômica."
  - Trecho removido: "| Contexto | Quantidade | |---|---:| | Alimentação e produção caseira | 6 | | Artesanato e trabalho manual | 6 | | Beleza e cuidados pessoais | 6 | | Serviços d…"

---

## 10. Evidências das 35 rendas anteriores

Mesmo padrão das novas: o que se observou de demanda (gente procurando), de contratação (gente pagando ou vagas) e de riscos, com fonte e data; quando não encontrei, a lacuna fica registrada. A estimativa editorial vem separada e não é medição de mercado.

#### Planilhas simples sob encomenda `[RE004]`

- **Contratação observada:** [Workana — planilha sob encomenda](https://www.workana.com/job/planilha-apresentacao-consorcio-imobiliario) — Empresas contratam planilhas com cálculos automáticos.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Planilha financeira pronta e nichada `[RE006]`

- **Lacuna registrada:** Não localizei ranking ou dados de venda de planilhas prontas; a prioridade baixa (fricção alta) é mantida.
- **Estimativa editorial (não é medição):** execução baixa · comercial alta · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores baixa · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Roteiro de viagem personalizado `[RE009]`

- **Contratação observada:** [Hotmart — Roteiro de viagem personalizado](https://hotmart.com/pt-br/marketplace/produtos/roteiro-de-viagem-personalizado/E63497644E) — Roteiros sob medida vendidos com preço por duração da viagem.
- **Contratação observada:** [Nós no Chile — assessoria personalizada](https://nosnochile.com.br/assessoria-personalizada/) — Consultoras independentes vendem roteiro e assessoria sob medida.
- **Lacuna registrada:** Sem preço médio de mercado atual.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Planner digital para uma necessidade específica `[RE010]`

- **Lacuna registrada:** Não localizei ranking ou dados de venda de planners digitais; a prioridade baixa (fricção alta) é mantida.
- **Estimativa editorial (não é medição):** execução baixa · comercial alta · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores baixa · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Revisão de textos `[RE012]`

- **Contratação observada:** [GetNinjas — quanto custa revisão de TCC](https://www.getninjas.com.br/consultoria/producao-padronizacao-e-revisao-de-conteudo/preco/revisao-de-tcc) — Custo médio estimado R$ 300; de R$ 0,13 a R$ 0,35 por palavra, conforme o prazo.
- **Contratação observada:** [GetNinjas — anúncio de revisão por lauda](https://www.getninjas.com.br/anuncios/consultoria/producao-padronizacao-e-revisao-de-conteudo/servicos-profissionais-de-revisao-correcao-traducao-textual-formatacao-abnt-e-transcricao-de-audio) — Revisão básica a partir de R$ 4 por lauda.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Criação e reformatação de apresentações `[RE021]`

- **Contratação observada:** [Workana — template profissional de PowerPoint](https://www.workana.com/pt/job/criacao-de-template-profissional-de-powerpoint-com-identidade-visual-da-marca) — Empresas contratam apresentações e modelos editáveis.
- **Contratação observada:** [Workana — design para apresentação](https://www.workana.com/pt/job/design-para-apresentacao-indesign-powerpoint) — Pedidos de apresentações com identidade visual.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Convites digitais personalizados `[RE024]`

- **Contratação observada:** [Mercado Livre — convites e kits por tema](https://lista.mercadolivre.com.br/tema-champions-league-para-aniversario) — Convites digitais personalizados vendidos por cerca de R$ 16 a R$ 19.
- **Contratação observada:** [OLX — convites e papelaria](https://www.olx.com.br/festas-e-casamentos/convites-e-papelaria/novo/all) — Oferta ampla de convites personalizados.
- **Lacuna registrada:** Concorrência com modelos gratuitos (ex.: Canva) reduz o preço.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores alta · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Logo básico para negócio iniciante `[RE025]`

- **Contratação observada:** [Workana — logo para negócio](https://www.workana.com/job/criacao-de-logo-criativa-e-profissional-para-marca-negocio) — Pequenos negócios contratam logo em vários formatos.
- **Contratação observada:** [Workana — logotipo e identidade visual](https://www.workana.com/pt/job/criacao-de-logotipo-e-identidade-visual-da-empresa) — Pedidos de logo com cartão e assinatura de e-mail.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Tratamento de fotos de produtos `[RE028]`

- **Contratação observada:** [Workana — cadastro com tratamento de fotos](https://www.workana.com/pt/job/cadastro-de-produto-vtex) — Remoção de fundo e redimensionamento de fotos de produtos.
- **Contratação observada:** [Workana — remoção de fundo](https://www.workana.com/job/remove-background-quitar-fondo) — Pedidos avulsos de recorte.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Capas para vídeos do YouTube `[RE029]`

- **Contratação observada:** [Workana — capa de vídeo para o YouTube](https://www.workana.com/job/criacao-de-capa-de-video-para-o-youtube) — Canais contratam capas avulsas ou mensais.
- **Contratação observada:** [Workana — thumbnails recorrentes](https://www.workana.com/job/desenvolver-thumbnails-dos-videos-do-meu-canal-no-youtube) — Pedidos recorrentes, como 12 capas por mês.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores baixa · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Refazer currículo `[RE030]`

- **Contratação observada:** [GetNinjas — consultoria de currículo (preço)](https://www.getninjas.com.br/consultoria/consultor-pessoal/preco/contratar-consultoria-de-curriculo) — Custo médio estimado R$ 100; faixa de R$ 30 a R$ 340.
- **Contratação observada:** [GetNinjas — categoria currículo e carta de apresentação](https://www.getninjas.com.br/consultoria/escrita-e-conteudo/curriculo-e-carta-de-apresentacao) — Categoria ativa com profissionais e pedidos.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores alta · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Cardápios digitais `[RE031]`

- **Contratação observada:** [Workana — cardápio para pizzaria](https://www.workana.com/pt/job/preciso-de-alguem-que-faca-cardapio-para-pizzaria) — Pedido de cardápio editável para impressão e redes.
- **Contratação observada:** [Workana — artes e cardápios para alimentação](https://www.workana.com/job/designer-grafico-urgente-para-criacao-de-artes-e-cardapios-para-negocio-de-alimentacao) — Orçamento de R$ 150 para 12 artes e 1 cardápio: preço baixo.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Edição de vídeos curtos `[RE032]`

- **Contratação observada:** [GetNinjas — pedido de edição de vídeo](https://www.getninjas.com.br/design-e-tecnologia/audio-e-video/edicao-de-video/df/brasilia/orcamentos/10014273-ola-gostaria-de-alguem-que-faca) — Pedidos de filmagem e edição para cursos e redes.
- **Contratação observada:** [Workana — edição de vídeo para YouTube](https://www.workana.com/job/edicao-video-youtube-25) — Canais contratam edição recorrente.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Suporte de tecnologia por videochamada `[RE039]`

- **Contratação observada:** [GetNinjas — categorias de serviços](https://blog.getninjas.com.br/quais-servicos-o-getninjas-oferece/) — Assistência técnica de informática e aulas de informática são categorias ativas.
- **Lacuna registrada:** Não localizei pedidos específicos de suporte por videochamada.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Configuração do WhatsApp Business `[RE056]`

- **Lacuna registrada:** Não localizei evidência de contratação específica; plausível, mas sem prova nesta pesquisa.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Aulas particulares `[RE062]`

- **Contratação observada:** [GetNinjas — reforço escolar](https://www.getninjas.com.br/aulas/escolares-e-reforco) — Custo médio estimado R$ 45 por aula.
- **Contratação observada:** [GetNinjas — professor de português particular (preço)](https://www.getninjas.com.br/aulas/escolares-e-reforco/preco/professor-de-portugues-particular) — Custo médio R$ 85; de R$ 45 a R$ 130.
- **Contratação observada:** [GetNinjas — aula de inglês particular (preço)](https://www.getninjas.com.br/aulas/idiomas/preco/aula-de-ingles-particular) — Custo médio R$ 65; de R$ 25 a R$ 130 por hora.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores alta · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Vídeos UGC para marcas `[RE067]`

- **Contratação observada:** [mLabs — UGC creator](https://www.mlabs.com.br/blog/ugc-creator/) — No Brasil, de R$ 100 a R$ 1.500 por conteúdo.
- **Contratação observada:** [Influee — preços de UGC 2026](https://influee.co/br/blog/ugc-price) — Marcas pagam por vídeo; o preço varia com os direitos de uso.
- **Lacuna registrada:** As fontes são plataformas que vendem UGC: podem superestimar preços.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo · confiança exigida média · primeiros compradores baixa · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Correção de planilhas com erro `[RE068]`

- **Lacuna registrada:** Não localizei pedidos específicos de correção de planilhas; o serviço aparece misturado a planilhas sob encomenda.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Cadastro de produtos em marketplaces `[RE069]`

- **Contratação observada:** [Workana — cadastro de produtos no Mercado Livre](https://www.workana.com/pt/job/cadastro-produtos-mercado-livre-1) — Pacotes de 80 a 100 cadastros com material fornecido pelo vendedor.
- **Contratação observada:** [Workana — cadastramento de produtos](https://www.workana.com/pt/job/cadastramento-produtos-mercadolivre) — Pedidos recorrentes desse tipo.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores alta · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Suporte de informática no bairro `[RE075]`

- **Contratação observada:** [GetNinjas — assistência técnica para computador (Guarulhos)](https://www.getninjas.com.br/local/sp/guarulhos) — Profissionais de assistência técnica para computador ativos por cidade.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo · confiança exigida alta · primeiros compradores média · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Configuração do Perfil da Empresa no Google `[RE077]`

- **Lacuna registrada:** Não localizei evidência de contratação específica; plausível, mas sem prova nesta pesquisa.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Formatação de trabalhos nas normas ABNT `[RE078]`

- **Contratação observada:** [GetNinjas — pedido: formatar TCC pronto na ABNT](https://www.getninjas.com.br/consultoria/producao-padronizacao-e-revisao-de-conteudo/ms/campo-grande/orcamentos/1861636-desejo-orcamento-para-formatar-tcc) — Pedidos de formatação apenas, com o trabalho já escrito.
- **Contratação observada:** [GetNinjas — pedido: trabalho nas normas ABNT](https://www.getninjas.com.br/consultoria/producao-padronizacao-e-revisao-de-conteudo/online/pr/assai/orcamentos/29958741-preciso-de-um-trabalho-nas-normas) — Pedidos recorrentes de margens, paginação e citações.
- **Estimativa editorial (não é medição):** execução média · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores alta · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Correção de redações para ENEM e vestibular `[RE079]`

- **Contratação observada:** [Projeto Agatha Edu — correção de redações](https://projetoagathaedu.com.br/correcao-de-redacoes) — Estudantes pagam por correção individual de redação.
- **Contratação observada:** [Vestibulando Web — corretor de redação do ENEM 2026](https://www.vestibulandoweb.com.br/enem/corretor-de-redacao-do-enem-2026-inscricoes-estao-abertas/amp/) — Correção institucional paga por redação (R$ 3,00), mas exige formação em Letras: confirma que a atividade é paga, não que é acessível nesse canal.
- **Lacuna registrada:** Não encontrei preço médio de corretores autônomos que atendem estudantes diretamente.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Digitalização e organização de documentos e recordações `[RE082]`

- **Contratação observada:** [GetNinjas — digitação e digitalização de documentos](https://www.getninjas.com.br/consultoria/digitacao-e-digitalizacao-de-documentos/mg/belo-horizonte/orcamentos/2791733-formatacao-de-trabalho-tcc-ja) — A categoria "Digitação e digitalização de documentos" recebe pedidos.
- **Lacuna registrada:** Não localizei pedidos de digitalização de recordações (fotos e cartas) especificamente.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Tradução de textos `[RE083]`

- **Contratação observada:** [GetNinjas — anúncio de revisão e tradução](https://www.getninjas.com.br/anuncios/consultoria/producao-padronizacao-e-revisao-de-conteudo/servicos-profissionais-de-revisao-correcao-traducao-textual-formatacao-abnt-e-transcricao-de-audio) — Tradução cobrada por palavra.
- **Lacuna registrada:** Sem preço médio de mercado nesta pesquisa.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Diagramação de e-books e apostilas `[RE084]`

- **Contratação observada:** [Workana — diagramação profissional de ebook](https://www.workana.com/pt/job/diagramacao-profissional-de-ebook-1) — Pedidos de diagramação com texto pronto.
- **Contratação observada:** [Workana — projeto gráfico de ebook](https://www.workana.com/pt/job/projeto-grafico-e-diagramacao-de-ebook) — Diagramação de 50 a 80 páginas com identidade de marca.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Kit digital personalizado para festas `[RE087]`

- **Contratação observada:** [Mercado Livre — kits imprimíveis para festas (mais vendidos)](https://www.mercadolivre.com.br/blog/mais-vendidos/kits-imprimiveis-festas) — Categoria com ranking próprio de mais vendidos.
- **Contratação observada:** [Mercado Livre — kit festa personalizado](https://lista.mercadolivre.com.br/kit-festa-personalizado) — Kits personalizados de cerca de R$ 40 a R$ 80.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Montagem de vídeo de aniversário, casamento ou viagem `[RE088]`

- **Contratação observada:** [Casamentos.com.br — serviço de retrospectiva](https://www.casamentos.com.br/animacao-festa/retroyou--e166825) — Existem fornecedores de vídeos de retrospectiva para festas.
- **Lacuna registrada:** Muitas ferramentas gratuitas ou de IA fazem esse vídeo sozinhas (ex.: modelos do CapCut); o risco de substituição é alto e não encontrei volume de pedidos.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Restauração e melhoria de fotos antigas `[RE089]`

- **Contratação observada:** [GetNinjas — categoria restauração de fotos](https://tanya-assets.getninjas.com.br/local/pe/petrolina) — A categoria "Restauração de Fotos" existe na plataforma.
- **Lacuna registrada:** Sem preço médio nem volume de pedidos.
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida média · primeiros compradores baixa · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Montagem de álbum digital `[RE090]`

- **Lacuna registrada:** Não localizei evidência de contratação desse serviço avulso nesta pesquisa; a classificação é só uma estimativa editorial.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores média · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Configuração de celular novo e transferência de arquivos `[RE091]`

- **Lacuna registrada:** Não localizei evidência específica; o serviço costuma vir dentro de assistência técnica ou de aulas de informática.
- **Estimativa editorial (não é medição):** execução média · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores alta · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Kit de festa imprimível para vender `[RE092]`

- **Contratação observada:** [Mercado Livre — kits imprimíveis para festas (mais vendidos)](https://www.mercadolivre.com.br/blog/mais-vendidos/kits-imprimiveis-festas) — Kits padronizados vendidos em volume.
- **Contratação observada:** [Payhip — loja de modelos para imprimir](https://payhip.com/AtelieEncanto) — Downloads digitais editáveis vendidos por cerca de 3 a 10 euros.
- **Lacuna registrada:** Venda depende de divulgação própria; sem dado de conversão.
- **Estimativa editorial (não é medição):** execução baixa · comercial alta · investimento baixo ou nenhum · confiança exigida baixa · primeiros compradores baixa · flexibilidade alta
- *Pesquisa em 2026-11-17.*

#### Personal organizer residencial `[RE093]`

- **Contratação observada:** [GetNinjas — quanto custa personal organizer](https://www.getninjas.com.br/familia/personal-organizer/preco/personal-organizer) — Custo médio estimado R$ 400; hora de R$ 80 a R$ 200.
- **Contratação observada:** [GetNinjas — quanto custa organizar armários](https://www.getninjas.com.br/familia/personal-organizer/preco/organizar-armarios) — Organizar uma cozinha: R$ 300 a R$ 400.
- **Estimativa editorial (não é medição):** execução baixa · comercial média · investimento baixo ou nenhum · confiança exigida alta · primeiros compradores média · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Organização de mudança `[RE094]`

- **Contratação observada:** [GetNinjas — personal organizer](https://www.getninjas.com.br/familia/personal-organizer) — Organização residencial é contratada; a organização de mudança é uma variação.
- **Lacuna registrada:** Não localizei pedidos específicos de "organização de mudança".
- **Estimativa editorial (não é medição):** execução média · comercial média · investimento baixo ou nenhum · confiança exigida alta · primeiros compradores média · flexibilidade média
- *Pesquisa em 2026-11-17.*

#### Recepção ou apoio de evento por diária `[RE095]`

- **Contratação observada:** [GetNinjas — recepcionistas para eventos](https://www.getninjas.com.br/eventos/recepcionistas-e-cerimonialistas) — Pedidos de recepcionistas por evento.
- **Contratação observada:** [Indeed — freelancer para eventos](https://br.indeed.com/freelancer-para-eventos-vagas-jobs?fromage=3) — Diárias de R$ 180 a R$ 220.
- **Estimativa editorial (não é medição):** execução baixa · comercial baixa · investimento baixo ou nenhum · confiança exigida média · primeiros compradores alta · flexibilidade baixa
- *Pesquisa em 2026-11-17.*

---

## 11. Validação automática

Checagens rodadas sobre os dados finais, todas sem erro:
- habilidades de perfil: 97 ativas + 44 legadas; combinadas: 105 ativas + 1 legada; `EST_DIAGNOSTICO_PROBLEMAS` ativa;
- todo vínculo aponta para uma habilidade ativa existente, e toda renda tem pelo menos uma âncora;
- todo destaque tem âncora entre as 9 habilidades exibidas do par, e toda posição tem justificativa escrita;
- nenhuma renda repetida dentro de um par; cada par tem 9 habilidades exibidas;
- toda renda ativa tem evidência ou lacuna registrada;
- todos os pares têm 4 destaques + 8 adicionais, exceto Comandante + Pioneiro, que confere com a exceção aprovada (4 + 6);
- as rendas do pago (RE101, RE102) não aparecem na matriz.

---

## 12. Decisões registradas

- **25/11/2026:** RE107, RE108 e RE109 aprovadas; matriz aprovada e congelada como `HM_SELECTION_E1_V3`, conteúdo `HM_CONTENT_E1_V3`.
- **25/11/2026:** Comandante + Pioneiro com 10 rendas (exceção aprovada).
- **25/11/2026:** você decidiu não fazer o backup do banco antes da implementação.
