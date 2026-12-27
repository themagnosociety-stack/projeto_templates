/**
 * T17 · Política de privacidade e termos de uso.
 *
 * Os textos ficam em src/legal/*.html. Os dados de quem vende têm um padrão
 * aprovado pela responsável em 27/12/2026 e podem ser trocados por variáveis
 * de ambiente na Hostinger (CPF ou CNPJ nunca ficam no código):
 *   LEGAL_NOME       nome ou razão social (padrão: Habilidade Monetizada)
 *   LEGAL_EMAIL      e-mail de contato (padrão: habilidademonetizada@gmail.com)
 *   LEGAL_DOCUMENTO  CPF ou CNPJ, opcional: sem ele, o texto não cita documento
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const VARIAVEIS_LEGAIS = ['LEGAL_NOME', 'LEGAL_DOCUMENTO', 'LEGAL_EMAIL']
const PADRAO = { LEGAL_NOME: 'Habilidade Monetizada', LEGAL_EMAIL: 'habilidademonetizada@gmail.com' }
const ler = (env, k) => String(env[k] || '').trim() || PADRAO[k] || ''
const PAGINAS = { privacidade: 'privacidade.html', termos: 'termos.html' }
const ATUALIZADO_EM = '27 de dezembro de 2026'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function pendenciasLegais(env = process.env) {
  // Só o documento pode faltar; nome e e-mail têm padrão.
  return VARIAVEIS_LEGAIS.filter((k) => !ler(env, k))
}

/** Monta a página com os dados de quem vende já escapados. */
export function montarPaginaLegal(nome, root, env = process.env) {
  const arquivo = PAGINAS[nome]
  if (!arquivo) return null
  const nomeV = esc(ler(env, 'LEGAL_NOME'))
  const doc = ler(env, 'LEGAL_DOCUMENTO')
  const email = ler(env, 'LEGAL_EMAIL')
  const emailLink = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email) ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : esc(email)
  return readFileSync(join(root, 'src', 'legal', arquivo), 'utf8')
    .replaceAll('{{NOME}}', nomeV)
    .replaceAll('{{DOCUMENTO}}', doc ? `, CPF/CNPJ ${esc(doc)}` : '')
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
