# The Booked & Beautiful Content System — Landing Page

Landing page de vendas em HTML, CSS e JavaScript puro. Sem framework, sem build step,
sem dependências externas em runtime (zero requests para CDNs ou fontes).

## Como abrir

Abrir `index.html` direto no navegador já funciona. Para testar tracking e UTMs com
URL real, sirva por HTTP:

```bash
python3 -m http.server 8000
# http://localhost:8000/index.html?utm_source=meta&utm_medium=paid&utm_campaign=teste&utm_content=ad_v1
```

## Estrutura

```
index.html          # todas as 13 seções, na ordem definida
css/styles.css      # mobile-first, media queries apenas com min-width (600px / 900px / 1200px)
js/tracking.js      # Meta Pixel + GA4 + captura de UTMs
js/main.js          # sticky CTA, filtro do showcase, accordion do FAQ, binding dos CTAs
assets/             # placeholders SVG (~15 KB no total)
```

## O que precisa ser preenchido

### 1. Link do checkout
Todos os CTAs estão com `href="#checkout"` e um comentário
`<!-- TODO: substituir pelo link real do checkout -->` logo acima. São 7 ocorrências
em `index.html`: topbar, hero, após benefits, após bonus, price, após FAQ, CTA final e
sticky bar (mobile).

Assim que o href real for colocado, `js/main.js` repassa automaticamente as UTMs
salvas na sessão para a URL de destino.

### 2. IDs de tracking
Em `js/tracking.js`, topo do arquivo:

```js
var META_PIXEL_ID      = 'PIXEL_ID_AQUI';
var GA4_MEASUREMENT_ID = 'G-MEASUREMENT_ID';
```

Enquanto estiverem com o valor placeholder, nenhum script externo é carregado e os
eventos apenas aparecem no console (modo debug). Isso mantém a página rápida e
testável antes da integração.

Eventos implementados:

| Evento | Meta Pixel | GA4 | Quando |
|---|---|---|---|
| ViewContent | `ViewContent` | `view_item` | carregamento da página |
| AddToCart | `AddToCart` | `add_to_cart` | clique em qualquer CTA |
| InitiateCheckout | `InitiateCheckout` | `begin_checkout` | clique no CTA de checkout (junto do AddToCart) |
| Purchase | — | — | **não implementado aqui**: vai na thank-you page (snippet pronto no comentário do arquivo) |

UTMs (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`) são lidas da URL e
gravadas em `sessionStorage` na chave `bb_utm`.

### 3. Imagens
Todos os arquivos em `assets/` são placeholders SVG gerados e devem ser trocados
pelas imagens reais do produto:

- `hero-mockup.svg` — mockup antes/depois do feed (única imagem sem `loading="lazy"`, é a dobra)
- `template-01.svg` … `template-12.svg` — grid do showcase, formato 1:1
- `bundle-mockup.svg` — mockup do bundle na seção de preço
- `avatar-placeholder.svg` — foto dos depoimentos

Ao trocar por JPG/WebP, manter os atributos `width`/`height` no HTML (evita layout
shift) e `loading="lazy"` em tudo exceto o hero.

### 4. Depoimentos
Os três cards estão com o placeholder literal
`[TESTIMONIAL HERE — name, specialty, specific result]`, conforme definido. Nenhum
depoimento foi inventado.

## Decisões técnicas

- **Fontes**: system font stack (Georgia para títulos, sans nativa do sistema para o
  corpo). Zero requests de fonte, zero FOUT.
- **Scripts**: ambos com `defer`, nada bloqueia o render inicial. Pixel e GA4 são
  injetados de forma assíncrona.
- **Dobra mobile**: o hero usa `min-height: calc(100svh - topbar)` com o visual
  encolhendo, garantindo headline + subheadline + CTA + imagem sem scroll. Validado
  em 390×844 e 320×640.
- **Sticky CTA**: só no mobile (some a partir de 900px), aparece quando o hero sai da
  viewport via `IntersectionObserver` e se esconde sobre o CTA final para não duplicar.
- **Acessibilidade**: um único `<h1>`, `alt` em todas as imagens, accordion com
  `aria-expanded`/`aria-controls` e navegação por setas, skip link, foco visível,
  alvos de toque de 52px.
