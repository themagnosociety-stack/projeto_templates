/**
 * Limite de pedidos por IP, em memória (o site roda num processo só).
 *
 * Usado no link pessoal do resultado: quem erra muitos códigos seguidos é
 * barrado por um tempo, para ninguém sair testando links até achar o de alguém.
 * Reiniciar o servidor zera a contagem, o que não abre brecha real: o código
 * tem 60 bits aleatórios.
 */

export function criarLimite({ maximo, janelaMs }) {
  const contas = new Map()

  function atual(chave, agora) {
    const c = contas.get(chave)
    if (!c || c.desde + janelaMs <= agora) return null
    return c
  }

  // Limpa as contas vencidas de tempos em tempos, para a memória não crescer.
  const faxina = setInterval(() => {
    const agora = Date.now()
    for (const [k, c] of contas) if (c.desde + janelaMs <= agora) contas.delete(k)
  }, janelaMs)
  faxina.unref()

  return {
    /** true quando esta chave já passou do limite na janela atual. */
    estourou(chave, agora = Date.now()) {
      const c = atual(chave, agora)
      return Boolean(c && c.n >= maximo)
    },
    /** Conta mais um pedido (ou erro) para esta chave. */
    anotar(chave, agora = Date.now()) {
      const c = atual(chave, agora)
      if (c) c.n += 1
      else contas.set(chave, { n: 1, desde: agora })
    },
    zerar() {
      contas.clear()
    },
  }
}

export const MENSAGEM_LIMITE = 'Muitas tentativas seguidas. Tente de novo em alguns minutos.'

/**
 * Confere e conta um pedido em cada limite dado ([limite, chave]). Se algum já
 * estourou, responde 429 com a mensagem amigável e devolve true (o pedido para).
 */
export function barrarPorLimite(res, pares) {
  const validos = pares.filter(([, chave]) => chave)
  if (validos.some(([l, chave]) => l.estourou(chave))) {
    res.set('Retry-After', '600')
    res.status(429).json({ error: MENSAGEM_LIMITE, code: 'LIMITE' })
    return true
  }
  for (const [l, chave] of validos) l.anotar(chave)
  return false
}
