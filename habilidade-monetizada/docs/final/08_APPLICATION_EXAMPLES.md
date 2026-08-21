# Habilidade Monetizada
## 08. Application Examples

**Documento:** `08_APPLICATION_EXAMPLES.md`  
**Status:** versão oficial de produto  
**Projeto:** Habilidade Monetizada  
**Aplicações cadastradas nesta versão:** 96  
**Contextos econômicos representados:** 16  

---

# 1. Função deste documento

Este documento contém uma biblioteca de exemplos de atividades, trabalhos, serviços, ofícios, profissões e formas de geração de renda compatíveis com diferentes perfis e combinações da Habilidade Monetizada.

Os registros não representam recomendações automáticas, profissões exclusivas de um perfil ou garantia de adequação profissional.

A mesma atividade pode ser compatível com vários perfis porque pessoas diferentes podem gerar valor dentro dela por mecanismos diferentes.

Cada atividade aparece apenas uma vez na biblioteca e pode se relacionar com múltiplos perfis, pares e evidências comportamentais.

A biblioteca foi construída para representar realidades econômicas variadas, desde renda extra e prestação de serviços simples até profissões especializadas e negócios estruturados.

---

# 2. Estrutura dos registros

Cada aplicação possui:

- `application_id`: identificador único;
- `title`: nome da atividade, trabalho ou campo;
- `description`: descrição resumida;
- `type`: natureza econômica da aplicação;
- `context`: contexto principal;
- `primary_profiles`: perfis frequentemente compatíveis;
- `compatible_pairs`: combinações relevantes;
- `evidence_tags`: evidências que podem aumentar a aderência da aplicação ao resultado individual;
- `entry_level`: nível relativo de barreira de entrada;
- `formalization_level`: possibilidade de atuação informal, formal ou em ambos os modelos;
- `requires_specific_training`: indica se conhecimento técnico ou formação específica costuma ser necessário;
- `regulated_activity`: indica se a atividade pertence a profissão ou exercício sujeito a regulamentação profissional;
- `base_priority`: peso-base interno da aplicação na biblioteca;
- `status`: estado do registro.

`regulated_activity: true` significa que o exercício da atividade deve respeitar requisitos legais, profissionais ou de habilitação aplicáveis.

---

# 3. Tipos de aplicação

Os valores utilizados em `type` nesta versão são:

- `renda_extra`;
- `servico`;
- `oficio`;
- `emprego`;
- `profissao`;
- `produto`;
- `negocio`.

---


# 4. Alimentação e produção caseira


## APP001 Venda de brigadeiros por encomenda

**application_id:** `APP001`  
**type:** `renda_extra`  
**context:** `alimentacao_producao_caseira`  
**primary_profiles:** `CRI`, `REA`, `COM`, `EST`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_REA_COM`, `PAIR_EST_REA`, `PAIR_REA_SOL`  
**evidence_tags:** `CRI_IDENTITY`, `REA_CLOSURE`, `COM_RECEPTOR`, `EST_PRIORITY`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Produção e venda de brigadeiros em pequena escala, com possibilidade de trabalhar sabores, kits, pedidos recorrentes e eventos.


## APP002 Bolos caseiros por encomenda

**application_id:** `APP002`  
**type:** `renda_extra`  
**context:** `alimentacao_producao_caseira`  
**primary_profiles:** `CRI`, `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`, `PAIR_REA_SOL`  
**evidence_tags:** `CRI_FORM`, `REA_SEQUENCE`, `COM_RECEPTOR`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Produção de bolos simples ou personalizados para venda direta, festas, datas especiais ou consumo recorrente.


## APP003 Marmitas para venda

**application_id:** `APP003`  
**type:** `negocio`  
**context:** `alimentacao_producao_caseira`  
**primary_profiles:** `REA`, `EST`, `SOL`, `COM`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_REA_SOL`, `PAIR_REA_COM`  
**evidence_tags:** `REA_SEQUENCE`, `EST_PRIORITY`, `SOL_BOTTLENECK`, `COM_ALIGNMENT`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Planejamento, produção e entrega de refeições por encomenda ou assinatura.


## APP004 Pães e massas artesanais

**application_id:** `APP004`  
**type:** `produto`  
**context:** `alimentacao_producao_caseira`  
**primary_profiles:** `CRI`, `REA`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_SOL`, `PAIR_REA_SOL`  
**evidence_tags:** `CRI_REFINEMENT`, `REA_SEQUENCE`, `SOL_TESTING`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Produção artesanal de pães, massas, biscoitos ou outros alimentos para venda local ou por encomenda.


## APP005 Kits de café da manhã e presentes gastronômicos

**application_id:** `APP005`  
**type:** `produto`  
**context:** `alimentacao_producao_caseira`  
**primary_profiles:** `CRI`, `COM`, `REA`, `EST`  
**compatible_pairs:** `PAIR_CRI_COM`, `PAIR_CRI_REA`, `PAIR_EST_REA`  
**evidence_tags:** `CRI_IDENTITY`, `COM_RECEPTOR`, `REA_CLOSURE`, `EST_PRIORITY`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Montagem e venda de kits com alimentos, embalagens e apresentação personalizada.


## APP006 Confeitaria personalizada

**application_id:** `APP006`  
**type:** `negocio`  
**context:** `alimentacao_producao_caseira`  
**primary_profiles:** `CRI`, `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`, `PAIR_CRI_SOL`  
**evidence_tags:** `CRI_REFINEMENT`, `REA_PROGRESS`, `COM_RECEPTOR`, `SOL_TESTING`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Criação e produção de doces, bolos ou sobremesas com maior nível de personalização e acabamento.


# 5. Artesanato e trabalho manual


## APP007 Costura e ajustes de roupas

**application_id:** `APP007`  
**type:** `oficio`  
**context:** `artesanato_manual`  
**primary_profiles:** `SOL`, `REA`, `CRI`, `COM`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_CRI_SOL`, `PAIR_COM_SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `REA_CLOSURE`, `CRI_REFINEMENT`, `COM_RECEPTOR`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Serviço de ajustes, pequenos reparos, barras, reformas e personalização de peças.


## APP008 Crochê, tricô ou bordado para venda

**application_id:** `APP008`  
**type:** `produto`  
**context:** `artesanato_manual`  
**primary_profiles:** `CRI`, `REA`, `PIO`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_PIO`, `PAIR_REA_PIO`  
**evidence_tags:** `CRI_FORM`, `REA_SEQUENCE`, `PIO_EXPERIMENTATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Produção artesanal de peças decorativas, utilitárias ou de vestuário sob encomenda ou pronta entrega.


## APP009 Produção artesanal de velas

**application_id:** `APP009`  
**type:** `produto`  
**context:** `artesanato_manual`  
**primary_profiles:** `CRI`, `REA`, `PIO`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_PIO`, `PAIR_CRI_SOL`  
**evidence_tags:** `CRI_RECOMBINATION`, `REA_SEQUENCE`, `PIO_EXPERIMENTATION`, `SOL_TESTING`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Criação, teste, produção e venda de velas decorativas, aromáticas ou para presentes.


