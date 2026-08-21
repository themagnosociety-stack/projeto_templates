/**
 * Abre o site num navegador de verdade, percorre o quiz inteiro e tira
 * fotos de cada tela. Serve para conferir o visual sem precisar subir nada.
 *
 * Uso: node scripts/screenshot.mjs
 */

import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE || 'http://127.0.0.1:3000'
const OUT = 'screenshots'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 })

const shot = async (nome, opts = {}) => {
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${OUT}/${nome}.png`, ...opts })
  console.log('  ✓', nome)
}

console.log('Percorrendo o site:')

await page.goto(BASE, { waitUntil: 'networkidle' })
await shot('1-inicio', { fullPage: true })

await page.click('#btn-comecar')
await shot('2-identificacao')

await page.fill('#campo-nome', 'Marina')
await page.fill('#campo-email', `marina${Date.now()}@exemplo.com`)
await page.click('#form-identificacao button[type=submit]')
await page.waitForSelector('#tela-quiz:not(.oculto)', { timeout: 15000 })
await shot('3-quiz-pergunta-1')

// Responde as 21 perguntas. Escolhe sempre a 2ª alternativa; se todas forem
// iguais o resultado pode empatar, então alterna entre a 2ª e a 4ª.
for (let i = 0; i < 21; i++) {
  const opcoes = page.locator('#opcoes .opcao')
  await opcoes.nth(i % 3 === 0 ? 3 : 1).click()
  await page.waitForTimeout(120)

  if (i === 10) await shot('4-quiz-meio')

  await page.click('#btn-avancar')
  await page.waitForTimeout(250)
}

await page.waitForSelector('#tela-resultado:not(.oculto), #tela-empate:not(.oculto)', {
  timeout: 20000,
})

const empatou = await page.locator('#tela-empate:not(.oculto)').count()
if (empatou) {
  await shot('5-empate-tecnico')
  console.log('\n  (este conjunto de respostas deu empate técnico)')
} else {
  await shot('5-resultado-topo')
  await shot('6-resultado-completo', { fullPage: true })
}

// Versão celular da tela principal e do quiz.
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await mobile.goto(BASE, { waitUntil: 'networkidle' })
await mobile.waitForTimeout(600)
await mobile.screenshot({ path: `${OUT}/7-celular-inicio.png`, fullPage: true })
console.log('  ✓ 7-celular-inicio')

await mobile.click('#btn-comecar')
await mobile.fill('#campo-nome', 'Ana')
await mobile.fill('#campo-email', `ana${Date.now()}@exemplo.com`)
await mobile.click('#form-identificacao button[type=submit]')
await mobile.waitForSelector('#tela-quiz:not(.oculto)', { timeout: 15000 })
await mobile.waitForTimeout(600)
await mobile.screenshot({ path: `${OUT}/8-celular-quiz.png` })
console.log('  ✓ 8-celular-quiz')

await browser.close()
console.log('\nFotos em ./screenshots/')
