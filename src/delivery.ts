// A tiny side view of the real project's route. Coordinates follow the arcade grid.
function mountDelivery(container: HTMLElement): () => void {
  const panel = document.createElement('div')
  panel.className = 'project-demo delivery-scene'
  panel.innerHTML = `<div class="demo-top"><span>Pixel illustration</span><button type="button">Start delivery</button></div>
    <canvas width="300" height="148" role="img" aria-label="A little wheeled robot between a refrigerator and a computer desk at night"></canvas>
    <div class="route-stop"><span role="status"></span><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></div>`
  container.append(panel)
  const canvas = panel.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!
  const play = panel.querySelector('button')!,
    status = panel.querySelector<HTMLElement>('[role=status]')!
  const lights = panel.querySelectorAll('i')
  const ink = '#241933',
    violet = '#6e5998',
    lilac = '#b7a4e9',
    amber = '#ffbc58'
  const cream = '#fff2d2',
    mint = '#81fff5',
    rose = '#ff8398',
    steel = '#8483b4'
  ctx.imageSmoothingEnabled = false
  function r(x: number, y: number, w: number, h: number, c: string) {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function box(x: number, y: number, w: number, h: number, c: string) {
    r(x, y, w, h, ink)
    r(x + 2, y + 2, w - 4, h - 4, c)
  }
  function glint(x: number, y: number, color = cream) {
    r(x - 2, y, 5, 1, color)
    r(x, y - 2, 1, 5, color)
  }
  function plant(x: number, y: number) {
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        r(x + dir * i * 2 - 2, y - 10 - i, 5, 4, '#25646a')
        r(x + dir * i * 2 - 2, y - 13 - i, 5, 3, '#68daaa')
      }
    }
    r(x - 2, y - 21, 5, 12, '#3aa697')
    r(x - 1, y - 22, 3, 7, '#a5ed95')
    box(x - 7, y - 10, 14, 10, '#d86364')
    r(x - 7, y - 9, 14, 3, '#ffa165')
  }
  // Paint the room once so each frame only moves the robot and its cargo.
  function room() {
    r(0, 0, 300, 148, '#655285')
    for (let i = 0; i < 15; i++) r(i * 20, 0, 3, 116, '#69598f')
    r(0, 107, 300, 9, '#493863')
    r(0, 107, 300, 2, '#9684be')
    r(0, 116, 300, 32, '#b4777b')
    for (let j = 0; j < 4; j++) {
      r(0, 116 + j * 9, 300, 1, '#814d63')
      for (let x = (j % 2) * 27; x < 300; x += 54) {
        r(x, j * 9 + 116, 1, 9, '#824e65')
        r(x + 5, j * 9 + 118, 28, 1, '#dc9d87')
      }
    }
    r(71, 120, 136, 19, '#422c60')
    r(76, 122, 126, 15, '#9965bc')
    r(79, 124, 120, 11, '#564276')
    for (let x = 82; x < 200; x += 12) r(x, 136, 6, 1, lilac)
    // Window, distant city and the Arch.
    box(92, 11, 108, 69, '#423964')
    const dusk = ['#28285a', '#343372', '#454186', '#6e60ac', '#bb79bb', '#fa9d94']
    dusk.forEach((c, i) => r(97, 16 + i * 10, 98, 10, c))
    for (let i = 0; i < 23; i++) r(99 + ((i * 17) % 95), 18 + ((i * 23) % 34), 1, 1, '#f9d5ff')
    glint(115, 30)
    glint(185, 37)
    glint(143, 25)
    r(163, 22, 12, 15, cream)
    r(161, 25, 16, 9, cream)
    r(167, 24, 9, 12, '#ffdf9d')
    r(165, 26, 12, 7, '#ffdf9d')
    for (let i = 0; i < 32; i++) {
      const dx = Math.round(14 * Math.sqrt(i / 31))
      for (const side of [-1, 1]) r(134 + side * dx, 42 + i, 2, 1, '#ffe2d5')
    }
    for (let i = 0; i < 14; i++) {
      const x = 97 + i * 7,
        y = 57 + ((i * 19) % 12)
      r(x, y, 7, 76 - y, '#322952')
      for (let j = y + 2; j < 74; j += 4) r(x + 2, j, 2, 2, j % 3 ? amber : lilac)
    }
    r(148, 14, 4, 64, '#382948')
    r(95, 46, 102, 3, '#382948')
    box(87, 77, 118, 7, '#bf83a5')
    plant(183, 77)
    // Shelf of game boxes and a tiny trophy.
    box(216, 31, 76, 6, '#eba46f')
    for (let i = 0; i < 6; i++) {
      const h = 10 + ((i * 7) % 9),
        x = 224 + i * 5
      r(x, 31 - h, 5, h, ink)
      r(x + 1, 32 - h, 4, h - 1, [rose, amber, mint, lilac][i % 4])
      r(x + 2, 27, 3, 1, cream)
    }
    r(270, 17, 12, 6, amber)
    r(272, 23, 8, 3, amber)
    r(275, 26, 2, 4, amber)
    r(271, 29, 10, 2, cream)
    r(272, 18, 2, 4, cream)
    glint(284, 15)
    // Workstation, tower and warm desk light.
    box(211, 91, 7, 36, '#935d69')
    box(283, 91, 7, 36, '#935d69')
    box(264, 97, 18, 28, '#474069')
    r(267, 100, 11, 2, mint)
    for (let i = 0; i < 3; i++) r(267, 109 + i * 4, 8, 2, violet)
    r(258, 81, 9, 6, ink)
    r(251, 85, 23, 3, ink)
    box(237, 46, 51, 36, steel)
    box(240, 49, 45, 29, '#211d43')
    for (let i = 0; i < 5; i++) {
      const x = 244 + (i % 3) * 3
      r(x, 54 + i * 4, 5 + (i % 3) * 3, 2, [mint, rose, amber][i % 3])
      r(x + 14, 54 + i * 4, 7 + (i % 2) * 5, 2, lilac)
    }
    r(275, 79, 5, 1, mint)
    box(206, 88, 89, 9, '#b26b66')
    r(208, 90, 85, 2, '#ffd599')
    r(235, 86, 22, 2, lilac)
    r(276, 85, 7, 3, '#ffecd4')
    // Fridge shell, freezer, notes and lower shelves.
    r(13, 122, 58, 4, '#704755')
    box(11, 30, 60, 93, steel)
    box(11, 30, 54, 34, '#cee5ff')
    r(14, 33, 44, 2, '#fffaff')
    box(54, 43, 7, 17, lilac)
    r(21, 40, 14, 17, '#ffdd80')
    r(25, 38, 5, 5, rose)
    for (let i = 0; i < 3; i++) r(24, 46 + i * 3, 8 - i, 1, '#d77858')
    box(13, 63, 51, 57, '#81a9df')
    r(17, 67, 43, 46, '#bdf3fb')
    r(18, 69, 41, 3, cream)
    r(16, 80, 45, 3, steel)
    r(16, 108, 45, 3, steel)
    for (const x of [21, 30, 40, 50]) r(x, 74, 6, 6, x > 32 ? rose : amber)
    r(20, 91, 11, 17, '#689aba')
    r(22, 88, 7, 3, cream)
    plant(33, 30)
    for (let i = 0; i < 10; i++) {
      const x = 1 + 9 * i,
        y = 5 + Math.round(7 * Math.sin(i * 0.35))
      r(x, y, 9, 1, '#473758')
      r(x + 4, y, 1, 4, ink)
      r(x + 1, y + 3, 7, 6, '#ff9f5e50')
      r(x + 3, y + 4, 3, 3, i % 3 ? cream : amber)
    }
  }
  room()
  const background = document.createElement('canvas')
  background.width = canvas.width
  background.height = canvas.height
  background.getContext('2d')!.drawImage(canvas, 0, 0)
  const end = 4.9
  let t = 0,
    last = 0,
    frame = 0,
    stage = -1
  function draw() {
    ctx.drawImage(background, 0, 0)
    function ease(a: number, b: number) {
      const p = Math.max(0, Math.min(1, (t - a) / (b - a)))
      return p * p * (3 - 2 * p)
    }
    const x = Math.round(157 - 64 * ease(0, 0.8) + 95 * ease(2.38, 4.04))
    const door = ease(0.87, 1.37) - ease(2.06, 2.55)
    const width = Math.round(54 - 43 * door)
    const grab = ease(1.53, 2.01),
      turn = ease(2.03, 2.38)
    const lift = ease(3.42, 4),
      release = ease(4, 4.34)
    const canX = Math.round(50 + (x - 25 - 50) * grab + 50 * turn + 8 * lift)
    const canY = Math.round(108 - 1 * grab - 6 * Math.sin(grab * Math.PI) - 26 * lift + 7 * release)
    if (!grab) drawSodaSprite(ctx, 'can', canX, canY, t)
    if (door > 0) r(15, 123, 51, 7, '#f7e2b955')
    // Project the door onto its left hinge while its handle swings out.
    const w = 11 + width
    box(11, 63, width, 60, '#cde8ff')
    r(13, 65, width - 4, 2, cream)
    r(13, 115, width - 4, 6, '#a0bbe1')
    box(w - 10, 69, 7, 24, lilac)
    if (width > 31) {
      r(18, 84, 10, 4, rose)
      r(21, 81, 4, 10, rose)
      r(18, 100, 8, 4, violet)
    }
    const left = t < 2.2
    r(x - 19, 131, 38, 3, '#34233f99')
    ctx.save()
    ctx.translate(x, 133)
    if (left) ctx.scale(-1, 1)
    drawSodaSprite(ctx, 'bot', 0, 0, t, t >= 4.34 ? 'win' : 'roll')
    ctx.restore()
    if (t > 0.68 && t < 4.34) {
      const palm = x + (left ? -17 : 17)
      const reach = ease(0.68, 0.88) * (1 - ease(4.12, 4.34))
      const handoff = ease(1.37, 1.53)
      const endX = palm + ((w - 7) * (1 - handoff) + canX * handoff - palm) * reach
      const endY = 119 + ((86 - 119) * (1 - handoff) + (canY - 2 - 119) * handoff) * reach
      const n = Math.ceil(Math.hypot(endX - palm, endY - 119))
      for (const d of [3, 1]) {
        for (let i = 0; i < n; i++)
          r(
            palm + ((endX - palm) * i) / n - d,
            119 + ((endY - 119) * i) / n - d,
            2 * d + 1,
            2 * d + 1,
            d === 3 ? ink : steel,
          )
      }
      box(endX - 5, endY - 3, 11, 8, cream)
    }
    if (grab > 0) drawSodaSprite(ctx, 'can', canX, canY, t)
    if (t >= 4.34) {
      drawSodaSprite(ctx, 'heart', x, 80 - 12 * ease(4.34, 4.9), t)
      glint(210, 66)
      glint(232, 60)
    }
    const next = t >= 4.34 ? 3 : t >= 2.01 ? 2 : t >= 1.37 ? 1 : 0
    if (stage !== next) {
      stage = next
      status.textContent = [
        'One soda, please!',
        'Fridge open.',
        'Soda on board.',
        'Delivered to the desk!',
      ][stage]
      lights.forEach((el, i) => el.classList.toggle('lit', i < stage))
    }
  }
  function label() {
    play.textContent =
      t === end
        ? 'Replay'
        : frame
          ? 'Pause'
          : calm()
            ? 'Next step'
            : t
              ? 'Resume'
              : 'Start delivery'
  }
  function step(time: number) {
    frame = 0
    if (calm()) {
      label()
      return
    }
    t = Math.min(end, t + Math.max(0, Math.min(0.08, (time - last) / 1000)))
    last = time
    draw()
    if (t < end) frame = requestAnimationFrame(step)
    else label()
  }
  play.onclick = () => {
    if (frame) {
      cancelAnimationFrame(frame)
      frame = 0
      label()
      return
    }
    if (t === end) t = 0
    if (t === 0)
      panel.dispatchEvent(new CustomEvent('demo-used', { bubbles: true, detail: 'robot' }))
    if (calm()) {
      t = t < 1.37 ? 1.37 : t < 2.38 ? 2.38 : end
      draw()
    } else {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    label()
  }
  draw()
  label()
  return () => {
    cancelAnimationFrame(frame)
    panel.remove()
  }
}
