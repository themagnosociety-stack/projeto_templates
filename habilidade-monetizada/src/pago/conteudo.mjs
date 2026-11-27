/**
 * Conteúdo do produto pago (Mapa de Habilidades Monetizáveis), versionado.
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

const PASTA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'pago')

/** Versão usada nos Mapas novos. */
export const VERSAO_MAPA = 'HM_MAPA_V1'

const cache = new Map()

export function carregarConteudoPago(versao = VERSAO_MAPA, base = PASTA) {
  const pasta = join(base, versao)
  if (cache.has(pasta)) return cache.get(pasta)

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
  return c
}
