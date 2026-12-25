import { createRoot } from 'react-dom/client'
import { EditHistory } from './project.ts'
import { Panel } from './Panel.tsx'
import { setupSelection } from '../preview/selection.js'
import { mountPreview } from '../preview/profile.js'

export type Target = { label: string, element: HTMLElement, group: string }
type Layout = {
  remote: boolean
  fields: Record<string, string>
  fragments: Map<string, DocumentFragment>
  picture: string | null
}

export function setupWorkspace(frame: HTMLIFrameElement, panel: HTMLElement) {
  const root = createRoot(panel)
  const connect = setupSelection(frame)
  const blank = new EditHistory()
  const imports = new WeakMap<Layout, EditHistory>()
  let version = 0

  return (layout: Layout | null) => {
    const id = ++version
    const history = layout ? imports.get(layout) ?? new EditHistory(layout.fields) : blank
    if (layout) imports.set(layout, history)
    history.finish()

    mountPreview(frame, layout, (doc: Document, targets: Map<Element, Target>) => {
      if (id !== version) return
      const sheet = doc.createElement('style')
      const items = Array.from(targets.values())
      const select = connect(doc, targets, render)
      function render(selected?: Target) {
        root.render(<Panel key={id} history={history} sheet={sheet} targets={items}
          selected={selected ?? items[0]} select={select} remote={layout?.remote ?? true} />)
      }
      render()
    })
  }
}
