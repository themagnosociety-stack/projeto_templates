# Pontos para revisão editorial

Coisas encontradas na documentação que **não são bugs de programação**. O
sistema funciona com todas elas. Resolver qualquer uma exige escrever ou
decidir conteúdo, o que cabe a quem escreveu os documentos.

Verificadas em 29/08/2026, contra `docs/final/`.

---

## Já resolvido

### ✅ R0 — Duas grafias para a dupla Realizador + Comunicador

**Era:** o doc 04 escrevia `PAIR_REA_COM`; o doc 08 escrevia `PAIR_COM_REA`
em 24 aplicações. Para o sistema eram duplas diferentes, e quem tirasse
Realizador + Comunicador ficava sem nenhuma profissão compatível.

**Prova de qual estava errada:** as 21 duplas do doc 04 seguem sem exceção a
ordem oficial dos perfis (EST, CRI, REA, COM, CMD, PIO, SOL). Realizador vem
antes de Comunicador nessa ordem. O doc 07 também já usava `PAIR_REA_COM`.
O doc 08 era o único divergente.

**Feito:** as 24 ocorrências no doc 08 foram corrigidas para `PAIR_REA_COM`.
Nenhum texto lido pelo usuário mudou — só o rótulo interno.
A dupla passou de 0 para 24 profissões compatíveis.

---

### ✅ R1 — Duas evidências nunca eram acionadas pelo quiz

**Era:** `REA_SEQUENCE` e `COM_CONNECTION` constavam da lista oficial das 28
evidências, mas não apareciam em nenhuma das 84 alternativas. As outras 26
apareciam de 1 a 6 vezes cada, sem critério.

**Feito:** o doc 03 novo redistribuiu as evidências das alternativas. As 28
agora aparecem **exatamente 3 vezes cada** — 4 evidências × 7 perfis × 3
ocorrências = 84 alternativas.

**Conferido aqui:** as 28 evidências distintas estão presentes, cada uma 3
vezes; os 7 perfis continuam com 12 alternativas cada, 3 em cada posição
A, B, C e D; cada dupla continua se enfrentando em 6 perguntas. Nada do
desempate mudou.

**Virou validação obrigatória** em `scripts/validate-seed.mjs`: uma evidência
fora da contagem de 3 agora impede a importação.

---

### ✅ R2 — Duplas com poucas profissões associadas

**Era:** 6 duplas não alcançavam nem 3 profissões diretamente compatíveis, e
o sistema tinha um "critério de emergência" (níveis 2 e 3 do §29.1 antigo)
que aceitava profissões ligadas só ao perfil dominante para não deixar
ninguém sem resultado. `PAIR_CMD_PIO` tinha zero.

**Feito:** o doc 08 novo revisou os `primary_profiles` e os
`compatible_pairs` das 96 profissões. Passou a valer a regra de que cada
profissão tem de 2 a 4 perfis primários e que os pares declarados são
formados por esses mesmos perfis.

**Conferido aqui**, uma dupla por uma dupla:

| Dupla | Profissões | Contextos |
|---|---:|---:|
| `PAIR_CRI_CMD` | 6 | 5 |
| `PAIR_REA_PIO` | 6 | 5 |
| `PAIR_CMD_PIO` | 6 | 6 |
| `PAIR_CMD_SOL` | 6 | 4 |
| `PAIR_COM_PIO` | 7 | 5 |
| `PAIR_REA_CMD` | 8 | 6 |
| `PAIR_PIO_SOL` | 8 | 5 |
| demais 14 duplas | 11 a 31 | 7 a 13 |

Todas as 21 passam do mínimo de 6 profissões e de 3 contextos.

**Efeito no sistema:** o critério de emergência foi **removido**. A seleção
usa só profissões diretamente compatíveis com a dupla. Se algum dia a base
ficar abaixo de 6, o sistema para e avisa, em vez de entregar em silêncio um
resultado de qualidade menor.

---

## Em aberto

### 1. Duas evidências não influenciam a escolha das profissões

`EST_ANTICIPATION` e `REA_INITIATION` são acionadas normalmente pelo quiz
(3 alternativas cada, como todas as outras), mas **não aparecem em nenhuma
das 96 profissões**.

**Efeito:** elas contam para o perfil da pessoa e para a escolha das
habilidades, mas nunca fazem diferença em quais 3 profissões aparecem.

**Não é erro de regra:** nenhum documento exige que toda evidência apareça na
biblioteca de profissões. A exigência do doc 10 §38 é a inversa — toda
profissão precisa ter pelo menos uma evidência de cada perfil primário dela,
e isso está cumprido nas 96.

**Se for para corrigir:** acrescentar essas duas evidências às profissões em
que elas realmente se aplicam. É decisão editorial, não conserto.

Fica registrado como aviso na importação, sem bloquear.

---

## Verificado e correto

Rodado contra os documentos, tudo confere:

- 7 perfis, 21 perguntas, 84 alternativas, 21 duplas, 42 combinações
- 140 habilidades por perfil, 105 combinadas, 126 pontos fortes, 96 profissões
- 4 alternativas por pergunta, uma de cada letra, sem perfil repetido
- cada perfil aparece 12 vezes, exatamente 3 em cada posição A, B, C e D
- cada uma das 28 evidências aparece exatamente 3 vezes nas 84 alternativas
- cada uma das 21 duplas se enfrenta em exatamente 6 perguntas
- o gabarito do doc 03 §8 bate 100% com as marcações dentro das perguntas
- todas as 42 combinações têm exatamente 3 características
- todas as 21 duplas têm exatamente 5 habilidades combinadas
- todas as 42 combinações têm exatamente 3 pontos fortes
- as combinações do doc 05 e do doc 09 §8 são o mesmo conjunto
- cada profissão tem de 2 a 4 perfis primários
- todo par declarado numa profissão é formado por perfis primários dela
- toda profissão tem ao menos uma evidência de cada perfil primário seu
- todas as 21 duplas têm pelo menos 6 profissões e 3 contextos
- nenhuma referência quebrada a perfil, dupla, combinação ou evidência
