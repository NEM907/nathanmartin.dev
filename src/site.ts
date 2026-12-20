const select = <E extends HTMLElement = HTMLElement>(
  selector: string,
  parent: ParentNode = document,
): E => {
  const result = parent.querySelector<E>(selector)
  if (!result) throw Error('Missing ' + selector)
  return result
}
const root = document.documentElement
const menu = select('.burger')
function toggleMenu(open: boolean) {
  menu.setAttribute('aria-expanded', String(open))
  select('#nav').classList.toggle('open', open)
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true')
menu.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && !e.shiftKey && menu.getAttribute('aria-expanded') === 'true') {
    e.preventDefault()
    select('#nav a').focus()
  }
})
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target as Node)) toggleMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', (e) => {
  if (!select('header').contains(e.target as Node)) toggleMenu(false)
})
const all = select('#all')
const cards = Array.from(document.querySelectorAll<HTMLElement>('.card'))
function expand(show: boolean) {
  cards.slice(3).forEach((c) => (c.hidden = !show))
  all.setAttribute('aria-expanded', String(show))
  select('span', all).textContent = show ? 'Show fewer' : 'View all ' + (cards.length + 1)
}
all.onclick = () => {
  const show = all.getAttribute('aria-expanded') !== 'true'
  expand(show)
  if (show) {
    cards[3].scrollIntoView({ block: 'nearest' })
    select('a', cards[3]).focus({ preventScroll: true })
  }
}
const modal = select<HTMLDialogElement>('dialog[aria-labelledby="project-name"]')
const detail = select('#detail')
const homeTitle = 'Nem · Nathan Martin | Software Engineering & Robotics'
const projectSlug = () =>
  location.pathname.match(/^\/projects\/([a-z0-9-]+)(?:\/index\.html|\/)?$/)?.[1]
