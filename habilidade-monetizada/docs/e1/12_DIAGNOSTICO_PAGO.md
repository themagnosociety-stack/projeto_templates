# Habilidade Monetizada — 12. Diagnóstico do Mapa (produto pago)

**Status:** perguntas aprovadas em 27/11/2026; regra de montagem do Mapa em proposta
**Relação:** detalha o §4 e o §5 do Doc 11. A biblioteca de rendas está em `revisao/mapa_pago/` (ficha aprovada em 27/11/2026).

## 1. Princípios

1. **Mínimo necessário.** Só entra pergunta que muda o resultado. São 11 perguntas, todas de escolha, em cerca de 10 a 12 minutos.
2. **Tudo ligado ao conteúdo.** Toda alternativa aponta para uma habilidade, uma condição de acesso ou um filtro da biblioteca. Pergunta sem ligação sai.
3. **Sem resposta escrita.** O que não entra no cálculo não é perguntado.
4. **Sem pergunta de gênero.** O texto do resultado é neutro.
5. **Foco online e remoto.** Rendas presenciais aparecem só como bônus, numa seção separada.
6. **O perfil do quiz gratuito não confirma habilidade** (Doc 11 §4.1). Ele só desempata.

## 2. Perguntas

### Parte 1 — Seu jeito

As perguntas 1, 2 e 3 usam a mesma lista de 20 opções. Em todas, a pessoa pode marcar várias.

1. **O que as pessoas costumam te pedir ajuda?**
2. **O que você faz com facilidade?**
3. **O que te cansa, mesmo quando você faz bem?**

| # | Opção | Grupo de habilidades |
|---|---|---|
| 1 | Organizar informações, arquivos ou documentos | Organização de informações |
| 2 | Pesquisar algo e trazer as melhores opções | Pesquisa, Comparação, Curadoria |
| 3 | Planejar algo do começo ao fim (viagem, festa, rotina da casa) | Planejamento, Priorização |
| 4 | Controlar contas, gastos e orçamento | Organização de recursos, Padrões |
| 5 | Escrever bem: mensagens, textos, currículos | Comunicação escrita |
| 6 | Explicar coisas de um jeito fácil de entender | Explicação, Adaptação de linguagem |
| 7 | Responder mensagens e atender pessoas com paciência | Escuta, Relacionamento, Alinhamento |
| 8 | Falar bem em vídeo ou áudio | Apresentação oral, Explicação |
| 9 | Deixar algo bonito: arte, convite, post | Composição, Identidade |
| 10 | Criar algo personalizado (tema de festa, presente, lembrança) | Personalização, Conceitos |
| 11 | Editar fotos ou vídeos, no celular ou no computador | Composição, Narrativa, Refinamento |
| 12 | Cuidar de redes sociais: pensar no que postar e publicar | Narrativa, Produção consistente, Experimentação |
| 13 | Resolver problemas de celular, computador ou aplicativos | Diagnóstico, Reparo |
| 14 | Descobrir por que algo deu errado | Causa raiz, Teste de hipóteses |
| 15 | Colocar tarefas e prazos em dia, sem deixar nada esquecido | Organização de tarefas, Pendências |
| 16 | Fazer trabalho repetitivo com capricho (cadastrar, digitar, conferir) | Produção consistente, Verificação |
| 17 | Organizar pessoas: combinar quem faz o quê (família, igreja, escola) | Coordenação, Responsáveis |
| 18 | Indicar ou vender algo e a pessoa comprar | Persuasão, Negociação, Relacionamento |
| 19 | Garimpar achados e perceber oportunidades | Identificação de oportunidades |
| 20 | Testar ideias novas e aprender coisas novas por conta própria | Experimentação, Aprendizagem pela prática |

### Parte 2 — O que você já sabe fazer

4. **O que você já sabe usar ou fazer?** Pode marcar várias. São 27 alternativas em 4 blocos. A lista completa, com a marcação "fácil de aprender", está em `Q4` em `revisao/mapa_pago/biblioteca_pago.py`.
   - **Fáceis de aprender:** Canva, CapCut, edição de fotos, Google Docs, agenda do Google, Instagram e TikTok, WhatsApp Business, cadastro no Google, sites de venda de cursos e Zoom.
   - **Difíceis de aprender rápido:** contas automáticas em planilha, ABNT, automação, edição de áudio, sites prontos, venda em marketplaces, anúncios pagos, LinkedIn, outro idioma, ensino, moda, artesanato, costura, consertos, configuração de aparelhos, milhas e Airbnb.