## APP010 Personalização de brindes

**application_id:** `APP010`  
**type:** `negocio`  
**context:** `artesanato_manual`  
**primary_profiles:** `CRI`, `REA`, `COM`, `CMD`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`, `PAIR_CRI_CMD`  
**evidence_tags:** `CRI_IDENTITY`, `REA_CLOSURE`, `COM_RECEPTOR`, `CMD_DISTRIBUTION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Produção ou acabamento de canecas, camisetas, caixas, lembranças e outros itens personalizados.


## APP011 Restauração de móveis e objetos

**application_id:** `APP011`  
**type:** `oficio`  
**context:** `artesanato_manual`  
**primary_profiles:** `SOL`, `CRI`, `REA`  
**compatible_pairs:** `PAIR_CRI_SOL`, `PAIR_REA_SOL`, `PAIR_CRI_REA`  
**evidence_tags:** `SOL_RESTORATION`, `CRI_REFINEMENT`, `REA_PROGRESS`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Recuperação funcional e estética de móveis, peças decorativas ou objetos usados.


## APP012 Marcenaria de pequena escala

**application_id:** `APP012`  
**type:** `oficio`  
**context:** `artesanato_manual`  
**primary_profiles:** `SOL`, `CRI`, `REA`, `EST`  
**compatible_pairs:** `PAIR_CRI_SOL`, `PAIR_REA_SOL`, `PAIR_EST_SOL`  
**evidence_tags:** `SOL_TESTING`, `CRI_FORM`, `REA_SEQUENCE`, `EST_DIRECTION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Produção, adaptação ou reparo de peças simples de madeira, móveis pequenos e soluções sob medida.


# 6. Beleza e cuidados pessoais


## APP013 Manicure e pedicure

**application_id:** `APP013`  
**type:** `servico`  
**context:** `beleza_cuidados`  
**primary_profiles:** `REA`, `CRI`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`, `PAIR_COM_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `CRI_REFINEMENT`, `COM_RECEPTOR`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Atendimento de cuidados e acabamento de unhas em domicílio, salão ou espaço próprio.


## APP014 Design de sobrancelhas

**application_id:** `APP014`  
**type:** `servico`  
**context:** `beleza_cuidados`  
**primary_profiles:** `CRI`, `SOL`, `COM`, `REA`  
**compatible_pairs:** `PAIR_CRI_SOL`, `PAIR_CRI_COM`, `PAIR_REA_SOL`  
**evidence_tags:** `CRI_FORM`, `SOL_TESTING`, `COM_RECEPTOR`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Serviço de desenho, correção e manutenção estética de sobrancelhas.


## APP015 Maquiagem profissional

**application_id:** `APP015`  
**type:** `servico`  
**context:** `beleza_cuidados`  
**primary_profiles:** `CRI`, `COM`, `REA`  
**compatible_pairs:** `PAIR_CRI_COM`, `PAIR_CRI_REA`, `PAIR_REA_COM`  
**evidence_tags:** `CRI_IDENTITY`, `COM_RECEPTOR`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Prestação de serviço de maquiagem para eventos, ensaios, noivas ou atendimento social.


## APP016 Cabeleireiro ou hairstylist

**application_id:** `APP016`  
**type:** `oficio`  
**context:** `beleza_cuidados`  
**primary_profiles:** `CRI`, `COM`, `SOL`, `REA`  
**compatible_pairs:** `PAIR_CRI_COM`, `PAIR_CRI_SOL`, `PAIR_REA_SOL`  
**evidence_tags:** `CRI_REFINEMENT`, `COM_RECEPTOR`, `SOL_DIAGNOSIS`, `REA_SEQUENCE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Corte, penteado, coloração e outros serviços capilares conforme qualificação técnica.


## APP017 Barbearia

**application_id:** `APP017`  
**type:** `oficio`  
**context:** `beleza_cuidados`  
**primary_profiles:** `REA`, `CRI`, `COM`, `CMD`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`, `PAIR_COM_CMD`  
**evidence_tags:** `REA_SEQUENCE`, `CRI_REFINEMENT`, `COM_CONNECTION`, `CMD_RESPONSIBILITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Corte, barba, acabamento e atendimento recorrente em serviço especializado.


## APP018 Consultoria de imagem e estilo

**application_id:** `APP018`  
**type:** `servico`  
**context:** `beleza_cuidados`  
**primary_profiles:** `CRI`, `COM`, `EST`  
**compatible_pairs:** `PAIR_CRI_COM`, `PAIR_EST_CRI`, `PAIR_EST_COM`  
**evidence_tags:** `CRI_IDENTITY`, `COM_RECEPTOR`, `EST_PRIORITY`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `70`  
**status:** `active`

Orientação sobre imagem pessoal, combinações, guarda-roupa e apresentação conforme objetivo do cliente.


# 7. Serviços domésticos e organização


## APP019 Organização residencial

**application_id:** `APP019`  
**type:** `servico`  
**context:** `servicos_domesticos`  
**primary_profiles:** `EST`, `SOL`, `REA`, `CRI`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_EST_REA`, `PAIR_CRI_SOL`  
**evidence_tags:** `EST_CAUSALITY`, `SOL_RESTORATION`, `REA_SEQUENCE`, `CRI_FORM`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Organização de armários, cozinhas, documentos e ambientes para melhorar uso, acesso e manutenção.


## APP020 Limpeza residencial profissional

**application_id:** `APP020`  
**type:** `servico`  
**context:** `servicos_domesticos`  
**primary_profiles:** `REA`, `SOL`, `EST`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_EST_REA`, `PAIR_EST_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `SOL_RESTORATION`, `EST_PRIORITY`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Prestação de serviço recorrente ou pontual de limpeza doméstica.


## APP021 Passadoria e cuidado com roupas

**application_id:** `APP021`  
**type:** `servico`  
**context:** `servicos_domesticos`  
**primary_profiles:** `REA`, `SOL`  
**compatible_pairs:** `PAIR_REA_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Serviço de passar, dobrar, organizar e cuidar de roupas de clientes.


## APP022 Jardinagem residencial

**application_id:** `APP022`  
**type:** `servico`  
**context:** `servicos_domesticos`  
**primary_profiles:** `SOL`, `REA`, `CRI`, `PIO`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_CRI_SOL`, `PAIR_PIO_SOL`  
**evidence_tags:** `SOL_RESTORATION`, `REA_SEQUENCE`, `CRI_FORM`, `PIO_EXPERIMENTATION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Manutenção de jardins, podas simples, organização de canteiros e cuidado periódico de áreas externas.


