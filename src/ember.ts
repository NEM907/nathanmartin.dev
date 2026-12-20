// Compressed, illustrative timing for a portfolio visitor. All state is local.
function emberShipment(attack: boolean, seconds: number) {
  const duration = attack ? 10 : 8
  const elapsed = Math.max(0, Math.min(seconds, duration))
  const lost = attack && elapsed >= 4 ? 2 : 0
  const halted = lost > 0 && elapsed < 6
  const progress = (elapsed - (attack ? Math.max(0, Math.min(elapsed - 4, 2)) : 0)) / 8
  const delivered = elapsed >= duration ? 4 - lost : 0
  const cargo = 4 - lost - delivered
  let status = 'Fenn loads four units of iron ore at Bell Foundry.'
  if (delivered)
    status = lost
      ? 'Pinecross pays for the two surviving units of iron ore.'
      : 'Pinecross receives and pays for all four units of iron ore.'
  else if (halted) status = 'A wolf hits the cart! Two units of ore spill out and Fenn stops.'
  else if (lost) status = 'Back on the road with two units of iron ore left.'
  else if (elapsed > 0) status = 'Four units of iron ore are on the road to Pinecross.'
  else if (attack) status = 'Fenn loads four units of iron ore. A wolf waits along the road.'
  return { elapsed, duration, progress, delivered, lost, cargo, status }
}