5. **Alguma dessas coisas você já fez em troca de dinheiro?** Mostra só o que a pessoa marcou na pergunta 4.

### Parte 3 — Sua vida hoje

6. **Quantas horas por semana você teria para isso?** Até 5 (menos de 1 por dia) · 5 a 10 · Mais de 10.
7. **Você consegue reservar o mesmo horário todos os dias, por exemplo das 9h às 12h?** Sim · Não.
8. **Quanto você poderia investir para começar?** Nada · Até R$ 100 · Até R$ 500.
9. **Você tem computador ou notebook?** Só tenho celular · Tenho celular e computador.

### Parte 4 — O que você quer

10. **Com o que você se sente à vontade?** Pode marcar várias.
    - Aparecer em vídeo
    - Gravar áudios com a minha voz
    - Conversar com clientes por mensagem
    - Conversar por chamada de vídeo
    - Oferecer meu trabalho para quem não conheço
    - Vender produtos
11. **Como você prefere trabalhar?** Um trabalho de cada vez · Clientes fixos todo mês · Criar algo pronto para vender várias vezes · Tanto faz.

**Fora de propósito:** "quanto você quer ganhar". Quase não muda quais rendas aparecem e cria expectativa de valor que o Mapa não promete.

## 3. Regra de montagem do Mapa (proposta)

A implementação de referência está em `revisao/mapa_pago/montar_mapa.py`, e a simulação com duas pessoas de exemplo em `simulacao_mapa.md`.

### 3.1 Filtros: a renda sai do Mapa quando

- exige computador e a pessoa só tem celular;
- pede **duas faixas** de horas acima do que a pessoa tem. Uma faixa acima não elimina: a renda vai para as adicionais, com aviso;
- pede horário fixo e a pessoa disse que não consegue reservar;
- pede mais investimento do que a pessoa pode fazer;
- exige vídeo ou áudio, voz gravada ou conversa com clientes, e a pessoa não marcou isso na pergunta 10;
- paga só por comissão, e a pessoa não marcou "oferecer meu trabalho" nem "vender produtos";
- exige uma ferramenta **difícil de aprender** que a pessoa não marcou.

### 3.2 Pontuação (pesos iniciais, a calibrar no piloto)

| Sinal | Pontos |
|---|---|
| Opção da renda marcada em "faço com facilidade" | +3 cada |
| Opção da renda marcada em "me pedem ajuda" | +2 cada |
| Opção da renda marcada em "me cansa" | −3 cada |
| Já recebeu dinheiro por uma ferramenta que a renda exige | +4 |
| Falta uma ferramenta fácil de aprender | −2 cada, com aviso "precisa aprender antes" |
| Formato igual ao preferido | +1 |
| Precisa oferecer o trabalho e a pessoa não marcou essa opção | −2. O aviso aparece uma vez, no topo do Mapa |
| Âncora entre as habilidades dos dois perfis do quiz gratuito | +1 (só desempate) |
| Serviço sem evidência de contratação | −1 |

### 3.3 Camadas

- **5 prioritárias:**
  - a renda tem "facilidade" ou "dinheiro" e pelo menos 2 sinais vindos das respostas;
  - não é só comissão, não falta ferramenta, não está entre o que cansa e não pede mais horas do que a pessoa tem;
  - no máximo 2 da mesma família.
- **5 fortes:** pelo menos 1 sinal, sem comissão, sem "cansa" e sem pedir mais horas.
- **11 adicionais:** pelo menos 1 sinal e pontuação positiva. Comissão, ferramenta a aprender e horas a mais entram aqui, sempre com aviso.
- **Bônus presencial:** até 3, com pelo menos 1 sinal.
- **Sem preenchimento artificial** (Doc 11 §18): se não houver rendas com sinal suficiente, o Mapa mostra menos que 21.

### 3.4 Resultado da simulação

| Pessoa | Prioritárias | Fortes | Adicionais | Bônus |
|---|---|---|---|---|
| Ana: só celular, até 5 h, criativa, já recebeu por artes no Canva | 5 | 5 | 7 | 1 |
| Bia: computador, 5 a 10 h, organizada, já recebeu por planilhas | 5 | 5 | 11 | 3 |

## 4. Em aberto

- Calibrar os pesos com respostas reais (piloto).
- Quantas habilidades o Mapa mostra, e como (Doc 11 §19).
- **Evidências de mercado não aparecem no Mapa** (decisão de 27/11/2026). Elas continuam na biblioteca, como base interna para escolher quais rendas entram.
- Os planos de 30 dias estão no Doc 14.
