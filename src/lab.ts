;(() => {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.layers button'))
  const layers = Array.from(document.querySelectorAll<HTMLElement>('.layer>div'))
  const marker = document.querySelector<SVGRectElement>('.bay')!
  buttons.forEach((button, index) => {
    button.onclick = () => {
      buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(index === n)))
      layers.forEach((layer, n) => (layer.hidden = n !== index))
      marker.setAttribute('y', String(64 + index * 30))
    }
  })
  const status = select('#uptime')
  async function checkSite() {
    const token = new AbortController()
    const timeout = setTimeout(() => token.abort(), 5000)
    try {
      const result = await fetch('/healthz', { signal: token.signal, cache: 'no-store' })
      if (!result.ok || (await result.text()) !== 'ok') throw Error()
      status.textContent = 'Portfolio online'
      status.classList.add('up')
    } catch {
      status.textContent = 'Status unavailable'
      status.classList.remove('up')
    } finally {
      clearTimeout(timeout)
    }
  }
  const stats = select('.stats')
  stats.querySelectorAll('canvas').forEach((canvas, n) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (n === 0) drawSodaSprite(ctx, 'bot', 26, 51, 0.4, 'idle')
    if (n === 1) {
      ctx.scale(2, 2)
      drawSodaSprite(ctx, 'bolt', 11, 22, 0)
    }
    if (n === 2) {
      const glyph = [
        '  #####      ',
        ' #YYYYY#     ',
        '#YLLYYYY#    ',
        '#YY##YYG#### ',
        '#YL##YYYLLLY#',
        '#YYYYYYGGGGG#',
        ' #GGGGG##G#G#',
        '  #####  # # ',
      ]
      const colors: Record<string, string> = {
        '#': '#211730',
        Y: '#ffce44',
        G: '#e78b32',
        L: '#fff6bd',
      }
      glyph.forEach((line, y) =>
        [...line].forEach((pixel, x) => {
          if (pixel === ' ') return
          ctx.fillStyle = colors[pixel]
          ctx.fillRect(x * 4, 8 + y * 4, 4, 4)
        }),
      )
    }
  })
  function countUp() {
    if (calm()) return
    const entries = Array.from(stats.querySelectorAll<HTMLElement>('[data-number]'))
    const start = performance.now()
    const show = (at: number) => {
      const progress = calm() ? 1 : Math.min(1, Math.max(0, (at - start) / 640))
      for (const e of entries)
        e.textContent = String(Math.round(Number(e.dataset.number) * (1 - (1 - progress) ** 3)))
      if (progress < 1) requestAnimationFrame(show)
    }
    requestAnimationFrame(show)
  }
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          if (entry.target === stats) {
            countUp()
            near.unobserve(stats)
          } else void checkSite()
        }
      },
      { threshold: 0.12 },
    )
    near.observe(stats)
    near.observe(select('#lab'))
  } else void checkSite()
})()
