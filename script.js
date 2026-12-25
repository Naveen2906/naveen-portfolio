const root = document.documentElement
const themeButton = document.querySelector('#theme-toggle')
const menu = document.querySelector('#menu')
const nav = document.querySelector('nav')
const links = [...nav.querySelectorAll('a')]
const dialog = document.querySelector('dialog')

themeButton.setAttribute('aria-pressed', root.dataset.theme === 'dark')
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  themeButton.setAttribute('aria-pressed', root.dataset.theme === 'dark')
  try {
    localStorage.setItem('theme', root.dataset.theme)
  } catch {
    // The theme still works when storage is disabled.
  }
})

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  if (open) links[0].focus()
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})

function updateNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 1
  const current = atBottom ? links.at(-1) : links.findLast(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= window.innerHeight * 0.35
  )
  links.forEach(link => {
    if (link === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

window.addEventListener('scroll', updateNavigation, { passive: true })
window.addEventListener('resize', updateNavigation)
updateNavigation()

const projects = [...document.querySelectorAll('[data-project]')]
const projectTitle = document.querySelector('#project-title')
const projectDetails = document.querySelector('#details')
let activeProject = 0

function showProject(index) {
  activeProject = index
  const button = projects[index]
  const template = document.getElementById(button.dataset.project)
  projectTitle.textContent = button.firstChild.textContent.trim()
  projectDetails.replaceChildren(template.content.cloneNode(true))
  dialog.scrollTop = 0
}

projects.forEach((button, index) => {
  button.addEventListener('click', () => {
    showProject(index)
    dialog.showModal()
  })
})
dialog.querySelector('.next-project').addEventListener('click', () => {
  showProject((activeProject + 1) % projects.length)
  projectTitle.focus()
})
dialog.querySelector('.close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) {
    dialog.close()
  }
})

const copyEmail = document.querySelector('#copy-email')
if (navigator.clipboard) {
  copyEmail.hidden = false
  const status = document.querySelector('#copy-status')
  let resetLabel
  copyEmail.addEventListener('click', async () => {
    const email = document.querySelector('#contact a').href.slice('mailto:'.length)
    try {
      await navigator.clipboard.writeText(email)
      copyEmail.classList.add('copied')
      status.textContent = 'Email copied'
    } catch {
      status.textContent = 'Select the address to copy'
    }
    clearTimeout(resetLabel)
    resetLabel = setTimeout(() => {
      copyEmail.classList.remove('copied')
      status.textContent = ''
    }, 2500)
  })
}

const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
document.querySelectorAll('.art, article').forEach(item => {
  item.addEventListener('pointermove', event => {
    if (!motion.matches) return
    const bounds = item.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    item.style.setProperty('--tilt-x', `${-y * 9}deg`)
    item.style.setProperty('--tilt-y', `${x * 9}deg`)
  })
  item.addEventListener('pointerleave', () => {
    item.style.removeProperty('--tilt-x')
    item.style.removeProperty('--tilt-y')
  })
})
