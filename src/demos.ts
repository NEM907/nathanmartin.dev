// Both project illustrations run entirely in the visitor's browser.
function mountProjectDemo(slug: string, container: HTMLElement): () => void {
  if (slug !== 'prometheus' && slug !== 'archway') return () => {}
  const demo = document.createElement('div')
  demo.className = 'project-demo'
  container.append(demo)
  let used = false
  function interact() {
    if (used) return
    used = true
    demo.dispatchEvent(new CustomEvent('demo-used', { bubbles: true, detail: slug }))
  }
  const cleanup = slug === 'prometheus' ? playerMap() : signIn()
  return () => {
    cleanup()
    demo.remove()
  }

  function playerMap() {
    demo.innerHTML = `<div class="demo-top"><span>Map simulation</span><button type="button">Pause</button></div>
      <canvas width="272" height="108" role="img" aria-label="Pixel adventurers crossing a river between two castles"></canvas>
      <label class="demo-range"><span>Simulated players <b>30</b></span>
        <input type="range" min="5" max="150" step="5" value="30" aria-label="Simulated player count"></label>
      <div class="demo-summary">In my load test, a game update took about <strong>5 ms</strong> with <strong>150 simulated players</strong>. My budget was 66.7 ms.</div>`
    const screen = demo.querySelector('canvas')!
    const ctx = screen.getContext('2d')!
    const slider = demo.querySelector('input')!
    const count = demo.querySelector('b')!
    const pause = demo.querySelector('button')!
    const map = document.createElement('canvas')
    map.width = screen.width
    map.height = screen.height
    const brush = map.getContext('2d')!
    const ink = '#25213d',
      sun = '#ffe6a0',
      lawn = '#a5d277'
    const teams = ['#f57166', '#966dff', '#ffbe38', '#44d7d0']
    // Fixed scenery and paths keep the two populations comparable as the slider moves.
    let seed = 813
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    function paint(x: number, y: number, w: number, h: number, c: string) {
      brush.fillStyle = c
      brush.fillRect(Math.round(x), Math.round(y), w, h)
    }
    paint(0, 0, 272, 108, lawn)
    for (let i = 0; i < 700; i++) {
      const x = random() * 272,
        y = random() * 108
      paint(x, y, (i % 7) + 2, 2, '#94c374')
      if (i % 3 === 0) paint(x + 1, y - 1, 2, 2, '#c2e784')
      if (i % 14 === 0) paint(x + 2, y - 2, 2, 2, i % 4 ? sun : '#fffce3')
    }
    const upper = [56, 26, 26, 56, 56, 26, 26, 56],
      lower = upper.map((y) => 112 - y)
    const nodes = [19, 57, 81, 113, 159, 191, 215, 253]
    function point(i: number, t: number, path: number[]) {
      return [nodes[i] + (nodes[i + 1] - nodes[i]) * t, path[i] + (path[i + 1] - path[i]) * t]
    }
    for (const path of [upper, lower])
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 48; j++) {
          const [x, y] = point(i, j / 48, path)
          paint(x - 6, y - 7, 13, 16, '#d0ba74')
          paint(x - 5, y - 6, 11, 13, sun)
          if (random() < 0.3) paint(x, y + random() * 10 - 5, 3, 1, '#eaca83')
        }
    for (let y = 0; y < 108; y += 3) {
      const x = 122 + Math.round(Math.sin((y - 56) / 17) * 6)
      paint(x - 4, y, 36, 3, '#5e9d68')
      paint(x - 2, y, 32, 3, '#8cf5de')
      paint(x, y, 28, 3, '#4fc9e5')
      paint(x + 3, y, 22, 3, '#429de3')
      paint(x + random() * 18 + 3, y, 6, 1, '#a7f3ff')
    }
    paint(111, 46, 50, 24, ink)
    for (let j = 0; j < 8; j++) {
      paint(112 + j * 6, 47, 5, 19, '#c77c46')
      paint(112 + j * 6, 49, 4, 15, '#f7bd72')
    }
    for (const x of [110, 157])
      for (const y of [43, 62]) {
        paint(x, y, 6, 9, ink)
        paint(x + 1, y + 1, 4, 4, sun)
      }
    for (let i = 0; i < 94; i++) {
      const x = (i % 2 ? 166 : 0) + random() * 102,
        y = (i % 4 < 2 ? 0 : 95) + random() * 14
      paint(x - 3, y, 8, 4, '#5c9a60')
      paint(x, y - 1, 2, 5, ink)
      for (let j = 0; j < 5; j++) {
        paint(x - j, y - 12 + 2 * j, 2 * j + 3, 4, '#1c6056')
        paint(x - j + 1, y - 12 + 2 * j, 2 * j + 1, 2, j < 3 ? '#60b96b' : '#359462')
      }
    }
    for (const [x, color] of [
      [15, teams[0]],
      [257, teams[1]],
    ] as const) {
      paint(x - 13, 52, 27, 8, '#6e985b')
      paint(x - 10, 32, 21, 24, ink)
      paint(x - 9, 34, 19, 20, '#fff8d7')
      paint(x - 3, 44, 7, 12, ink)
      paint(x - 2, 42, 5, 4, ink)
      for (const d of [-9, 9]) {
        paint(x + d - 4, 32, 9, 24, ink)
        paint(x + d - 3, 34, 7, 20, '#acaad7')
        paint(x + d - 3, 34, 4, 18, '#ebe0ff')
        paint(x + d - 1, 40, 3, 6, ink)
        for (let j = 0; j < 7; j++) {
          paint(x + d - j, 20 + j * 2, 2 * j + 1, 3, ink)
          if (j) paint(x + d - j + 1, 21 + j * 2, 2 * j - 1, 2, color)
        }
      }
      paint(x - 1, 17, 2, 17, ink)
      paint(x + 1, 17, 8, 5, color)
      paint(x + 1, 17, 6, 1, sun)
    }

    const bots = Array.from({ length: 150 }, (_, i) => ({
      offset: random() * 14,
      speed: 0.56 + random() * 0.63,
      lane: random() * 10 - 5,
      path: i % 2 ? upper : lower,
      color: teams[i % 4],
    }))
    let seconds = 0,
      frame = 0,
      last = 0,
      paused = false
    function draw() {
      ctx.drawImage(map, 0, 0)
      for (let i = 0; i < slider.valueAsNumber; i++) {
        const bot = bots[i]
        const beat = (bot.offset + bot.speed * seconds) % 14
        const pos = Math.min(6.999, beat < 7 ? beat : 14 - beat)
        const [u, v] = point(Math.floor(pos), pos % 1, bot.path)
        const x = Math.round(u) - 3,
          y = Math.round(v + bot.lane) - 5
        ctx.fillStyle = ink
        ctx.fillRect(x, y, 7, 6)
        ctx.fillRect(x + 1, y - 1, 5, 1)
        ctx.fillRect(x + 1 + (Math.floor(beat * 11) % 2), y + 6, 4, 1)
        ctx.fillStyle = bot.color
        ctx.fillRect(x + 1, y, 5, 2)
        ctx.fillRect(x + 1, y + 4, 5, 1)
        ctx.fillStyle = '#fffbe4'
        ctx.fillRect(x + (beat < 7 ? 4 : 1), y + 2, 2, 1)
      }
    }
    function tick(at: number) {
      if (at - last >= 1000 / 25) {
        seconds += Math.min(0.1, (at - last) / 1000)
        draw()
        last = at
      }
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(frame)
      pause.hidden = calm()
      pause.textContent = paused ? 'Resume' : 'Pause'
      if (!paused && !calm()) frame = requestAnimationFrame(tick)
    }
    slider.oninput = () => {
      count.textContent = slider.value
      draw()
      interact()
    }
    pause.onclick = () => {
      paused = !paused
      sync()
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', sync)
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-paused'],
    })
    draw()
    sync()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.removeEventListener('change', sync)
    }
  }

  function signIn() {
    const apps = [
      ['Chat', 'read your display name', 'M2 3h16v11H9l-4 4v-4H2z M6 7h8M6 10h4'],
      ['Files', 'view your shared files', 'M2 4h6l2 2h8v10H2z M2 8h16'],
      ['Tasks', 'update your tasks', 'M4 2h12v16H4z M7 10l2 2 4-5'],
      ['Mail', 'read your email address', 'M2 4h16v12H2z M2 5l8 6 8-6'],
      ['Team', 'see your team memberships', 'M7 3h6v6H7z M3 12h14v5H3z'],
    ]
    demo.innerHTML = `<div class="demo-top">Sign-in simulation <button type="button" disabled>Reset</button></div>
      <div class="demo-network"><button type="button" class="demo-login">Sign in once</button>
        <div class="demo-apps">${apps
          .map(
            ([name, , path]) => `<button type="button" disabled>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg>${name}</button>`,
          )
          .join('')}</div>
      </div>
      <div class="demo-summary" role="status"></div>
      <button type="button" class="demo-consent" hidden></button>`
    const login = demo.querySelector<HTMLButtonElement>('.demo-login')!
    const reset = demo.querySelector('button')!
    const consent = demo.querySelector<HTMLButtonElement>('.demo-consent')!
    const status = demo.querySelector<HTMLElement>('.demo-summary')!
    const buttons = Array.from(demo.querySelectorAll<HTMLButtonElement>('.demo-apps button'))
    const approved = new Set<number>()
    let selected = -1
    function render() {
      const signed = login.disabled
      reset.disabled = !signed
      login.textContent = signed ? 'Signed in ✓' : 'Sign in once'
      buttons.forEach((button, i) => {
        button.disabled = !signed
        button.setAttribute('aria-pressed', String(i === selected))
        button.classList.toggle('granted', approved.has(i))
        button.setAttribute(
          'aria-label',
          apps[i][0] + (approved.has(i) ? ', access granted' : ', no access'),
        )
      })
      consent.hidden = selected < 0
      if (selected < 0) {
        status.textContent = signed
          ? 'Choose an app to review its permissions. You’ve already signed in.'
          : 'Try the demo sign-in, then choose which apps get access. No account needed.'
        return
      }
      const [name, scope] = apps[selected],
        allowed = approved.has(selected)
      status.textContent = name + (allowed ? ' can ' : ' wants permission to ') + scope + '.'
      consent.textContent = allowed ? 'Revoke access' : 'Allow ' + name
    }
    login.onclick = () => {
      login.disabled = true
      render()
      buttons[0].focus({ preventScroll: true })
      interact()
    }
    reset.onclick = () => {
      approved.clear()
      selected = -1
      login.disabled = false
      render()
      login.focus({ preventScroll: true })
    }
    buttons.forEach(
      (button, i) =>
        (button.onclick = () => {
          selected = i
          render()
        }),
    )
    consent.onclick = () => {
      if (approved.has(selected)) approved.delete(selected)
      else approved.add(selected)
      render()
    }
    render()
    return () => {}
  }
}