## APP023 Montagem e organização para mudança

**application_id:** `APP023`  
**type:** `servico`  
**context:** `servicos_domesticos`  
**primary_profiles:** `REA`, `EST`, `CMD`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_REA_CMD`, `PAIR_REA_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `EST_PRIORITY`, `CMD_DISTRIBUTION`, `SOL_BOTTLENECK`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Apoio em embalagem, categorização, identificação, montagem e organização durante mudanças.


## APP024 Gestão de rotina doméstica para terceiros

**application_id:** `APP024`  
**type:** `servico`  
**context:** `servicos_domesticos`  
**primary_profiles:** `CMD`, `EST`, `REA`, `COM`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_COM_CMD`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `EST_PRIORITY`, `REA_PROGRESS`, `COM_ALIGNMENT`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `70`  
**status:** `active`

Organização de compras, manutenção, prestadores, tarefas e recorrências de uma residência.


# 8. Construção, reparo e manutenção


## APP025 Pintura residencial

**application_id:** `APP025`  
**type:** `oficio`  
**context:** `construcao_manutencao`  
**primary_profiles:** `REA`, `SOL`, `CRI`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_CRI_REA`, `PAIR_CRI_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `SOL_RESTORATION`, `CRI_REFINEMENT`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Preparação e pintura de paredes, portas e superfícies em imóveis residenciais ou comerciais.


## APP026 Montagem de móveis

**application_id:** `APP026`  
**type:** `oficio`  
**context:** `construcao_manutencao`  
**primary_profiles:** `SOL`, `REA`, `EST`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_EST_SOL`, `PAIR_EST_REA`  
**evidence_tags:** `SOL_TESTING`, `REA_SEQUENCE`, `EST_CAUSALITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Montagem, ajuste e instalação de móveis prontos ou modulares.


## APP027 Serviços de encanamento

**application_id:** `APP027`  
**type:** `oficio`  
**context:** `construcao_manutencao`  
**primary_profiles:** `SOL`, `REA`, `EST`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_EST_SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `SOL_RESTORATION`, `REA_PROGRESS`, `EST_CAUSALITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Diagnóstico e correção de vazamentos, entupimentos e instalações hidráulicas simples ou especializadas.


## APP028 Serviços elétricos

**application_id:** `APP028`  
**type:** `oficio`  
**context:** `construcao_manutencao`  
**primary_profiles:** `SOL`, `EST`, `REA`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_REA_SOL`, `PAIR_EST_REA`  
**evidence_tags:** `SOL_DIAGNOSIS`, `EST_CAUSALITY`, `REA_SEQUENCE`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Instalação, manutenção e correção de sistemas elétricos conforme qualificação e normas de segurança aplicáveis.


## APP029 Manutenção de eletrodomésticos

**application_id:** `APP029`  
**type:** `oficio`  
**context:** `construcao_manutencao`  
**primary_profiles:** `SOL`, `EST`, `REA`, `PIO`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_REA_SOL`, `PAIR_PIO_SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `EST_CAUSALITY`, `REA_PROGRESS`, `PIO_ALTERNATIVES`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Diagnóstico, reparo e manutenção de equipamentos domésticos.


## APP030 Serralheria e pequenos reparos metálicos

**application_id:** `APP030`  
**type:** `oficio`  
**context:** `construcao_manutencao`  
**primary_profiles:** `SOL`, `REA`, `CRI`, `EST`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_CRI_SOL`, `PAIR_EST_SOL`  
**evidence_tags:** `SOL_RESTORATION`, `REA_SEQUENCE`, `CRI_FORM`, `EST_DIRECTION`  
**entry_level:** `alto`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Fabricação, ajuste ou reparo de portões, grades, estruturas e peças metálicas.


# 9. Comércio e vendas


## APP031 Revenda de roupas ou acessórios

**application_id:** `APP031`  
**type:** `negocio`  
**context:** `comercio_vendas`  
**primary_profiles:** `COM`, `EST`, `REA`, `CRI`, `PIO`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_REA_COM`, `PAIR_CRI_COM`, `PAIR_COM_PIO`  
**evidence_tags:** `COM_RECEPTOR`, `EST_PRIORITY`, `REA_PROGRESS`, `CRI_IDENTITY`, `PIO_EXPLORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Compra, seleção e revenda de produtos presencialmente, por redes sociais ou canais locais.


## APP032 Brechó físico ou online

**application_id:** `APP032`  
**type:** `negocio`  
**context:** `comercio_vendas`  
**primary_profiles:** `CRI`, `EST`, `COM`, `REA`  
**compatible_pairs:** `PAIR_EST_CRI`, `PAIR_CRI_COM`, `PAIR_EST_REA`  
**evidence_tags:** `CRI_RECOMBINATION`, `EST_PRIORITY`, `COM_RECEPTOR`, `REA_PROGRESS`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Curadoria, precificação, apresentação e venda de peças usadas.


## APP033 Vendedor de loja

**application_id:** `APP033`  
**type:** `emprego`  
**context:** `comercio_vendas`  
**primary_profiles:** `COM`, `REA`, `EST`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_EST_COM`, `PAIR_EST_REA`  
**evidence_tags:** `COM_RECEPTOR`, `REA_CLOSURE`, `EST_PRIORITY`  
**entry_level:** `baixo`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Atendimento, demonstração de produtos, identificação de necessidades e fechamento de vendas.


## APP034 Vendas consultivas

**application_id:** `APP034`  
**type:** `servico`  
**context:** `comercio_vendas`  
**primary_profiles:** `COM`, `EST`, `SOL`, `REA`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_COM_SOL`, `PAIR_REA_COM`  
**evidence_tags:** `COM_RECEPTOR`, `EST_DIRECTION`, `SOL_DIAGNOSIS`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Entendimento da necessidade do cliente e construção de proposta adequada antes do fechamento.


## APP035 Loja de bairro

**application_id:** `APP035`  
**type:** `negocio`  
**context:** `comercio_vendas`  
**primary_profiles:** `CMD`, `EST`, `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_COM_CMD`, `PAIR_REA_SOL`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `EST_PRIORITY`, `REA_PROGRESS`, `COM_CONNECTION`, `SOL_BOTTLENECK`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Operação de pequeno comércio com compra, estoque, atendimento, organização e venda.


## APP036 Venda em feiras e eventos locais

**application_id:** `APP036`  
**type:** `renda_extra`  
**context:** `comercio_vendas`  
**primary_profiles:** `COM`, `REA`, `CRI`, `PIO`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_CRI_COM`, `PAIR_COM_PIO`  
**evidence_tags:** `COM_CONNECTION`, `REA_PROGRESS`, `CRI_IDENTITY`, `PIO_EXPLORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Comercialização presencial de alimentos, artesanato, roupas ou outros produtos em feiras e eventos.


