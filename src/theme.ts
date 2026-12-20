// Run before the style sheet so the first paint matches the requested palette.
;(() => {
  const root = document.documentElement
  const preference = matchMedia('(prefers-color-scheme: dark)')
  const key = 'nem-color-mode'
  type Mode = 'system' | 'light' | 'dark'
  const valid = (value: string | null | undefined): Mode =>
    value === 'light' || value === 'dark' ? value : 'system'
  let mode: Mode = 'system'
  try {
    mode = valid(localStorage.getItem(key))
  } catch {}
  function apply() {
    root.dataset.mode = mode
    root.dataset.theme = mode === 'system' ? (preference.matches ? 'dark' : 'light') : mode
  }
  apply()
  preference.addEventListener('change', apply)

  document.addEventListener('DOMContentLoaded', () => {
    const group = document.querySelector<HTMLElement>('.appearance')!
    const toggle = group.querySelector<HTMLButtonElement>('.theme')!
    const options = group.querySelector<HTMLElement>('#theme-options')!
    const buttons = Array.from(options.querySelectorAll('button'))
    const selected = () => buttons.find((button) => button.dataset.mode === mode)!
    function sync() {
      apply()
      for (const button of buttons)
        button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
      toggle.title = 'Color theme · ' + selected().textContent
      toggle.setAttribute('aria-label', toggle.title)
    }
    function close(focus = false) {
      options.hidden = true
      toggle.setAttribute('aria-expanded', 'false')
      if (focus) toggle.focus({ preventScroll: true })
    }
    toggle.onclick = () => {
      if (!options.hidden) {
        close()
        return
      }
      options.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
      if (toggle.matches(':focus-visible')) buttons[0].focus({ preventScroll: true })
    }
    for (const button of buttons)
      button.onclick = () => {
        mode = valid(button.dataset.mode)
        try {
          if (mode === 'system') localStorage.removeItem(key)
          else localStorage.setItem(key, mode)
        } catch {
          /* The selection still works for this visit. */
        }
        sync()
        close(true)
      }
    group.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !options.hidden) close(true)
    })
    document.addEventListener('focusin', (event) => {
      if (!group.contains(event.target as Node)) close()
    })
    document.addEventListener('click', (event) => {
      if (!group.contains(event.target as Node)) close()
    })
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) {
        mode = valid(event.newValue)
        sync()
      }
    })
    sync()
  })
})()
