import DOMPurify from 'dompurify'
import { destinations } from './fields.js'

// Keep the original sources separate from the disposable preview DOM.
function prepareLayout(form) {
  const data = new FormData(form)
  const fields = {}
  const fragments = new Map()
  for (const key of Object.keys(destinations)) {
    const source = data.get(key)
    if (!source.trim()) continue
    if (/<!doctype\s+html|<(html|head|body)(\s|>)/i.test(source)) {
      throw new Error('paste code from your profile fields, not a saved web page.')
    }

    // CSS syntax such as @property syntax: "<angle>" can look like markup.
    // Read style text in an inert template and keep it out of the HTML sanitizer.
    const template = document.createElement('template')
    template.innerHTML = source
    const sheets = []
    for (const element of template.content.querySelectorAll('style')) {
      const sheet = document.createElement('style')
      sheet.textContent = element.textContent
      sheet.media = element.getAttribute('media') || 'all'
      sheets.push(sheet)
      element.remove()
    }
    const fragment = DOMPurify.sanitize(template.innerHTML, {
      RETURN_DOM_FRAGMENT: true,
      FORCE_BODY: true,
      ALLOWED_TAGS: [
        'div', 'span', 'p', 'br', 'hr', 'img', 'a', 'b', 'i', 'em', 'strong',
        'small', 'big', 'center', 'font', 'u', 's', 'del', 'strike', 'mark', 'sub', 'sup',
        'pre', 'code', 'blockquote', 'ul', 'ol', 'li', 'details', 'summary', 'marquee',
        'table', 'tbody', 'thead', 'tfoot', 'tr', 'th', 'td', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      ],
      ALLOWED_ATTR: [
        'style', 'id', 'class', 'title', 'src', 'alt', 'width', 'height', 'align',
        'color', 'size', 'face', 'border', 'bgcolor', 'colspan', 'rowspan', 'open',
      ],
      ALLOW_DATA_ATTR: false,
    })
    fragment.prepend(...sheets)
    if (!fragment.children.length && !fragment.textContent.trim()) {
      throw new Error('no supported content in ' + destinations[key].toLowerCase() + '. check the pasted code.')
    }
    fields[key] = source
    fragments.set(key, fragment)
  }
  return { fields, fragments, remote: data.has('remote') }
}

async function readPicture(file) {
  if (!file) return null
  const message = 'choose a valid png, jpeg, gif, webp or avif picture.'
  if (!/^image\/(png|jpeg|gif|webp|avif)$/.test(file.type)) throw new Error(message)
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  try {
    await image.decode()
    return url
  } catch {
    URL.revokeObjectURL(url)
    throw new Error(message)
  }
}

export function setupImport(workspace, render) {
  const dialog = workspace.querySelector('dialog')
  const form = dialog.querySelector('form')
  const error = form.querySelector('[role="alert"]')
  const status = workspace.querySelector('[role="status"]')
  const compare = workspace.querySelector('.compare')
  const picture = form.elements.picture
  const remove = form.querySelector('.remove-picture')
  const submit = form.querySelector('[type="submit"]')
  let layout
  let showingDefault = true

  for (const [key, name] of Object.entries(destinations)) {
    if (key === 'about') continue
    const label = document.createElement('label')
    label.textContent = name.toLowerCase()
    const input = document.createElement('textarea')
    input.name = key
    input.spellcheck = false
    input.rows = 3
    label.append(input)
    form.querySelector('details').append(label)
  }

  function show(useDefault) {
    showingDefault = useDefault
    render(useDefault ? null : layout)
    compare.hidden = !layout
    compare.textContent = useDefault ? 'show imported layout' : 'show default profile'
    status.textContent = useDefault ? 'default profile preview' :
      'imported layout' + (layout.remote ? '' : ' · external images and fonts off')
  }

  compare.onclick = () => show(!showingDefault)
  workspace.querySelector('.import').onclick = () => {
    error.textContent = ''
    dialog.showModal()
  }
  form.querySelector('.cancel').onclick = () => dialog.close()
  picture.onchange = () => {
    remove.hidden = !picture.files.length
    error.textContent = ''
  }
  remove.onclick = () => {
    picture.value = ''
    remove.hidden = true
    error.textContent = ''
    picture.focus()
  }

  form.onsubmit = async event => {
    event.preventDefault()
    const file = picture.files[0]
    const previous = layout
    submit.disabled = true
    try {
      const next = prepareLayout(form)
      if (!next.fragments.size && !file && !layout?.picture) {
        throw new Error('paste your code or choose a profile picture first.')
      }
      next.picture = await readPicture(file)
      if (!dialog.open || file !== picture.files[0]) {
        if (next.picture) URL.revokeObjectURL(next.picture)
        return
      }
      layout = next.fragments.size || next.picture ? next : null
      show(!layout)
      if (previous?.picture) URL.revokeObjectURL(previous.picture)
      dialog.close()
    } catch (problem) {
      error.textContent = problem.message
      error.focus()
    } finally {
      submit.disabled = false
    }
  }
}