# 10. Atendimento, hospitalidade e serviço


## APP037 Recepção e atendimento presencial

**application_id:** `APP037`  
**type:** `emprego`  
**context:** `atendimento_hospitalidade`  
**primary_profiles:** `COM`, `REA`, `CMD`, `SOL`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_COM_CMD`, `PAIR_COM_SOL`  
**evidence_tags:** `COM_RECEPTOR`, `REA_PROGRESS`, `CMD_RESPONSIBILITY`, `SOL_BOTTLENECK`  
**entry_level:** `baixo`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Receber pessoas, organizar informações, orientar fluxo e responder demandas em clínicas, hotéis, empresas ou eventos.


## APP038 Garçom ou atendimento em salão

**application_id:** `APP038`  
**type:** `emprego`  
**context:** `atendimento_hospitalidade`  
**primary_profiles:** `COM`, `REA`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_REA_SOL`, `PAIR_COM_CMD`  
**evidence_tags:** `COM_RECEPTOR`, `REA_SEQUENCE`, `SOL_RESTORATION`, `CMD_MOBILIZATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Atendimento de mesas, registro de pedidos, comunicação com cozinha e acompanhamento da experiência do cliente.


## APP039 Barista

**application_id:** `APP039`  
**type:** `oficio`  
**context:** `atendimento_hospitalidade`  
**primary_profiles:** `REA`, `CRI`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`, `PAIR_REA_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `CRI_REFINEMENT`, `COM_RECEPTOR`, `SOL_TESTING`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Preparo de bebidas, atendimento e manutenção de padrão de qualidade em cafeteria.


## APP040 Gestão de aluguel por temporada

**application_id:** `APP040`  
**type:** `negocio`  
**context:** `atendimento_hospitalidade`  
**primary_profiles:** `CMD`, `COM`, `REA`, `SOL`, `EST`  
**compatible_pairs:** `PAIR_COM_CMD`, `PAIR_REA_CMD`, `PAIR_REA_SOL`, `PAIR_EST_CMD`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `COM_ALIGNMENT`, `REA_PROGRESS`, `SOL_RESTORATION`, `EST_PRIORITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Organização de reservas, comunicação com hóspedes, limpeza, manutenção e solução de imprevistos em imóveis de temporada.


## APP041 Buffet e serviço de alimentação para eventos

**application_id:** `APP041`  
**type:** `negocio`  
**context:** `atendimento_hospitalidade`  
**primary_profiles:** `REA`, `CMD`, `SOL`, `COM`, `EST`  
**compatible_pairs:** `PAIR_REA_CMD`, `PAIR_REA_SOL`, `PAIR_REA_COM`, `PAIR_EST_REA`  
**evidence_tags:** `REA_SEQUENCE`, `CMD_DISTRIBUTION`, `SOL_BOTTLENECK`, `COM_ALIGNMENT`, `EST_PRIORITY`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Produção, logística e atendimento de refeições em festas, reuniões ou eventos.


## APP042 Atendimento ao cliente remoto

**application_id:** `APP042`  
**type:** `emprego`  
**context:** `atendimento_hospitalidade`  
**primary_profiles:** `COM`, `SOL`, `REA`, `EST`  
**compatible_pairs:** `PAIR_COM_SOL`, `PAIR_REA_COM`, `PAIR_EST_COM`  
**evidence_tags:** `COM_TRANSLATION`, `SOL_DIAGNOSIS`, `REA_CLOSURE`, `EST_CAUSALITY`  
**entry_level:** `baixo`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Suporte por telefone, chat, e-mail ou aplicativos para orientar, informar e resolver demandas.


# 11. Cuidado e apoio


## APP043 Babá

**application_id:** `APP043`  
**type:** `servico`  
**context:** `cuidado_apoio`  
**primary_profiles:** `REA`, `COM`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_REA_SOL`, `PAIR_COM_CMD`  
**evidence_tags:** `REA_SEQUENCE`, `COM_RECEPTOR`, `SOL_RESTORATION`, `CMD_RESPONSIBILITY`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Cuidado infantil, acompanhamento de rotina, alimentação e atividades conforme orientação da família.


## APP044 Cuidador de idosos

**application_id:** `APP044`  
**type:** `servico`  
**context:** `cuidado_apoio`  
**primary_profiles:** `COM`, `REA`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_COM_SOL`, `PAIR_REA_CMD`  
**evidence_tags:** `COM_RECEPTOR`, `REA_SEQUENCE`, `SOL_RESTORATION`, `CMD_RESPONSIBILITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Apoio à rotina, mobilidade, alimentação, companhia e cuidados não privativos de profissões regulamentadas, conforme qualificação.


## APP045 Pet sitter

**application_id:** `APP045`  
**type:** `servico`  
**context:** `cuidado_apoio`  
**primary_profiles:** `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_REA_SOL`, `PAIR_COM_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `COM_ALIGNMENT`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Cuidado de animais na ausência dos tutores, com alimentação, rotina, higiene básica e comunicação com o cliente.


## APP046 Passeador de cães

**application_id:** `APP046`  
**type:** `servico`  
**context:** `cuidado_apoio`  
**primary_profiles:** `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_REA_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `COM_RECEPTOR`, `SOL_BOTTLENECK`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Serviço recorrente de passeio e manejo básico de cães conforme perfil e segurança do animal.


## APP047 Acompanhante hospitalar não clínico

**application_id:** `APP047`  
**type:** `servico`  
**context:** `cuidado_apoio`  
**primary_profiles:** `COM`, `REA`, `CMD`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_COM_CMD`, `PAIR_REA_CMD`  
**evidence_tags:** `COM_CONNECTION`, `REA_PROGRESS`, `CMD_RESPONSIBILITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `65`  
**status:** `active`

Companhia, apoio prático e comunicação com familiares durante internações, sem executar procedimentos privativos de profissionais de saúde.


## APP048 Recreação infantil

**application_id:** `APP048`  
**type:** `servico`  
**context:** `cuidado_apoio`  
**primary_profiles:** `COM`, `CRI`, `PIO`, `CMD`  
**compatible_pairs:** `PAIR_CRI_COM`, `PAIR_COM_PIO`, `PAIR_CRI_CMD`  
**evidence_tags:** `COM_CONNECTION`, `CRI_FORM`, `PIO_EXPLORATION`, `CMD_MOBILIZATION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Planejamento e condução de brincadeiras, oficinas e atividades para crianças em festas, hotéis ou espaços educativos.


# 12. Educação e conhecimento


## APP049 Aulas particulares

