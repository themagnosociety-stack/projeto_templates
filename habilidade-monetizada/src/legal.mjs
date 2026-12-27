/**
 * T17 · Política de privacidade e termos de uso.
 *
 * Os textos ficam em src/legal/*.html. Os dados de quem vende entram por
 * variáveis de ambiente, colocadas na Hostinger pela responsável ou pela Dai,
 * para que CPF ou CNPJ nunca fiquem no código:
 *   LEGAL_NOME       nome ou razão social de quem vende
 *   LEGAL_DOCUMENTO  CPF ou CNPJ
 *   LEGAL_EMAIL      e-mail de contato para privacidade e reembolso
 * Enquanto uma delas faltar, a página mostra "(a preencher)" no lugar e o
 * /api/health lista o nome da variável que falta (nunca o valor).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const VARIAVEIS_LEGAIS = ['LEGAL_NOME', 'LEGAL_DOCUMENTO', 'LEGAL_EMAIL']
const PAGINAS = { privacidade: 'privacidade.html', termos: 'termos.html' }
const ATUALIZADO_EM = '27 de dezembro de 2026'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function pendenciasLegais(env = process.env) {
  return VARIAVEIS_LEGAIS.filter((k) => !String(env[k] || '').trim())
}

/** Monta a página com os dados de quem vende já escapados. */
export function montarPaginaLegal(nome, root, env = process.env) {
  const arquivo = PAGINAS[nome]
  if (!arquivo) return null
  const valor = (k) => {
    const v = String(env[k] || '').trim()
    return v ? esc(v) : '<span class="a-preencher">(a preencher)</span>'
  }
  const email = String(env.LEGAL_EMAIL || '').trim()
  const emailLink = email && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email)
    ? `<a href="mailto:${esc(email)}">${esc(email)}</a>`
    : valor('LEGAL_EMAIL')
  return readFileSync(join(root, 'src', 'legal', arquivo), 'utf8')
    .replaceAll('{{NOME}}', valor('LEGAL_NOME'))
    .replaceAll('{{DOCUMENTO}}', valor('LEGAL_DOCUMENTO'))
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
