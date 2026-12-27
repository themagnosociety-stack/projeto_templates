/**
 * Conteúdo versionado do resultado gratuito E1.
 *
 * Cada versão é uma pasta em src/data/e1/ que não muda depois de publicada:
 * o manifest.json guarda a impressão digital de cada arquivo, e a leitura
 * confere uma por uma. Se alguém editar uma versão já publicada, o servidor
 * recusa montar resultados com ela (erro de integridade) em vez de entregar
 * um texto diferente do aprovado.
 *
 * O conteúdo das versões antigas do resultado (tabelas do banco) não é
 * tocado: ele continua sendo usado só pelos resultados antigos.
 */

import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { IntegrityError } from '../domain/result.mjs'
import { aplicarE1, versaoEdicoes } from '../edicoes.mjs'

const PASTA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'e1')

/** Versão do resultado antigo (3 habilidades, 3 pontos fortes, 3 aplicações). */
export const RESULTADO_LEGADO = 'HM_FREE_LEGACY_V1'

/** Versões do resultado novo e o conteúdo que cada uma usa. */
export const VERSOES_E1 = {
  HM_FREE_E1_V3: 'HM_CONTENT_E1_V3',
  // Lista única de rendas, 4 rendas por regra e habilidades 2+2+2 (Lotes 2 a 5, 09/12/2026).
  HM_FREE_E1_V4: 'HM_CONTENT_E1_V4',
  // Igual à V4, com os produtos digitais só no pago (aparecem depois da entrevista, na trilha do conhecimento).
  HM_FREE_E1_V5: 'HM_CONTENT_E1_V5',
  // Igual à V4, com os produtos digitais no gratuito e o aviso de venda direta (decisão de 09/12, substitui a V5).
  HM_FREE_E1_V6: 'HM_CONTENT_E1_V6',
  // Igual à V6, com as habilidades de perfil escolhidas pelas respostas (09/12/2026).
  HM_FREE_E1_V7: 'HM_CONTENT_E1_V7',
  // Igual à V7, com as 88 frases públicas que faltavam e "Escolha de caminhos" (T21, aprovada em 24/12/2026).
  HM_FREE_E1_V8: 'HM_CONTENT_E1_V8',
}

/**
 * Versão usada quando a variável RESULT_VERSION não está definida.
 * Para voltar a um resultado anterior sem publicar código: RESULT_VERSION=HM_FREE_E1_V4 (ou V3).
 */
export const RESULTADO_PADRAO = 'HM_FREE_E1_V8'

/**
 * Qual versão do resultado as sessões novas recebem.
 *
 * É a chave do rollback leve: RESULT_VERSION=HM_FREE_LEGACY_V1 no painel faz
 * quem terminar o quiz a partir daí receber o resultado antigo. Resultados já
 * gravados não mudam, porque cada um reabre pelo próprio snapshot.
 *
 * Um valor desconhecido é erro de configuração: o servidor recusa em vez de
 * escolher uma versão por conta própria.
 */
export function versaoDoResultado() {
  const v = (process.env.RESULT_VERSION || RESULTADO_PADRAO).trim()
  if (v === RESULTADO_LEGADO || VERSOES_E1[v]) return v
  throw new IntegrityError(`RESULT_VERSION desconhecida: ${v}`)
}

const cache = new Map()
// Pacote + edições da área administrativa (src/edicoes.mjs), refeito quando as edições mudam.
const comEdicoes = new Map()
function aplicado(pasta, base) {
  const v = versaoEdicoes()
  const d = comEdicoes.get(pasta)
  if (d && d.v === v && d.base === base) return d.c
  const c = aplicarE1(base)
  comEdicoes.set(pasta, { v, base, c })
  return c
}

/**
 * Lê e confere uma versão de conteúdo. Devolve índices por ID.
 * `base` só muda nos testes, para conferir a recusa de uma versão editada.
 */
export function carregarConteudoE1(contentVersion, base = PASTA) {
  const pasta = join(base, contentVersion)
  if (cache.has(pasta)) return aplicado(pasta, cache.get(pasta))

  let manifesto
  try {
    manifesto = JSON.parse(readFileSync(join(pasta, 'manifest.json'), 'utf8'))
  } catch {
    throw new IntegrityError(`conteúdo ${contentVersion} não encontrado`)
  }
  if (manifesto.content_version !== contentVersion) {
    throw new IntegrityError(`manifesto de ${contentVersion} aponta para ${manifesto.content_version}`)
  }

  const ler = (arquivo) => {
    const bruto = readFileSync(join(pasta, arquivo))
    const hash = createHash('sha256').update(bruto).digest('hex')
    if (hash !== manifesto.files[arquivo]) {
      throw new IntegrityError(`${contentVersion}/${arquivo} foi alterado depois de publicado`)
    }
    return JSON.parse(bruto.toString('utf8'))
  }

  const por = (lista, chave) => new Map(lista.map((x) => [x[chave], x]))

  const c = {
    manifesto,
    contentVersion,
    selectionVersion: manifesto.selection_version,
    perfis: por(ler('profiles.json'), 'code'),
    direcoes: por(ler('directional_interpretations.json'), 'combination_id'),
    habilidades: ler('profile_skills.json'),
    combinadas: ler('combined_skills.json'),
    rendas: por(ler('opportunities.json'), 'opportunity_id'),
    curadorias: por(ler('pair_curations.json'), 'pair_id'),
    correcoes: por(ler('import_corrections.json'), 'id'),
  }
  cache.set(pasta, c)
  return aplicado(pasta, c)
}

/** O pacote como foi publicado, sem as edições da área administrativa. */
export function pacoteE1(contentVersion) {
  carregarConteudoE1(contentVersion)
  return cache.get(join(PASTA, contentVersion))
}