**application_id:** `APP049`  
**type:** `servico`  
**context:** `educacao_conhecimento`  
**primary_profiles:** `COM`, `EST`, `REA`, `CRI`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_REA_COM`, `PAIR_CRI_COM`  
**evidence_tags:** `COM_TRANSLATION`, `EST_CAUSALITY`, `REA_PROGRESS`, `CRI_FORM`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Ensino individual ou em pequenos grupos de conteúdos escolares, idiomas, música ou outras áreas de domínio.


## APP050 Reforço escolar

**application_id:** `APP050`  
**type:** `servico`  
**context:** `educacao_conhecimento`  
**primary_profiles:** `COM`, `EST`, `REA`, `SOL`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_REA_COM`, `PAIR_COM_SOL`  
**evidence_tags:** `COM_TRANSLATION`, `EST_CAUSALITY`, `REA_SEQUENCE`, `SOL_DIAGNOSIS`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Acompanhamento de estudantes com explicação, exercícios, organização e revisão de conteúdos.


## APP051 Professor em instituição de ensino

**application_id:** `APP051`  
**type:** `profissao`  
**context:** `educacao_conhecimento`  
**primary_profiles:** `COM`, `EST`, `CMD`, `REA`, `CRI`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_COM_CMD`, `PAIR_REA_COM`, `PAIR_CRI_COM`  
**evidence_tags:** `COM_TRANSLATION`, `EST_DIRECTION`, `CMD_MOBILIZATION`, `REA_SEQUENCE`, `CRI_FORM`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `90`  
**status:** `active`

Planejamento, ensino e avaliação em escola, curso, faculdade ou outra instituição, conforme formação exigida.


## APP052 Instrutor de curso livre

**application_id:** `APP052`  
**type:** `servico`  
**context:** `educacao_conhecimento`  
**primary_profiles:** `COM`, `REA`, `CRI`, `EST`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_CRI_COM`, `PAIR_EST_COM`  
**evidence_tags:** `COM_TRANSLATION`, `REA_SEQUENCE`, `CRI_FORM`, `EST_DIRECTION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Ensino prático de habilidades não regulamentadas em oficinas, cursos presenciais ou online.


## APP053 Produção de material didático

**application_id:** `APP053`  
**type:** `produto`  
**context:** `educacao_conhecimento`  
**primary_profiles:** `EST`, `COM`, `CRI`, `REA`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_EST_CRI`, `PAIR_CRI_COM`  
**evidence_tags:** `EST_PRIORITY`, `COM_TRANSLATION`, `CRI_FORM`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Criação de apostilas, exercícios, apresentações, roteiros e materiais de apoio para ensino.


## APP054 Mentoria técnica ou profissional

**application_id:** `APP054`  
**type:** `servico`  
**context:** `educacao_conhecimento`  
**primary_profiles:** `COM`, `EST`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_COM_SOL`, `PAIR_COM_CMD`  
**evidence_tags:** `COM_TRANSLATION`, `EST_DIRECTION`, `SOL_DIAGNOSIS`, `CMD_MOBILIZATION`  
**entry_level:** `alto`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `70`  
**status:** `active`

Orientação baseada em experiência prática para ajudar outra pessoa a compreender caminhos, decisões e execução em uma área específica.


# 13. Criação, cultura e conteúdo


## APP055 Fotografia

**application_id:** `APP055`  
**type:** `profissao`  
**context:** `criacao_cultura`  
**primary_profiles:** `CRI`, `COM`, `REA`, `EST`  
**compatible_pairs:** `PAIR_CRI_COM`, `PAIR_CRI_REA`, `PAIR_EST_CRI`  
**evidence_tags:** `CRI_FORM`, `COM_RECEPTOR`, `REA_CLOSURE`, `EST_DIRECTION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Criação de imagens para pessoas, produtos, eventos, imóveis ou projetos autorais.


## APP056 Videomaker

**application_id:** `APP056`  
**type:** `profissao`  
**context:** `criacao_cultura`  
**primary_profiles:** `CRI`, `REA`, `EST`, `COM`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_EST_CRI`, `PAIR_CRI_COM`  
**evidence_tags:** `CRI_FORM`, `REA_SEQUENCE`, `EST_DIRECTION`, `COM_RECEPTOR`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Planejamento, gravação e edição de vídeos para empresas, eventos, pessoas ou projetos próprios.


## APP057 Ilustração

**application_id:** `APP057`  
**type:** `profissao`  
**context:** `criacao_cultura`  
**primary_profiles:** `CRI`, `REA`, `COM`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`  
**evidence_tags:** `CRI_IDENTITY`, `REA_CLOSURE`, `COM_RECEPTOR`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Criação de imagens autorais ou comerciais para publicações, marcas, produtos, materiais educativos ou encomendas.


## APP058 Edição de vídeo

**application_id:** `APP058`  
**type:** `servico`  
**context:** `criacao_cultura`  
**primary_profiles:** `CRI`, `REA`, `SOL`, `EST`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_SOL`, `PAIR_EST_REA`  
**evidence_tags:** `CRI_REFINEMENT`, `REA_CLOSURE`, `SOL_TESTING`, `EST_DIRECTION`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Montagem, ritmo, tratamento e finalização de materiais audiovisuais.


## APP059 Redação e produção de conteúdo

**application_id:** `APP059`  
**type:** `servico`  
**context:** `criacao_cultura`  
**primary_profiles:** `COM`, `CRI`, `EST`, `REA`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_CRI_COM`, `PAIR_EST_CRI`  
**evidence_tags:** `COM_TRANSLATION`, `CRI_IDENTITY`, `EST_PRIORITY`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Pesquisa, escrita, estruturação e adaptação de textos para diferentes objetivos e públicos.


## APP060 Produção cultural

**application_id:** `APP060`  
**type:** `profissao`  
**context:** `criacao_cultura`  
**primary_profiles:** `CRI`, `CMD`, `REA`, `COM`, `EST`  
**compatible_pairs:** `PAIR_CRI_CMD`, `PAIR_REA_CMD`, `PAIR_CRI_COM`, `PAIR_EST_CMD`  
**evidence_tags:** `CRI_FORM`, `CMD_MOBILIZATION`, `REA_PROGRESS`, `COM_ALIGNMENT`, `EST_DIRECTION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `70`  
**status:** `active`

Planejamento e execução de projetos, apresentações, exposições ou iniciativas culturais.


# 14. Eventos


## APP061 Decoração de festas

**application_id:** `APP061`  
**type:** `negocio`  
**context:** `eventos`  
**primary_profiles:** `CRI`, `REA`, `CMD`, `COM`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_CMD`, `PAIR_CRI_COM`  
**evidence_tags:** `CRI_FORM`, `REA_SEQUENCE`, `CMD_DISTRIBUTION`, `COM_RECEPTOR`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Criação, montagem e desmontagem de cenários, mesas e ambientação para eventos.


## APP062 Cerimonial e assessoria de eventos