let cleanup: (() => void) | undefined
function bindCopy(button: HTMLButtonElement, value: string) {
  const original = button.textContent
  let reset = 0
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(value)
      clearTimeout(reset)
      button.textContent = 'Copied!'
      reset = window.setTimeout(() => (button.textContent = original), 1800)
    } catch {
      const input = document.createElement('input')
      input.value = value
      input.readOnly = true
      input.setAttribute('aria-label', 'Select to copy')
      button.replaceWith(input)
      input.select()
    }
  }
}
function openProject(slug: string) {
  const story = document.getElementById(slug)
  const template = story?.querySelector('template')
  if (!template) return
  cleanup?.()
  cleanup = undefined
  modal.classList.toggle('ember-open', slug === 'emberfall')
  detail.replaceChildren(template.content.cloneNode(true))
  const title = select('#project-name', detail)
  document.title = title.textContent + ' · Nathan Martin'
  const demo = detail.querySelector<HTMLElement>('.demo')
  if (slug === 'emberfall') cleanup = mountEmberfall(detail)
  else if (demo) cleanup = slug === 'robot' ? mountDelivery(demo) : mountProjectDemo(slug, demo)
  const copy = select<HTMLButtonElement>('.copy-link', detail)
  bindCopy(copy, location.origin + '/projects/' + slug + '/')
  const play = detail.querySelector<HTMLButtonElement>('[data-play]')
  if (play)
    play.onclick = () => {
      modal.close()
      select<HTMLButtonElement>('[data-arcade]').click()
    }
  if (!modal.open) modal.showModal()
  else select('button.exit', modal).focus({ preventScroll: true })
  modal.scrollTop = 0
  document.dispatchEvent(new CustomEvent('nem:project', { detail: slug, bubbles: true }))
}
document.addEventListener('click', (e) => {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey ||
    !(e.target instanceof Element)
  )
    return
  const a = e.target.closest<HTMLAnchorElement>('a[data-project]')
  if (!a) return
  e.preventDefault()
  if (modal.open) history.replaceState(history.state, '', a.href)
  else history.pushState({ fromHome: true }, '', a.href)
  openProject(a.dataset.project!)
})
select('.exit', modal).onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) modal.close()
}
modal.onclose = () => {
  if (modal.open) return
  cleanup?.()
  cleanup = undefined
  document.title = homeTitle
  if (!projectSlug()) return
  if (history.state?.fromHome) history.back()
  else {
    history.replaceState(null, '', '/#projects')
    select('#projects').scrollIntoView({ behavior: 'instant' })
  }
}
function routeProject() {
  const current = projectSlug()
  if (current) {
    openProject(current)
    return
  }
  if (modal.open) modal.close()
  const card = cards.find((c) => '#' + c.id === location.hash)
  if (card?.hidden) {
    expand(true)
    card.scrollIntoView({ block: 'center' })
  }
}
window.addEventListener('popstate', routeProject)
window.addEventListener('DOMContentLoaded', routeProject)
const mail = select<HTMLAnchorElement>('.mail a')
bindCopy(select<HTMLButtonElement>('#copy-mail'), mail.pathname)
const mascot = select('.mascot')
const motion = select('.motion')
const prefersLess = matchMedia('(prefers-reduced-motion:reduce)')
const calm = () => prefersLess.matches || root.hasAttribute('data-paused')
function updateMotion(pause: boolean) {
  root.toggleAttribute('data-paused', pause)
  motion.textContent = pause ? 'Resume motion' : 'Pause motion'
  if (calm()) {
    mascot.style.removeProperty('--lookx')
    mascot.style.removeProperty('--looky')
    mascot.querySelectorAll('.bit').forEach((item) => item.remove())
  }
}
try {
  updateMotion(localStorage.getItem('nem-still') === 'true')
} catch {}
motion.onclick = () => {
  updateMotion(!root.hasAttribute('data-paused'))
  try {
    localStorage.setItem('nem-still', String(root.hasAttribute('data-paused')))
  } catch {}
}
prefersLess.onchange = () => updateMotion(root.hasAttribute('data-paused'))
let upcoming = 0
document.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || calm() || document.querySelector('dialog[open]')) return
  cancelAnimationFrame(upcoming)
  upcoming = requestAnimationFrame(() => {
    const box = mascot.getBoundingClientRect()
    if (box.bottom < 0 || calm()) return
    const dx = e.clientX - box.x - box.width * 0.45
    const dy = e.clientY - box.y - box.height * 0.38
    const d = Math.max(90, Math.hypot(dx, dy))
    mascot.style.setProperty('--lookx', (7 * dx) / d + 'px')
    mascot.style.setProperty('--looky', (5 * dy) / d + 'px')
  })
})
function burst() {
  if (calm()) return
  const palette = ['#ffdc59', '#fffdf7', '#a275f4', '#242030']
  mascot.querySelectorAll('.bit').forEach((item) => item.remove())
  for (let i = 0; i < 16; i++) {
    const piece = document.createElement('span')
    piece.className = 'bit'
    piece.ariaHidden = 'true'
    piece.style.setProperty('--particle', palette[i % palette.length])
    mascot.append(piece)
    const radius = mascot.clientWidth * (0.11 + 0.15 * Math.random())
    const angle = ((i + Math.random()) / 8) * Math.PI
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    const travel = piece.animate(
      [
        { transform: 'scale(.2)' },
        {
          transform: 'translate(' + x + 'px,' + (y - 43) + 'px) rotate(100deg)',
          opacity: 1,
          offset: 0.47,
        },
        {
          transform: 'translate(' + x * 1.25 + 'px,' + (y + 64) + 'px) rotate(210deg) scale(.4)',
          opacity: 0,
        },
      ],
      { duration: 740 + Math.random() * 540, easing: 'ease-out' },
    )
    travel.onfinish = () => piece.remove()
  }
}
const notes = ['Soda delivered!', 'Cheers!', 'Fizz buzz!', 'Pop quiz?', 'Fridge refilled!']
let count = 0
let timer = 0
mascot.onclick = () => {
  select('.meet-bot').hidden = false
  window.clearTimeout(timer)
  mascot.classList.remove('serving')
  void mascot.offsetWidth
  const response = notes[count++ % notes.length]
  select('.pop').textContent = response
  select('#delivery').textContent = response + ' Virtual sodas delivered: ' + count
  mascot.classList.add('serving')
  mascot.classList.toggle('bonus', count % 3 === 0)
  burst()
  timer = window.setTimeout(() => mascot.classList.remove('serving', 'bonus'), 2400)
}
