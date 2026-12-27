/**
 * Conteúdo do produto pago (Mapa da Renda Extra), versionado.
 *
 * Cada versão é uma pasta em src/data/pago/ gerada por
 * revisao/mapa_pago/exportar.py e que não muda depois de publicada: o
 * manifest.json guarda a impressão digital de cada arquivo e a leitura confere
 * uma por uma. Um Mapa já entregue reabre pelo próprio snapshot, então mudar
 * conteúdo é sempre criar uma versão nova.
 */

import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { IntegrityError } from '../domain/result.mjs'
import { aplicarPago, versaoEdicoes } from '../edicoes.mjs'

const PASTA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'pago')

/** Versão usada nos Mapas novos. */
export const VERSAO_MAPA = 'HM_MAPA_V3'
/** A primeira versão (entrevista e regra antigas). Mapas feitos nela reabrem pelo snapshot. */
export const VERSAO_MAPA_V1 = 'HM_MAPA_V1'

const cache = new Map()
// Pacote + edições da área administrativa (src/edicoes.mjs), refeito quando as edições mudam.
const comEdicoes = new Map()
function aplicado(pasta, base) {
  const v = versaoEdicoes()
  const d = comEdicoes.get(pasta)
  if (d && d.v === v && d.base === base) return d.c
  const c = aplicarPago(base)
  comEdicoes.set(pasta, { v, base, c })
  return c
}

export function carregarConteudoPago(versao = VERSAO_MAPA, base = PASTA) {
  const pasta = join(base, versao)
  if (cache.has(pasta)) return aplicado(pasta, cache.get(pasta))

  let manifesto
  try {
    manifesto = JSON.parse(readFileSync(join(pasta, 'manifest.json'), 'utf8'))
  } catch {
    throw new IntegrityError(`conteúdo do Mapa ${versao} não encontrado`)
  }
  if (manifesto.versao !== versao) {
    throw new IntegrityError(`manifesto de ${versao} aponta para ${manifesto.versao}`)
  }
  const ler = (arquivo) => {
    const bruto = readFileSync(join(pasta, arquivo))
    const hash = createHash('sha256').update(bruto).digest('hex')
    if (hash !== manifesto.files[arquivo]) {
      throw new IntegrityError(`${versao}/${arquivo} foi alterado depois de publicado`)
    }
    return JSON.parse(bruto.toString('utf8'))
  }

  const biblioteca = ler('biblioteca.json')
  const c = {
    versao,
    biblioteca,
    rendas: new Map(biblioteca.map((r) => [r.opportunity_id, r])),
    regra: ler('regra.json'),
    planos: ler('planos.json'),
    diagnostico: ler('diagnostico.json'),
  }
  cache.set(pasta, c)
  return aplicado(pasta, c)
}

/** O pacote como foi publicado, sem as edições da área administrativa. */
export function pacotePago(versao = VERSAO_MAPA) {
  carregarConteudoPago(versao)
  return cache.get(join(PASTA, versao))
}