**application_id:** `APP062`  
**type:** `servico`  
**context:** `eventos`  
**primary_profiles:** `CMD`, `EST`, `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_COM_CMD`, `PAIR_CMD_SOL`  
**evidence_tags:** `CMD_MOBILIZATION`, `EST_PRIORITY`, `REA_PROGRESS`, `COM_ALIGNMENT`, `SOL_BOTTLENECK`  
**entry_level:** `alto`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Planejamento, organização e coordenação de fornecedores, cronogramas e participantes em eventos.


## APP063 Lembrancinhas personalizadas

**application_id:** `APP063`  
**type:** `produto`  
**context:** `eventos`  
**primary_profiles:** `CRI`, `REA`, `COM`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_CRI_COM`  
**evidence_tags:** `CRI_IDENTITY`, `REA_SEQUENCE`, `COM_RECEPTOR`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Criação e produção de pequenos itens personalizados para festas e datas especiais.


## APP064 Locação de itens para festas

**application_id:** `APP064`  
**type:** `negocio`  
**context:** `eventos`  
**primary_profiles:** `EST`, `REA`, `CMD`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_REA_CMD`, `PAIR_CMD_SOL`  
**evidence_tags:** `EST_PRIORITY`, `REA_PROGRESS`, `CMD_RESPONSIBILITY`, `SOL_RESTORATION`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Compra, organização, conservação e aluguel de mesas, louças, painéis, brinquedos ou decoração.


## APP065 Produção de eventos corporativos ou sociais

**application_id:** `APP065`  
**type:** `profissao`  
**context:** `eventos`  
**primary_profiles:** `CMD`, `EST`, `REA`, `CRI`, `COM`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_CRI_CMD`, `PAIR_COM_CMD`  
**evidence_tags:** `CMD_MOBILIZATION`, `EST_DIRECTION`, `REA_PROGRESS`, `CRI_FORM`, `COM_ALIGNMENT`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Coordenação completa de fornecedores, orçamento, cronograma, experiência e execução.


## APP066 Montagem e desmontagem de eventos

**application_id:** `APP066`  
**type:** `servico`  
**context:** `eventos`  
**primary_profiles:** `REA`, `CMD`, `SOL`  
**compatible_pairs:** `PAIR_REA_CMD`, `PAIR_REA_SOL`, `PAIR_CMD_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `CMD_DISTRIBUTION`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Execução logística de estruturas, decoração, equipamentos e organização física do espaço.


# 15. Administração e finanças


## APP067 Assistente administrativo

**application_id:** `APP067`  
**type:** `emprego`  
**context:** `administracao_financas`  
**primary_profiles:** `REA`, `EST`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_REA_COM`, `PAIR_REA_SOL`  
**evidence_tags:** `REA_SEQUENCE`, `EST_PRIORITY`, `COM_ALIGNMENT`, `SOL_BOTTLENECK`  
**entry_level:** `baixo`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Organização de documentos, cadastros, agenda, controles, atendimento e apoio operacional.


## APP068 Secretariado remoto

**application_id:** `APP068`  
**type:** `servico`  
**context:** `administracao_financas`  
**primary_profiles:** `REA`, `COM`, `EST`, `CMD`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_EST_REA`, `PAIR_COM_CMD`  
**evidence_tags:** `REA_SEQUENCE`, `COM_ALIGNMENT`, `EST_PRIORITY`, `CMD_RESPONSIBILITY`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Organização de agenda, mensagens, documentos, reuniões e rotinas administrativas à distância.


## APP069 BPO financeiro para pequenos negócios

**application_id:** `APP069`  
**type:** `servico`  
**context:** `administracao_financas`  
**primary_profiles:** `EST`, `REA`, `SOL`, `COM`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_REA_SOL`, `PAIR_EST_SOL`  
**evidence_tags:** `EST_PRIORITY`, `REA_SEQUENCE`, `SOL_DIAGNOSIS`, `COM_ALIGNMENT`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Execução e organização terceirizada de contas a pagar, receber, conciliações e controles financeiros.


## APP070 Cobrança e negociação de pagamentos

**application_id:** `APP070`  
**type:** `emprego`  
**context:** `administracao_financas`  
**primary_profiles:** `COM`, `REA`, `EST`  
**compatible_pairs:** `PAIR_REA_COM`, `PAIR_EST_COM`  
**evidence_tags:** `COM_RECEPTOR`, `REA_CLOSURE`, `EST_PRIORITY`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Contato com clientes, organização de pendências e negociação de condições de pagamento.


## APP071 Organização documental

**application_id:** `APP071`  
**type:** `servico`  
**context:** `administracao_financas`  
**primary_profiles:** `EST`, `REA`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_EST_SOL`, `PAIR_REA_SOL`  
**evidence_tags:** `EST_CAUSALITY`, `REA_SEQUENCE`, `SOL_RESTORATION`  
**entry_level:** `baixo`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Classificação, padronização, digitalização e manutenção de arquivos físicos ou digitais.


## APP072 Contabilidade

**application_id:** `APP072`  
**type:** `profissao`  
**context:** `administracao_financas`  
**primary_profiles:** `EST`, `SOL`, `REA`, `COM`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_EST_REA`, `PAIR_EST_COM`  
**evidence_tags:** `EST_CAUSALITY`, `SOL_DIAGNOSIS`, `REA_SEQUENCE`, `COM_TRANSLATION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Escrituração, demonstrações, obrigações fiscais e orientação contábil conforme legislação e habilitação profissional.


# 16. Produção e logística


## APP073 Separação e expedição de pedidos

**application_id:** `APP073`  
**type:** `emprego`  
**context:** `producao_logistica`  
**primary_profiles:** `REA`, `SOL`, `EST`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_EST_REA`  
**evidence_tags:** `REA_SEQUENCE`, `SOL_RESTORATION`, `EST_PRIORITY`  
**entry_level:** `baixo`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Conferência, embalagem, etiquetagem e preparação de pedidos para envio.


## APP074 Controle de estoque

**application_id:** `APP074`  
**type:** `emprego`  
**context:** `producao_logistica`  
**primary_profiles:** `EST`, `REA`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_EST_SOL`, `PAIR_REA_SOL`  
**evidence_tags:** `EST_CAUSALITY`, `REA_SEQUENCE`, `SOL_BOTTLENECK`  
**entry_level:** `baixo`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Registro, organização, conferência e reposição de materiais ou produtos.


## APP075 Compras e suprimentos

