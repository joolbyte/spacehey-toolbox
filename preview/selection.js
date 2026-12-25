// All decoration lives above the iframe, outside the layout's CSS and hit testing.
export function setupSelection(frame) {
  const surface = frame.parentElement
  const hover = surface.querySelector('.hover-box')
  const selection = surface.querySelector('.selection-box')
  const feedback = surface.querySelector('output')
  let targets = new Map()
  let current, selected, keyboard
  let pending = 0
  let onSelect

  function paint(box, target, viewport) {
    box.hidden = !target
    if (!target) return
    const { element, label } = target
    // The details paragraph wraps around a float. Its block box includes the picture.
    const rect = (target.range || element).getBoundingClientRect()
    const left = Math.max(0, rect.left)
    const right = Math.min(viewport.width, rect.right)
    const top = Math.max(0, rect.top)
    const bottom = Math.min(viewport.height, rect.bottom)
    if (right <= left || bottom <= top) {
      box.hidden = true
      return
    }
    const tag = box.firstElementChild
    const text = target === selected ? 'selected · ' + label : label
    if (tag.textContent !== text) tag.textContent = text
    const style = box.style
    style.left = left + 'px'
    style.top = top + 'px'
    style.width = right - left + 'px'
    style.height = bottom - top + 'px'

    // Keep the tag in view, even when the frame itself is partly off screen.
    const start = Math.max(0, -viewport.top)
    const end = Math.min(viewport.height, innerHeight - viewport.top)
    if (bottom <= start || top >= end) {
      box.hidden = true
      return
    }
    const y = top - 21 >= start ? top - 21 :
      bottom + 21 <= end ? bottom + 1 : Math.max(start, top)
    tag.style.top = y - top + 'px'
    const x = Math.max(0, Math.min(left, viewport.width - tag.offsetWidth))
    tag.style.left = x - left + 'px'
    return { x, y, right: x + tag.offsetWidth, bottom: y + tag.offsetHeight }
  }

  function draw() {
    pending = 0
    const viewport = frame.getBoundingClientRect()
    const pinned = paint(selection, selected, viewport)
    const hint = paint(hover, current === selected ? null : current, viewport)
    // Give the hover label priority when inspecting adjacent or nested elements.
    const overlap = pinned && hint && pinned.x < hint.right && pinned.right > hint.x &&
      pinned.y < hint.bottom && pinned.bottom > hint.y
    selection.firstElementChild.style.visibility = overlap ? 'hidden' : ''
    if (viewport.width && (current || selected)) {
      const moving = frame.contentDocument.getAnimations().some(animation => {
        const node = animation.effect?.target
        return node && animation.playState === 'running' &&
          (node.contains(current?.element) || node.contains(selected?.element))
      })
      if (moving) schedule()
    }
  }

  function schedule() {
    if (!pending) pending = requestAnimationFrame(draw)
  }

  function point(target) {
    if (current === target) return
    current = target
    schedule()
  }

  function choose(target) {
    selected = target
    onSelect(target)
    feedback.textContent = target ? 'selected · ' + target.label : 'selection cleared'
    schedule()
  }

  function keydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape') {
      keyboard = null
      point(null)
      choose(null)
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!current) return
      choose(current)
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      const items = [...targets.values()]
      const step = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1
      let index = items.indexOf(keyboard || selected)
      if (index < 0 && step < 0) index = 0
      for (let i = 0; i < items.length; i++) {
        index = (index + step + items.length) % items.length
        const item = items[index]
        if (!item.element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
        keyboard = item
        point(item)
        feedback.textContent = item.label
        item.element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        break
      }
    } else return
    event.preventDefault()
  }

  surface.addEventListener('keydown', keydown)
  frame.addEventListener('pointerleave', () => point(null))
  surface.addEventListener('blur', () => point(null))
  window.addEventListener('scroll', schedule, { passive: true })
  new ResizeObserver(schedule).observe(frame)

  return function connect(doc, registry, notify) {
    onSelect = notify
    targets = registry
    current = selected = keyboard = null
    feedback.textContent = ''
    schedule()

    function find(event) {
      for (const node of event.composedPath()) {
        if (targets.has(node)) return targets.get(node)
      }
      return targets.get(doc.body)
    }

    function inspect(event) {
      if (event.pointerType === 'touch') return
      keyboard = null
      point(find(event))
    }
    doc.addEventListener('pointerover', inspect, true)
    doc.addEventListener('pointermove', inspect, true)
    doc.addEventListener('pointerleave', () => point(null))
    doc.addEventListener('click', event => {
      event.preventDefault()
      keyboard = null
      point(null)
      const target = find(event)
      choose(target === selected ? null : target)
    }, true)
    doc.addEventListener('keydown', keydown)
    doc.addEventListener('scroll', schedule, true)
    doc.addEventListener('load', schedule, true)
    doc.addEventListener('animationstart', schedule)
    doc.addEventListener('transitionrun', schedule)
    doc.fonts.ready.then(schedule)

    return target => {
      keyboard = null
      point(null)
      choose(target)
      target.element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }
}
