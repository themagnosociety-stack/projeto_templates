/**
 * PDF do resultado gratuito (09/12/2026), montado a partir do snapshot: o
 * mesmo texto que a pessoa vê na tela, mais o link pessoal.
 */

import PDFDocument from 'pdfkit'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

const SELO = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'mapa', 'selo.png')

const TINTA = '#0d1036'
const SUAVE = '#4a5080'
const LIMAO = '#cff033'
const FUNDO = '#f3f1ea'
const SELOS = { computador: 'Precisa de computador', produto_digital: 'Produto digital' }

/**
 * Escreve o PDF em `saida` (um stream, por exemplo a resposta HTTP).
 * @param {object} pub  snapshot.public de um resultado E1 com status ok
 * @param {{ nome: string, link: string }} extra
 */
export function escreverPdf(pub, { nome, link }, saida) {
  const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: 'Meu resultado · Habilidade Monetizada', Author: 'Habilidade Monetizada' } })
  doc.pipe(saida)
  const largura = doc.page.width - 100

  const titulo = (t) => {
    if (doc.y > doc.page.height - 140) doc.addPage()
    doc.moveDown(0.8).font('Helvetica-Bold').fontSize(15).fillColor(TINTA).text(t)
    doc.moveDown(0.3)
  }
  const texto = (t, opts = {}) => doc.font('Helvetica').fontSize(10.5).fillColor(opts.cor || TINTA).text(t || '', { lineGap: 2, ...opts })
  const item = (nome, frase, extra) => {
    if (doc.y > doc.page.height - 110) doc.addPage()
    doc.font('Helvetica-Bold').fontSize(11).fillColor(TINTA).text(nome, { lineGap: 1 })
    if (frase) texto(frase, { cor: SUAVE })
    if (extra) doc.font('Helvetica-Oblique').fontSize(9.5).fillColor(SUAVE).text(extra, { lineGap: 1 })
    doc.moveDown(0.5)
  }

  // Topo: selo, nome e perfis
  const y0 = doc.y
  if (existsSync(SELO)) doc.image(SELO, 50, y0, { width: 54 })
  doc.font('Helvetica').fontSize(9).fillColor(SUAVE).text('HABILIDADE MONETIZADA · RESULTADO DO QUIZ', 116, y0 + 6)
  const ola = nome ? `Oi, ${nome}!` : 'Seu resultado'
  doc.font('Helvetica-Bold').fontSize(20).fillColor(TINTA).text(ola, 116, y0 + 20)
  doc.x = 50
  doc.y = Math.max(doc.y, y0 + 62)
  doc.moveDown(0.6)

  // Faixa com os dois perfis
  const yF = doc.y
  doc.roundedRect(50, yF, largura, 46, 10).fill(LIMAO)
  doc.font('Helvetica').fontSize(10).fillColor(TINTA).text('Você tirou os perfis', 66, yF + 9)
  doc.font('Helvetica-Bold').fontSize(15).text(`${pub.primary.name} e ${pub.secondary.name}`, 66, yF + 22)
  doc.x = 50
  doc.y = yF + 58

  titulo(`Perfil principal: ${pub.primary.name}`)
  if (pub.primary.identityPhrase) texto(pub.primary.identityPhrase, { cor: SUAVE })
  texto(pub.primary.shortDefinition)

  titulo(`Perfil secundário: ${pub.secondary.name}`)
  if (pub.secondary.identityPhrase) texto(pub.secondary.identityPhrase, { cor: SUAVE })
  texto(pub.secondary.shortDefinition)

  titulo(pub.combination.title || 'Como os dois perfis funcionam juntos')
  for (const p of [].concat(pub.combination.summary || [])) {
    texto(p)
    doc.moveDown(0.3)
  }

  const total = pub.primarySkills.length + pub.secondarySkills.length + pub.combinedSkills.length
  titulo(`Suas ${total} habilidades`)
  for (const [rotulo, lista] of [
    ['Do perfil principal', pub.primarySkills],
    ['Do perfil secundário', pub.secondarySkills],
    ['Da combinação', pub.combinedSkills],
  ]) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(SUAVE).text(rotulo.toUpperCase(), { characterSpacing: 0.5 })
    doc.moveDown(0.2)
    for (const s of lista) item(s.name, s.phrase, s.example ? `Exemplo: ${s.example}` : null)
  }

  titulo(pub.income.title)
  if (pub.income.intro) {
    texto(pub.income.intro, { cor: SUAVE })
    doc.moveDown(0.4)
  }
  for (const r of [...pub.income.highlights, ...(pub.income.additional || [])]) {
    const selos = (r.badges || []).map((b) => SELOS[b]).filter(Boolean).join(' · ')
    const extra = [selos, r.condition].filter(Boolean).join(' — ')
    item(r.title, r.delivery, extra || null)
  }

  // Link pessoal
  if (doc.y > doc.page.height - 150) doc.addPage()
  doc.moveDown(0.8)
  const yL = doc.y
  doc.roundedRect(50, yL, largura, 64, 10).fill(FUNDO)
  doc.font('Helvetica-Bold').fontSize(11).fillColor(TINTA).text('Seu link pessoal', 66, yL + 11)
  doc.font('Helvetica').fontSize(10.5).fillColor(TINTA).text(link, 66, yL + 28, { link, underline: true, width: largura - 32 })
  doc.font('Helvetica').fontSize(9).fillColor(SUAVE).text('Guarde este link para voltar ao seu resultado quando quiser.', 66, yL + 44)
  doc.x = 50
  doc.y = yL + 80

  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor(SUAVE)
    .text(
      'A Habilidade Monetizada usa um framework proprietário. O resultado representa uma interpretação dos seus padrões de resposta e não constitui diagnóstico psicológico, teste psicométrico validado ou avaliação de aptidão profissional.',
      { lineGap: 1 },
    )
  doc.end()
}