**application_id:** `APP075`  
**type:** `emprego`  
**context:** `producao_logistica`  
**primary_profiles:** `EST`, `COM`, `REA`, `CMD`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_EST_REA`, `PAIR_EST_CMD`  
**evidence_tags:** `EST_PRIORITY`, `COM_ALIGNMENT`, `REA_PROGRESS`, `CMD_RESPONSIBILITY`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Pesquisa, comparação, negociação e aquisição de materiais ou produtos necessários à operação.


## APP076 Planejamento de produção

**application_id:** `APP076`  
**type:** `emprego`  
**context:** `producao_logistica`  
**primary_profiles:** `EST`, `REA`, `CMD`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_EST_SOL`  
**evidence_tags:** `EST_DIRECTION`, `REA_SEQUENCE`, `CMD_DISTRIBUTION`, `SOL_BOTTLENECK`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Organização de quantidade, sequência, capacidade, prazos e recursos de uma produção.


## APP077 Conferência de qualidade

**application_id:** `APP077`  
**type:** `emprego`  
**context:** `producao_logistica`  
**primary_profiles:** `SOL`, `EST`, `REA`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_REA_SOL`, `PAIR_EST_REA`  
**evidence_tags:** `SOL_TESTING`, `EST_PRIORITY`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Inspeção de produtos, peças, documentos ou entregas conforme critérios definidos.


## APP078 Roteirização de entregas

**application_id:** `APP078`  
**type:** `emprego`  
**context:** `producao_logistica`  
**primary_profiles:** `EST`, `REA`, `SOL`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_EST_SOL`  
**evidence_tags:** `EST_DIRECTION`, `REA_SEQUENCE`, `SOL_BOTTLENECK`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Organização de rotas considerando distância, tempo, prioridade e capacidade de entrega.


# 17. Técnico e tecnologia


## APP079 Suporte técnico de informática

**application_id:** `APP079`  
**type:** `servico`  
**context:** `tecnico_tecnologia`  
**primary_profiles:** `SOL`, `COM`, `EST`, `REA`  
**compatible_pairs:** `PAIR_COM_SOL`, `PAIR_EST_SOL`, `PAIR_REA_SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `COM_TRANSLATION`, `EST_CAUSALITY`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `95`  
**status:** `active`

Atendimento, diagnóstico e resolução de problemas em computadores, sistemas e periféricos.


## APP080 Manutenção de computadores

**application_id:** `APP080`  
**type:** `oficio`  
**context:** `tecnico_tecnologia`  
**primary_profiles:** `SOL`, `EST`, `REA`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_REA_SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `EST_CAUSALITY`, `REA_SEQUENCE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Diagnóstico, limpeza, troca de componentes e recuperação funcional de equipamentos.


## APP081 Criação de sites institucionais

**application_id:** `APP081`  
**type:** `servico`  
**context:** `tecnico_tecnologia`  
**primary_profiles:** `CRI`, `SOL`, `EST`, `REA`, `COM`  
**compatible_pairs:** `PAIR_CRI_SOL`, `PAIR_EST_CRI`, `PAIR_EST_SOL`, `PAIR_CRI_COM`  
**evidence_tags:** `CRI_FORM`, `SOL_TESTING`, `EST_DIRECTION`, `REA_CLOSURE`, `COM_RECEPTOR`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Planejamento, construção e publicação de sites simples para profissionais e pequenos negócios.


## APP082 Automação no-code

**application_id:** `APP082`  
**type:** `servico`  
**context:** `tecnico_tecnologia`  
**primary_profiles:** `SOL`, `EST`, `PIO`, `REA`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_PIO_SOL`, `PAIR_EST_PIO`, `PAIR_REA_SOL`  
**evidence_tags:** `SOL_DIAGNOSIS`, `EST_CAUSALITY`, `PIO_EXPERIMENTATION`, `REA_CLOSURE`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Criação de fluxos automáticos entre formulários, planilhas, bancos de dados e ferramentas digitais.


## APP083 Teste de software e QA manual

**application_id:** `APP083`  
**type:** `emprego`  
**context:** `tecnico_tecnologia`  
**primary_profiles:** `SOL`, `EST`, `REA`, `PIO`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_REA_SOL`, `PAIR_PIO_SOL`  
**evidence_tags:** `SOL_TESTING`, `EST_CAUSALITY`, `REA_SEQUENCE`, `PIO_EXPERIMENTATION`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Execução de cenários, reprodução de falhas e registro de problemas em sistemas digitais.


## APP084 Análise de dados

**application_id:** `APP084`  
**type:** `profissao`  
**context:** `tecnico_tecnologia`  
**primary_profiles:** `EST`, `SOL`, `PIO`, `COM`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_EST_PIO`, `PAIR_EST_COM`  
**evidence_tags:** `EST_CAUSALITY`, `SOL_DIAGNOSIS`, `PIO_EXPLORATION`, `COM_TRANSLATION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Organização, exploração e interpretação de dados para responder perguntas e apoiar decisões.


# 18. Profissões especializadas


## APP085 Arquitetura

**application_id:** `APP085`  
**type:** `profissao`  
**context:** `profissoes_especializadas`  
**primary_profiles:** `CRI`, `EST`, `SOL`, `COM`, `CMD`  
**compatible_pairs:** `PAIR_EST_CRI`, `PAIR_CRI_SOL`, `PAIR_EST_SOL`, `PAIR_CRI_CMD`  
**evidence_tags:** `CRI_FORM`, `EST_DIRECTION`, `SOL_TESTING`, `COM_RECEPTOR`, `CMD_MOBILIZATION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Concepção, planejamento e acompanhamento de projetos arquitetônicos conforme habilitação profissional.


## APP086 Engenharia

**application_id:** `APP086`  
**type:** `profissao`  
**context:** `profissoes_especializadas`  
**primary_profiles:** `EST`, `SOL`, `REA`, `CMD`, `PIO`  
**compatible_pairs:** `PAIR_EST_SOL`, `PAIR_EST_REA`, `PAIR_EST_CMD`, `PAIR_PIO_SOL`  
**evidence_tags:** `EST_CAUSALITY`, `SOL_DIAGNOSIS`, `REA_PROGRESS`, `CMD_MOBILIZATION`, `PIO_EXPERIMENTATION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Projeto, cálculo, análise, execução e solução técnica em diferentes áreas conforme habilitação profissional.


## APP087 Advocacia

**application_id:** `APP087`  
**type:** `profissao`  
**context:** `profissoes_especializadas`  
**primary_profiles:** `EST`, `COM`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_EST_SOL`, `PAIR_COM_CMD`  
**evidence_tags:** `EST_CAUSALITY`, `COM_TRANSLATION`, `SOL_DIAGNOSIS`, `CMD_DECISION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Análise jurídica, orientação, negociação e representação de clientes conforme habilitação profissional.


## APP088 Psicologia

