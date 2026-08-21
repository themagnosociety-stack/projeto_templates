/**
 * Montagem do resultado gratuito.
 *
 * Recebe o resultado já calculado e os registros de conteúdo, e devolve os
 * 8 blocos na ordem do doc 09 §2.
 *
 * Nada aqui reescreve, resume ou reinterpreta texto: o conteúdo sai da base
 * exatamente como foi cadastrado (§26 "Não resumir ou reescrever o texto").
 *
 * Também é aqui que se garante o §33: nenhum dado interno vaza para a tela.
 * Pontuação, evidências, identificadores, pesos e nomes de tabela ficam de
 * fora do objeto devolvido.
 */

/**
 * @param {object} input
 * @param {object} input.result            registro de quiz_results
 * @param {object} input.dominantProfile   registro de profiles
 * @param {object} input.secondaryProfile  registro de profiles
 * @param {object} input.interpretation    registro de directional_interpretations
 * @param {Array}  input.skills            3 registros de combined_skills
 * @param {Array}  input.strengths         3 registros de directional_strengths
 * @param {Array}  input.applications      3 registros de applications
 * @param {string} [input.firstName]
 */
export function buildFreeResult({
  result,
  dominantProfile,
  secondaryProfile,
  interpretation,
  skills,
  strengths,
  applications,
  firstName = '',
}) {
  if (result.technicalTie) {
    // §48 — empate técnico não vira resultado convencional.
    return { status: 'technical_tie', firstName }
  }

  return {
    status: 'ok',
    firstName,

    // Bloco 1 — perfil dominante
    dominant: publicProfile(dominantProfile),

    // Bloco 2 — perfil complementar
    secondary: publicProfile(secondaryProfile),

    // Blocos 3 e 4 — como os dois funcionam juntos, e as características
    combination: {
      title: interpretation.title,
      summary: interpretation.directionalSummary,
      modifier: interpretation.secondaryModifier,
      characteristics: interpretation.characteristics,
      tension: interpretation.directionalTension,
    },

    // Bloco 5 — 3 habilidades
    skills: skills.map((s) => ({
      name: s.name,
      description: s.description,
    })),

    // Bloco 6 — 3 pontos fortes com seus bloqueios
    strengths: strengths.map((s) => ({
      title: s.title,
      description: s.description,
      blocker: s.blocker,
    })),

    // Bloco 7 — 3 aplicações
    applications: applications.map((a) => ({
      title: a.title,
      description: a.description,
      // §29.9 — a interface precisa poder sinalizar estes dois casos.
      regulated: a.regulatedActivity,
      requiresTraining: a.requiresSpecificTraining,
    })),
  }
}

/** Campos de perfil que podem aparecer na tela. Sem código, sem versão. */
function publicProfile(p) {
  return {
    name: p.name,
    identityPhrase: p.identityPhrase,
    shortDefinition: p.shortDefinition,
    fullDefinition: p.fullDefinition,
    characteristics: p.characteristics,
  }
}

/**
 * §41 — Conferências antes de salvar o resultado.
 * Lança erro em vez de gravar algo inconsistente.
 *
 * @param {Array} answers respostas já recuperadas do banco
 * @param {string} quizVersion
 * @param {number} expected quantidade esperada de perguntas
 */
export function assertResultIntegrity(answers, quizVersion, expected = 21) {
  if (answers.length !== expected) {
    throw new IntegrityError(`esperado ${expected} respostas, encontrado ${answers.length}`)
  }

  const questionIds = answers.map((a) => a.questionId)
  if (new Set(questionIds).size !== questionIds.length) {
    throw new IntegrityError('existem perguntas respondidas em duplicidade')
  }

  for (const a of answers) {
    if (a.quizVersion !== quizVersion) {
      throw new IntegrityError(`resposta ${a.questionId} é de outra versão do quiz`)
    }
    if (!a.profileCode || !a.evidenceTag) {
      throw new IntegrityError(`resposta ${a.questionId} sem perfil ou evidência`)
    }
  }
}

export class IntegrityError extends Error {
  constructor(message) {
    super(message)
    this.name = 'IntegrityError'
  }
}
