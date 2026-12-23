const menu = document.querySelector('nav')
const notice = document.querySelector('section')
const caption = document.querySelector('header')

function showPage() {
  const tool = document.getElementById(location.hash.slice(1))
  const selected = menu.contains(tool)
  menu.hidden = selected
  notice.hidden = !selected
  caption.textContent = selected ? 'under construction' : 'choose a tool'
  if (selected) {
    const name = tool.querySelector('span').textContent
    notice.querySelector('h2').textContent = name
    document.title = name + ' | spacehey toolbox'
    notice.querySelector('a').focus()
  } else {
    document.title = 'spacehey toolbox'
    menu.querySelector('a[aria-current]')?.focus()
  }
  menu.querySelector('a[aria-current]')?.removeAttribute('aria-current')
  if (selected) tool.setAttribute('aria-current', 'page')
}

window.addEventListener('hashchange', showPage)
showPage()

const toggle = document.querySelector('button')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
function setPaused(paused) {
  document.body.classList.toggle('paused', paused)
  toggle.textContent = paused ? 'play stars' : 'pause stars'
}

setPaused(motion.matches)
motion.onchange = () => setPaused(motion.matches)
toggle.onclick = () => setPaused(!document.body.classList.contains('paused'))
toggle.parentElement.hidden = false