**application_id:** `APP088`  
**type:** `profissao`  
**context:** `profissoes_especializadas`  
**primary_profiles:** `COM`, `EST`, `SOL`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_COM_SOL`, `PAIR_EST_SOL`  
**evidence_tags:** `COM_RECEPTOR`, `EST_CAUSALITY`, `SOL_DIAGNOSIS`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Avaliação, escuta e intervenção psicológica conforme formação e regulamentação profissional.


## APP089 Nutrição

**application_id:** `APP089`  
**type:** `profissao`  
**context:** `profissoes_especializadas`  
**primary_profiles:** `EST`, `COM`, `SOL`, `REA`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_COM_SOL`, `PAIR_EST_SOL`, `PAIR_REA_COM`  
**evidence_tags:** `EST_CAUSALITY`, `COM_TRANSLATION`, `SOL_DIAGNOSIS`, `REA_PROGRESS`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Avaliação e orientação nutricional conforme formação e regulamentação profissional.


## APP090 Enfermagem

**application_id:** `APP090`  
**type:** `profissao`  
**context:** `profissoes_especializadas`  
**primary_profiles:** `REA`, `SOL`, `COM`, `CMD`  
**compatible_pairs:** `PAIR_REA_SOL`, `PAIR_COM_SOL`, `PAIR_REA_CMD`  
**evidence_tags:** `REA_SEQUENCE`, `SOL_RESTORATION`, `COM_RECEPTOR`, `CMD_RESPONSIBILITY`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `true`  
**base_priority:** `85`  
**status:** `active`

Assistência, acompanhamento e procedimentos de enfermagem conforme formação e regulamentação profissional.


# 19. Negócios e empreendedorismo


## APP091 Loja virtual própria

**application_id:** `APP091`  
**type:** `negocio`  
**context:** `negocios`  
**primary_profiles:** `EST`, `REA`, `CRI`, `COM`, `SOL`, `PIO`  
**compatible_pairs:** `PAIR_EST_REA`, `PAIR_CRI_COM`, `PAIR_REA_SOL`, `PAIR_EST_PIO`  
**evidence_tags:** `EST_PRIORITY`, `REA_PROGRESS`, `CRI_IDENTITY`, `COM_RECEPTOR`, `SOL_BOTTLENECK`, `PIO_EXPLORATION`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `90`  
**status:** `active`

Operação de e-commerce com seleção de produtos, apresentação, vendas, atendimento e logística.


## APP092 Empresa de prestação de serviços locais

**application_id:** `APP092`  
**type:** `negocio`  
**context:** `negocios`  
**primary_profiles:** `CMD`, `EST`, `REA`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_COM_CMD`, `PAIR_REA_SOL`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `EST_PRIORITY`, `REA_PROGRESS`, `COM_CONNECTION`, `SOL_BOTTLENECK`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `85`  
**status:** `active`

Estruturação de uma operação de serviços como limpeza, manutenção, beleza, fotografia, reparos ou atendimento especializado.


## APP093 Agência de serviços digitais

**application_id:** `APP093`  
**type:** `negocio`  
**context:** `negocios`  
**primary_profiles:** `CMD`, `EST`, `CRI`, `COM`, `REA`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_CRI_CMD`, `PAIR_COM_CMD`, `PAIR_EST_CRI`  
**evidence_tags:** `CMD_MOBILIZATION`, `EST_DIRECTION`, `CRI_IDENTITY`, `COM_ALIGNMENT`, `REA_PROGRESS`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `75`  
**status:** `active`

Prestação organizada de serviços como design, conteúdo, mídia, sites, automação ou marketing.


## APP094 Consultoria especializada

**application_id:** `APP094`  
**type:** `servico`  
**context:** `negocios`  
**primary_profiles:** `EST`, `COM`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_EST_COM`, `PAIR_EST_SOL`, `PAIR_EST_CMD`  
**evidence_tags:** `EST_DIRECTION`, `COM_TRANSLATION`, `SOL_DIAGNOSIS`, `CMD_DECISION`  
**entry_level:** `alto`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Análise de problemas, orientação e recomendação de caminhos em uma área de domínio técnico ou profissional.


## APP095 Pequena produção própria

**application_id:** `APP095`  
**type:** `negocio`  
**context:** `negocios`  
**primary_profiles:** `REA`, `CRI`, `EST`, `SOL`, `CMD`  
**compatible_pairs:** `PAIR_CRI_REA`, `PAIR_EST_REA`, `PAIR_REA_SOL`, `PAIR_REA_CMD`  
**evidence_tags:** `REA_SEQUENCE`, `CRI_FORM`, `EST_PRIORITY`, `SOL_RESTORATION`, `CMD_DISTRIBUTION`  
**entry_level:** `medio`  
**formalization_level:** `formal`  
**requires_specific_training:** `true`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Operação de fabricação em pequena escala de alimentos, cosméticos permitidos, artesanato, vestuário, decoração ou outros produtos.


## APP096 Negócio familiar

**application_id:** `APP096`  
**type:** `negocio`  
**context:** `negocios`  
**primary_profiles:** `CMD`, `REA`, `EST`, `COM`, `SOL`  
**compatible_pairs:** `PAIR_EST_CMD`, `PAIR_REA_CMD`, `PAIR_COM_CMD`, `PAIR_REA_SOL`  
**evidence_tags:** `CMD_RESPONSIBILITY`, `REA_PROGRESS`, `EST_PRIORITY`, `COM_ALIGNMENT`, `SOL_BOTTLENECK`  
**entry_level:** `medio`  
**formalization_level:** `ambos`  
**requires_specific_training:** `false`  
**regulated_activity:** `false`  
**base_priority:** `80`  
**status:** `active`

Participação ou gestão de uma operação familiar em comércio, serviços, produção, alimentação ou outra atividade econômica.


# 20. Distribuição por contexto

| Contexto | Quantidade |
|---|---:|

| Alimentação e produção caseira | 6 |

| Artesanato e trabalho manual | 6 |

| Beleza e cuidados pessoais | 6 |

| Serviços domésticos e organização | 6 |

| Construção, reparo e manutenção | 6 |

| Comércio e vendas | 6 |

| Atendimento, hospitalidade e serviço | 6 |

| Cuidado e apoio | 6 |

| Educação e conhecimento | 6 |

| Criação, cultura e conteúdo | 6 |

| Eventos | 6 |

| Administração e finanças | 6 |

| Produção e logística | 6 |

| Técnico e tecnologia | 6 |

| Profissões especializadas | 6 |

| Negócios e empreendedorismo | 6 |

| **Total** | **96** |

---

# 21. Observação sobre compatibilidade

A associação entre aplicação e perfil indica compatibilidade de mecanismo, não exclusividade.

Por exemplo, uma mesma atividade como venda de brigadeiros pode aparecer relacionada a Criador, Realizador, Comunicador, Estrategista e Solucionador por motivos diferentes:

- criação e identidade do produto;
- produção e entrega;
- relacionamento e venda;
- custos, prioridade e organização;
- resolução de imprevistos e funcionamento da produção.

A seleção final de exemplos para cada pessoa deve considerar o conjunto de perfis e evidências comportamentais do resultado, e não apenas o título da atividade.
