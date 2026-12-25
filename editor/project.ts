import type { destinations } from '../preview/fields.js'

export type Gradient = {
  kind: 'linear' | 'radial'
  start: string
  end: string
  angle: number
}

export type Fill = Gradient | { kind: 'image', url: string } | { kind: 'solid' }

export type Background = {
  color: string
  image: Fill
  position: string
  repeat: string
  size: string
  attachment: string
}

type Fields = Partial<Record<keyof typeof destinations, string>>
export type Settings = { background: Partial<Background> }

export function createProject(fields: Fields = {}) {
  return {
    version: 1,
    fields: { ...fields },
    visual: { background: {} } as Settings,
  }
}

// Keep selection, input drafts, comparison and history out of portable content.
export class EditHistory {
  project: ReturnType<typeof createProject>
  private past: Settings[] = []
  private future: Settings[] = []
  private gesture?: string

  constructor(fields?: Fields) {
    this.project = createProject(fields)
  }

  get canUndo() { return this.past.length > 0 }
  get canRedo() { return this.future.length > 0 }

  finish() { this.gesture = undefined }

  edit(next: Settings, gesture?: string) {
    const current = this.project.visual
    if (JSON.stringify(next) === JSON.stringify(current)) return
    if (!gesture || this.gesture !== gesture) {
      this.past.push(current)
      if (this.past.length > 100) this.past.shift()
    }
    this.gesture = gesture
    this.project.visual = next
    this.future = []
  }

  move(direction: 'undo' | 'redo') {
    this.finish()
    const undo = direction === 'undo'
    const next = (undo ? this.past : this.future).pop()
    if (!next) return
    const destination = undo ? this.future : this.past
    destination.push(this.project.visual)
    this.project.visual = next
  }
}

export function imageUrl(input: string) {
  try {
    const url = new URL(input)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {
    // Incomplete while typing.
  }
}

function imageValue(fill: Fill) {
  if (fill.kind === 'solid') return 'none'
  if (fill.kind === 'image') {
    const url = imageUrl(fill.url)
    if (!url) throw new Error('invalid background url')
    return `url("${url}")`
  }
  const colors = `${fill.start}, ${fill.end}`
  return fill.kind === 'linear'
    ? `linear-gradient(${fill.angle}deg, ${colors})`
    : `radial-gradient(${colors})`
}

// Append to About Me after hand-written styles. Only explicit edits participate.
export function compileVisual(settings: Settings, duplicates: string[] = []) {
  const { color, image, position, repeat, size, attachment } = settings.background
  const values = { color, image: image && imageValue(image), position, repeat, size, attachment }
  const declarations = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `  background-${name}: ${value} !important;`)
  if (!declarations.length) return ''
  const rules = [`html body {\n${declarations.join('\n')}\n}`]
  for (const pseudo of duplicates) {
    rules.push(`html body${pseudo} { background-image: none !important; }`)
  }
  return rules.join('\n')
}
