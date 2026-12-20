;(() => {
  const badges = [
    ['can', 'Desk service', 'Ask the robot at the top for a soda.'],
    ['star', 'The origin story', 'Open Prometheus and Emberfall in one visit.'],
    ['drone', 'Playtester', 'Try a control in a project demo.'],
    ['bolt', 'Rack and roll', 'Explore the server rack in the homelab.'],
    ['bot', 'Fridge raider', 'Start a game of Soda Run.'],
  ] as const
  type Badge = (typeof badges)[number][0]
  const key = 'nem-badges-v1'
  const earned = new Set<Badge>()
  let saved: string[] = []
  try {
    saved = (localStorage.getItem(key) ?? '').split(',')
  } catch {}
  for (const [id] of badges) if (saved.includes(id)) earned.add(id)

  // Reuse the tiny arcade sprites without starting the game loop.
  function art(kind: Badge) {
    const pixel = document.createElement('canvas')
    pixel.width = pixel.height = 52
    pixel.setAttribute('aria-hidden', 'true')
    const ctx = pixel.getContext('2d')
    if (ctx) {
      const scale = kind === 'can' ? 1.65 : kind === 'star' ? 1.45 : kind === 'bolt' ? 2 : 1
      const h = { can: 24, star: 28, drone: 28, bolt: 18, bot: 50 }[kind]
      ctx.translate(26, 26 + Math.round((scale * h) / 2))
      ctx.scale(scale, scale)
      drawSodaSprite(ctx, kind, 0, 0, 0.25, 'win')
    }
    return pixel
  }

  const trigger = select<HTMLButtonElement>('#badges')
  const collection = document.createElement('dialog')
  collection.id = 'badge-shelf'
  collection.setAttribute('aria-labelledby', 'badge-title')
  collection.innerHTML = `
    <div class="shelf-inner">
      <button type="button" class="icon-btn exit" aria-label="Close badges"><svg class="icon" aria-hidden="true"><use href="#close"/></svg></button>
      <h2 id="badge-title">Badge shelf</h2>
      <p class="shelf-tally"></p>
      <ul></ul>
      <p class="shelf-note">Your badges stay in this browser.</p>
    </div>`
  document.body.append(collection)
  const list = select('ul', collection)
  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.setAttribute('aria-controls', collection.id)
  const tally = () => earned.size + '/' + badges.length
  function refresh() {
    trigger.dataset.count = tally()
    trigger.setAttribute(
      'aria-label',
      'Badges, ' + earned.size + ' of ' + badges.length + ' unlocked',
    )
    if (!collection.open) return
    select('.shelf-tally', collection).textContent =
      tally() + ' unlocked' + (earned.size === badges.length ? ' · All quests complete!' : '')
    list.replaceChildren()
    for (const [id, title, hint] of badges) {
      const found = earned.has(id)
      const row = document.createElement('li')
      const label = document.createElement('div')
      const name = document.createElement('strong')
      const status = document.createElement('span')
      const desc = document.createElement('p')
      name.textContent = found ? title : 'Hidden badge'
      desc.textContent = hint
      status.textContent = found ? 'Unlocked' : 'Locked'
      row.classList.toggle('earned', found)
      label.append(name, desc)
      row.append(art(id), label, status)
      list.append(row)
    }
  }
  trigger.addEventListener('click', () => {
    collection.showModal()
    refresh()
    collection.scrollTop = 0
  })
  select('button', collection).onclick = () => collection.close()
  collection.onclick = (e) => {
    if (e.target === collection) collection.close()
  }
  refresh()

  function award(id: Badge) {
    if (earned.has(id)) return
    earned.add(id)
    try {
      localStorage.setItem(key, [...earned].join(','))
    } catch {}
    refresh()
  }
  const stories = new Set<string>()
  function readStory(slug: string) {
    if (slug === 'prometheus' || slug === 'emberfall') stories.add(slug)
    if (stories.size === 2) award('star')
  }
  window.addEventListener('nem:project', (e) => readStory((e as CustomEvent).detail), true)
  document.addEventListener('demo-used', () => award('drone'))
  document.addEventListener(
    'click',
    (e) => {
      if (!(e.target instanceof Element)) return
      if (e.target.closest('.mascot')) award('can')
      if (e.target.closest('#lab button')) award('bolt')
    },
    true,
  )
  const arcade = select('#arcade')
  if (!earned.has('bot')) {
    const observer = new MutationObserver(() => {
      if (arcade.dataset.mode === 'running') {
        award('bot')
        observer.disconnect()
      }
    })
    observer.observe(arcade, { attributes: true, attributeFilter: ['data-mode'] })
  }

  // Two quick visits along the section dividers, never over the text.
  if ('IntersectionObserver' in window) {
    const arrivals = new IntersectionObserver(
      (changes) => {
        for (const entry of changes) {
          if (!entry.isIntersecting) continue
          arrivals.unobserve(entry.target)
          if (!calm()) entry.target.classList.add('wave')
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    for (const section of document.querySelectorAll<HTMLElement>('#about,#experience')) {
      const cameo = document.createElement('span')
      cameo.className = 'bot-visit'
      cameo.setAttribute('aria-hidden', 'true')
      cameo.append(art('bot'))
      section.append(cameo)
      arrivals.observe(cameo)
    }
  }

  // Small, local-only extras for developers exploring the page.
  let cans = 0
  const flavors = [
    'Root kernel beer',
    'Orange .zip',
    'Cherry cache',
    'Vanilla overflow',
    'Lemon byte',
  ]
  const vending = Object.freeze({
    soda() {
      select<HTMLButtonElement>('.mascot').click()
      return 'Pssst! ' + flavors[cans++ % flavors.length] + ' delivered.'
    },
    quest() {
      const next = badges.find(([id]) => !earned.has(id))
      return (
        tally() + ' badges. ' + (next ? next[2] : 'All clear. The fridge would like a rematch.')
      )
    },
    fridge() {
      console.log(
        '  +---------+\n  |  \\   /  |\n  |   o o   |\n  +---------+\n  | []      |   ' +
          (cans ? 'That was MY soda.' : 'I know where you keep the snacks.') +
          '\n  |         |\n  +---------+',
      )
    },
  })
  Object.assign(window, { nem: vending })
  console.log(
    '%c     o\n  .--|--.    You found the service hatch!\n  | ^ ^ |    One tiny robot on duty.\n  \u0027-----\u0027    nem.soda()  nem.quest()  nem.fridge()\n   O---O',
    'font: bold 12px/1.4 monospace; background: #251d39; color: #91f8d3; padding: 3px 6px',
  )
})()
