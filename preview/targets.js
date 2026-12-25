import { interests } from './fields.js'

// Capture the profile shell before any user HTML can match these selectors.
export function profileTargets(doc) {
  const targets = new Map()
  function register(selector, label, field) {
    const element = doc.querySelector(selector)
    if (element) targets.set(element, { element, selector, label, field })
  }

  register('body', 'page background')
  register('nav .top', 'top bar')
  register('nav .logo', 'site name')
  register('nav form', 'search')
  register('nav .right', 'account links')
  register('nav .links', 'navigation links')
  register('main', 'page content')
  register('.profile', 'profile')
  register('.profile .left', 'left column')
  register('.profile h1', 'display name')
  register('.profile-pic', 'profile picture')
  register('.details', 'profile details')
  const details = targets.get(doc.querySelector('.details'))
  details.range = doc.createRange()
  details.range.selectNodeContents(details.element.querySelector('p'))
  register('.mood', 'mood')
  register('.mood p:last-child', 'profile links')
  register('.contact', 'contact box')
  register('.contact .heading', 'contact heading')
  register('.url-info', 'profile url')
  register('.table-section', 'interests')
  register('.table-section .heading', 'interests heading')
  Object.entries(interests).forEach(([field, name], index) => {
    register(`.details-table tr:nth-child(${index + 1})`, name.toLowerCase(), field)
  })
  register('.profile .right', 'right column')
  register('.blog-preview', 'latest blog entries')
  register('.blog-preview h4', 'blog heading')
  register('.blurbs', 'blurbs')
  register('.blurbs .heading', 'blurbs heading')
  register('.blurbs .section:first-child', 'about me', 'about')
  register('.blurbs .section:last-child', "who i'd like to meet", 'meet')
  register('.friends:not(#comments)', 'friend space')
  register('.friends:not(#comments) .heading', 'friend space heading')
  register('.friends-grid', 'friends grid')
  register('#comments', 'friends comments')
  register('#comments .heading', 'comments heading')
  register('footer', 'footer')
  register('footer .links', 'footer links')

  // Repeated items get distinct identities even when their text is identical.
  for (const [selector, label] of [
    ['.contact .f-col a', 'contact'],
    ['.friends-grid .person', 'friend'],
    ['.friends-grid .person img', 'friend picture'],
  ]) {
    doc.querySelectorAll(selector).forEach(element => {
      const name = (element.closest('.person') || element).textContent.trim().toLowerCase()
      targets.set(element, { element, selector, label: label + ' · ' + name })
    })
  }
  return targets
}

export function includeFieldTargets(targets) {
  for (const target of [...targets.values()]) {
    if (!target.field) continue
    const field = target.element.querySelector('[data-field]')
    const count = { image: 0, link: 0 }
    for (const element of field.querySelectorAll('img, a')) {
      const kind = element.localName === 'img' ? 'image' : 'link'
      const label = `${target.label} · ${kind} ${++count[kind]}`
      targets.set(element, { element, field: target.field, label })
    }
  }
  for (const target of targets.values()) {
    const region = target.element.closest('nav, footer, .col, .contact, .table-section, .friends, .blurbs')
    target.group = region?.matches('nav') ? 'navigation' :
      region?.matches('footer') ? 'footer' :
      region?.matches('.contact') ? 'contact' :
      region?.matches('.table-section') ? 'interests' :
      region?.matches('.friends') ? 'friends and comments' :
      region?.matches('.blurbs') ? 'blurbs' :
      region?.matches('.left') ? 'left column' :
      region?.matches('.right') ? 'right column' : 'page'
  }
  // Arrow keys follow document order, including repeated and imported elements.
  return new Map([...targets].sort(([a], [b]) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  ))
}
