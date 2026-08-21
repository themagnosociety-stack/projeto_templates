# Pontos para revisão editorial

Coisas encontradas na documentação que **não são bugs de programação**. O
sistema funciona com todas elas. Resolver qualquer uma exige escrever ou
decidir conteúdo, o que cabe a quem escreveu os documentos.

Verificadas em 21/08/2026, contra `docs/final/`.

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

## Em aberto

### 1. Duas evidências nunca são acionadas pelo quiz

`REA_SEQUENCE` e `COM_CONNECTION` constam da lista oficial das 28 evidências
(doc 03 §6 e doc 10 §8), mas **não aparecem em nenhuma das 84 alternativas**.

Contagem das 26 restantes: aparecem de 1 a 6 vezes cada.

**Efeito:** habilidades e profissões que dependem dessas duas evidências
recebem contribuição zero, sempre. Nenhuma habilidade zera por completo por
causa disso, mas o peso relativo delas fica distorcido.

**Possibilidades:** ou é intencional (reservadas para o produto pago), ou o
instrumento de 21 perguntas deixou de cobri-las.

**Se for para corrigir:** exige trocar alternativas do quiz, o que muda a
versão do instrumento.

---

### 2. Seis duplas com poucas profissões associadas

O critério principal de seleção de profissões (doc 10 §29.1, nível 1) exige
pelo menos 3 profissões marcadas com a dupla do usuário. Estas não alcançam,
ou alcançam sem variedade de contexto:

| Dupla | Profissões | Contextos | Situação |
|---|---:|---:|---|
| `PAIR_CMD_PIO` | 0 | 0 | cai para o critério de emergência |
| `PAIR_REA_PIO` | 1 | 1 | cai para o critério de emergência |
| `PAIR_CRI_PIO` | 2 | 1 | cai para o critério de emergência |
| `PAIR_EST_PIO` | 3 | 2 | atinge o mínimo, sem variedade |
| `PAIR_COM_PIO` | 3 | 2 | atinge o mínimo, sem variedade |
| `PAIR_CMD_SOL` | 3 | 1 | atinge o mínimo, sem variedade |

As outras 15 duplas têm de 5 a 43 profissões, com folga.

**Causa:** o perfil Pioneiro aparece em apenas 12 das 96 profissões. Para
comparar, o Realizador aparece em 88.

**Efeito:** quem tirar essas combinações recebe resultado normalmente, mas as
3 profissões vêm de um critério mais fraco que o das outras 36 combinações.
A regra de variedade de contexto (§29.8) também não consegue operar.

**Se for para corrigir:** escrever profissões novas com Pioneiro em
`compatible_pairs`, ou marcar profissões existentes com essas duplas.

---

## Verificado e correto

Rodado contra os documentos, tudo confere:

- 7 perfis, 21 perguntas, 84 alternativas, 21 duplas, 42 combinações
- 140 habilidades por perfil, 105 combinadas, 126 pontos fortes, 96 profissões
- 4 alternativas por pergunta, uma de cada letra, sem perfil repetido
- cada perfil aparece 12 vezes, exatamente 3 em cada posição A, B, C e D
- cada uma das 21 duplas se enfrenta em exatamente 6 perguntas
- o gabarito do doc 03 §8 bate 100% com as marcações dentro das perguntas
- todas as 42 combinações têm exatamente 3 características
- todas as 21 duplas têm exatamente 5 habilidades combinadas
- todas as 42 combinações têm exatamente 3 pontos fortes
- as combinações do doc 05 e do doc 09 §8 são o mesmo conjunto
- nenhuma referência quebrada a perfil, dupla, combinação ou evidência