function mountEmberfall(parent: HTMLElement) {
  const gallery = select('.ef-gallery', parent)
  const main = select<HTMLButtonElement>('.ef-enlarge', gallery)
  const caption = select('.ef-caption', gallery)
  const viewer = select<HTMLDialogElement>('.ef-viewer', gallery)
  const full = select<HTMLImageElement>('img', viewer)
  const [back, next, zoom, close] = Array.from(viewer.querySelectorAll('button'))
  const pan = select('.ef-pan', viewer)
  function setZoom(enabled: boolean, x = 0.5, y = 0.5) {
    viewer.classList.toggle('ef-expanded', enabled)
    zoom.setAttribute('aria-label', enabled ? 'Zoom out' : 'Zoom in')
    zoom.textContent = enabled ? '−' : '+'
    if (enabled) {
      pan.scrollLeft = pan.scrollWidth * x - pan.clientWidth / 2
      pan.scrollTop = pan.scrollHeight * y - pan.clientHeight / 2
    }
  }
  zoom.onclick = () => setZoom(!viewer.classList.contains('ef-expanded'))
  full.onclick = (e) =>
    setZoom(
      !viewer.classList.contains('ef-expanded'),
      e.offsetX / full.clientWidth,
      e.offsetY / full.clientHeight,
    )
  viewer.onclose = () => setZoom(false)
  const slides = Array.from(gallery.querySelectorAll<HTMLButtonElement>('.ef-thumbs button'))
  let current = 0
  function showSlide(index: number) {
    setZoom(false)
    current = (index + slides.length) % slides.length
    const slide = slides[current]
    const title = slide.getAttribute('aria-label')
    const photo = select<HTMLImageElement>('img', slide)
    slides.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)))
    main.setAttribute('aria-label', 'Enlarge screenshot of ' + title)
    for (const img of [select<HTMLImageElement>('img', main), full]) {
      img.src = photo.src
      img.alt = photo.alt
    }
    select('span', viewer).textContent = title + ' · ' + (current + 1) + ' / ' + slides.length
    caption.textContent = select('span[hidden]', slide).textContent
  }
  function cycle(e: KeyboardEvent, focusTab: boolean) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    showSlide(current + (e.key === 'ArrowRight' ? 1 : -1))
    if (focusTab) slides[current].focus({ preventScroll: true })
  }
  slides.forEach((b, i) => (b.onclick = () => showSlide(i)))
  select('.ef-thumbs', gallery).onkeydown = (e) => cycle(e, true)
  main.onclick = () => {
    if (playing) pause()
    viewer.showModal()
  }
  back.onclick = () => showSlide(current - 1)
  next.onclick = () => showSlide(current + 1)
  close.onclick = () => viewer.close()
  viewer.onkeydown = (e) => cycle(e, false)
  viewer.onclick = (e) => {
    if (e.target === viewer) viewer.close()
  }
  showSlide(0)
  parent.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach(
    (b) =>
      (b.onclick = () => {
        const el = select(b.dataset.jump!, parent)
        el.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' })
        el.focus({ preventScroll: true })
      }),
  )
  const panel = select('.ef-trip', parent)
  const canvas = select<HTMLCanvasElement>('canvas', panel)
  const ctx = canvas.getContext('2d')
  const slider = select<HTMLInputElement>('input', panel)
  const conditions = panel.querySelectorAll<HTMLButtonElement>('[data-trip]')
  const go = select<HTMLButtonElement>('.ef-go', panel)
  const label = select('span', go)
  const playIcon = go.querySelector('path')!
  const message = select('[role="status"]', panel)
  const stones = panel.querySelectorAll('i')
  let attack = false,
    elapsed = 0,
    playing = false,
    used = false
  let frame = 0,
    previous = 0
  function interaction() {
    if (used) return
    used = true
    panel.dispatchEvent(new CustomEvent('demo-used', { bubbles: true, detail: 'emberfall' }))
  }
  function draw() {
    const state = emberShipment(attack, elapsed)
    elapsed = state.elapsed
    if (state.delivered) playing = false
    if (ctx) paintRoad(ctx, state.progress, state.lost > 0, elapsed)
    const value = String(Math.round((elapsed / state.duration) * 100))
    if (slider.value !== value) slider.value = value
    const progress = Math.round(state.progress * 100)
    slider.setAttribute('aria-valuetext', progress + '% of the route. ' + state.status)
    if (message.textContent !== state.status) message.textContent = state.status
    stones.forEach((stone, i) => stone.classList.toggle('ef-missing', i >= 4 - state.lost))
    const action = playing
      ? 'Pause'
      : state.delivered
        ? calm()
          ? 'Reset'
          : 'Replay'
        : calm()
          ? 'See result'
          : elapsed > 0
            ? 'Resume'
            : 'Send cart'
    if (action !== label.textContent) {
      label.textContent = action
      playIcon.setAttribute('d', playing ? 'M2 1h4v12H2zM9 1h4v12H9z' : 'M2 1v12l11-6Z')
    }
  }
  function step(now: number) {
    if (!playing) return
    if (calm() || document.hidden) {
      pause()
      return
    }
    const delta = now - previous
    if (delta >= 1000 / 30) {
      elapsed += Math.min(delta, 150) / 1000
      previous = now
      draw()
    }
    if (playing) frame = requestAnimationFrame(step)
  }
  function pause() {
    cancelAnimationFrame(frame)
    playing = false
    draw()
  }
  conditions.forEach(
    (button) =>
      (button.onclick = () => {
        interaction()
        const ambush = button.dataset.trip === 'attack'
        if (ambush === attack) return
        attack = ambush
        conditions.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        elapsed = 0
        pause()
      }),
  )
  slider.oninput = () => {
    interaction()
    elapsed = (slider.valueAsNumber * (attack ? 10 : 8)) / 100
    pause()
  }
  go.onclick = () => {
    interaction()
    if (playing) {
      pause()
      return
    }
    if (calm()) {
      elapsed = emberShipment(attack, elapsed).delivered ? 0 : attack ? 10 : 8
      draw()
      return
    }
    if (emberShipment(attack, elapsed).delivered) elapsed = 0
    playing = true
    previous = performance.now()
    draw()
    frame = requestAnimationFrame(step)
  }
  const visibility = () => {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', visibility)
  prefersLess.addEventListener('change', pause)
  draw()
  return () => {
    if (viewer.open) viewer.close()
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', visibility)
    prefersLess.removeEventListener('change', pause)
  }
}
