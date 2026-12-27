/**
 * T17 · Política de privacidade e termos de uso.
 *
 * Os textos ficam em src/legal/*.html. Nome, titular e e-mail foram aprovados
 * pela responsável em 27/12/2026 e podem ser trocados por variáveis na
 * Hostinger. O CPF ou CNPJ nunca fica no código: entra só pela variável.
 *   LEGAL_NOME       nome do negócio
 *   LEGAL_TITULAR    pessoa ou empresa responsável
 *   LEGAL_DOCUMENTO  CPF ou CNPJ do titular
 *   LEGAL_EMAIL      e-mail de contato
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const VARIAVEIS_LEGAIS = ['LEGAL_NOME', 'LEGAL_TITULAR', 'LEGAL_DOCUMENTO', 'LEGAL_EMAIL']
const PADRAO = {
  LEGAL_NOME: 'Habilidade Monetizada',
  LEGAL_TITULAR: 'Daiane e Mariana Magnus',
  LEGAL_EMAIL: 'habilidademonetizada@gmail.com',
}
const ler = (env, k) => String(env[k] || '').trim() || PADRAO[k] || ''
const PAGINAS = { privacidade: 'privacidade.html', termos: 'termos.html' }
const ATUALIZADO_EM = '27 de dezembro de 2026'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/** "12345678909" → "CPF 123.456.789-09"; 14 dígitos viram CNPJ; outro formato fica como veio. */
export function formatarDocumento(bruto) {
  const d = String(bruto || '').replace(/\D/g, '')
  if (d.length === 11) return `CPF ${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
  if (d.length === 14) return `CNPJ ${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`
  return bruto ? esc(bruto) : ''
}

export function pendenciasLegais(env = process.env) {
  return VARIAVEIS_LEGAIS.filter((k) => !ler(env, k))
}

/** Monta a página com os dados de quem vende já escapados. */
export function montarPaginaLegal(nome, root, env = process.env) {
  const arquivo = PAGINAS[nome]
  if (!arquivo) return null
  const nomeV = esc(ler(env, 'LEGAL_NOME'))
  const titular = ler(env, 'LEGAL_TITULAR')
  const doc = formatarDocumento(ler(env, 'LEGAL_DOCUMENTO'))
  const quem = (titular ? `, de ${esc(titular)}` : '') + (doc ? `, ${doc}` : '')
  const email = ler(env, 'LEGAL_EMAIL')
  const emailLink = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email) ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : esc(email)
  return readFileSync(join(root, 'src', 'legal', arquivo), 'utf8')
    .replaceAll('{{NOME}}', nomeV)
    .replaceAll('{{DOCUMENTO}}', quem)
    .replaceAll('{{EMAIL}}', emailLink)
    .replaceAll('{{ATUALIZADO_EM}}', ATUALIZADO_EM)
}

export function rotasLegais(app, root) {
  for (const nome of Object.keys(PAGINAS)) {
    app.get(['/' + nome, '/' + nome + '/'], (_req, res) => {
      res.type('html').send(montarPaginaLegal(nome, root))
    })
  }
}
