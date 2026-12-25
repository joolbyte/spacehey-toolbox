import { compileVisual, imageUrl, type Background, type Fill, type Settings } from './project.ts'

function hex(color: string) {
  const rgb = color.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/)
  if (!rgb) return
  const bytes = rgb.slice(1, 4).map(Number)
  if (rgb[4]) bytes.push(Math.round(Number(rgb[4]) * 255))
  return '#' + bytes.map(n => n.toString(16).padStart(2, '0')).join('')
}

// Only map values the controls can represent. Leave complex stacks and stops intact.
export function readFill(css: string): Fill | undefined {
  if (css === 'none') return { kind: 'solid' }
  const url = css.match(/^url\("([^"]+)"\)$/)?.[1]
  if (url && imageUrl(url)) return { kind: 'image', url }
  const gradient = css.match(/^(linear|radial)-gradient\((?:(-?[\d.]+deg|to (?:top|right|bottom|left)), )?(rgba?\([^)]+\))(?: 0%)?, (rgba?\([^)]+\))(?: 100%)?\)$/)
  if (!gradient) return
  const directions: Record<string, number> = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 }
  const angle = directions[gradient[2]] ?? parseFloat(gradient[2] ?? '180')
  const start = hex(gradient[3])
  const end = hex(gradient[4])
  if (start && end) return {
    kind: gradient[1] === 'linear' ? 'linear' : 'radial',
    start, end, angle: ((angle % 360) + 360) % 360,
  }
}

export function readBackground(doc: Document) {
  const body = doc.body
  const style = getComputedStyle(body)
  const duplicates: string[] = []
  let overlay = false
  for (const pseudo of ['::before', '::after']) {
    const layer = getComputedStyle(body, pseudo)
    if (layer.content === 'none' || layer.position !== 'fixed' || layer.backgroundImage === 'none') continue
    // Some layouts repeat the wallpaper on a full-screen animated pseudo-element.
    if (layer.backgroundImage === style.backgroundImage && ['top', 'right', 'bottom', 'left']
      .every(edge => parseFloat(layer.getPropertyValue(edge)) <= 0)) duplicates.push(pseudo)
    else overlay = true
  }
  return {
    duplicates, overlay,
    color: hex(style.backgroundColor),
    rawColor: style.backgroundColor,
    image: readFill(style.backgroundImage),
    position: style.backgroundPosition,
    repeat: style.backgroundRepeat,
    size: style.backgroundSize,
    attachment: style.backgroundAttachment,
  }
}

export type Original = ReturnType<typeof readBackground>

export function paintBackground(sheet: HTMLStyleElement, original: Original, visual: Settings) {
  const css = compileVisual(visual, original.duplicates)
  if (sheet.textContent !== css) sheet.textContent = css
  if (!css) {
    sheet.remove()
    return ''
  }
  if (!sheet.isConnected) sheet.ownerDocument.querySelector('[data-field="about"]')!.append(sheet)
  const body = sheet.ownerDocument.body
  const actual = getComputedStyle(body)
  const rule = sheet.sheet!.cssRules[0] as CSSStyleRule
  const keys = Object.keys(visual.background) as (keyof Background)[]
  const blocked = keys.filter(key => {
    const name = 'background-' + key
    return actual.getPropertyValue(name) !== rule.style.getPropertyValue(name)
  })
  if (blocked.length) return 'layout css overrides ' + blocked.join(', ') + '.'
  if (original.overlay || original.duplicates.some(pseudo => getComputedStyle(body, pseudo).backgroundImage !== 'none')) {
    return 'a separate wallpaper layer may cover your changes.'
  }
  return ''
}
