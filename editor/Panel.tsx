import { useEffect, useLayoutEffect, useState } from 'react'
import type { Target } from './workspace.tsx'
import { paintBackground, readBackground } from './background.ts'
import type { EditHistory, Settings } from './project.ts'
import { BackgroundControls } from './BackgroundControls.tsx'

type Props = {
  history: EditHistory
  sheet: HTMLStyleElement
  targets: Target[]
  selected: Target
  select: (target: Target) => void
  remote: boolean
}

function ElementPicker({ targets, selected, select }: Pick<Props, 'targets' | 'selected' | 'select'>) {
  const groups = Object.groupBy(targets.map((item, index) => ({ ...item, index })), item => item.group)
  return <label className="picker">
    element
    <select aria-label="element" value={targets.indexOf(selected)} onChange={event => select(targets[Number(event.target.value)])}>
      {Object.entries(groups).map(([group, items]) =>
        <optgroup key={group} label={group}>
          {items?.map(({ index, label }) => <option key={index} value={index}>{label}</option>)}
        </optgroup>
      )}
    </select>
  </label>
}

function BackgroundOnly({ doc }: { doc: Document }) {
  const [active, setActive] = useState(false)
  useLayoutEffect(() => {
    if (!active) return
    // Reveal the actual wallpaper at its current scroll position without reflow.
    const style = doc.createElement('style')
    style.textContent = '@media (max-width: 840px) { html body > .container { opacity: 0 !important; pointer-events: none !important; } }'
    doc.head.append(style)
    return () => style.remove()
  }, [active, doc])
  return <label className="isolate">
    <input type="checkbox" checked={active} onChange={event => setActive(event.target.checked)} />
    background only
  </label>
}

export function Panel({ history, sheet, targets, selected, select, remote }: Props) {
  const doc = sheet.ownerDocument
  const [original, setOriginal] = useState(() => readBackground(doc))
  const [visual, setVisual] = useState(history.project.visual)
  const [message, setMessage] = useState('')
  const [warning, setWarning] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [revision, setRevision] = useState(0)
  const page = targets[0]
  const [narrow, setNarrow] = useState(() => doc.defaultView!.innerWidth <= 840)

  // Re-read responsive imported rules without baking our own overrides into them.
  useLayoutEffect(() => {
    const frame = doc.defaultView!.frameElement!
    let width = frame.clientWidth
    let height = frame.clientHeight
    const observer = new ResizeObserver(() => {
      if (!frame.clientWidth || (width === frame.clientWidth && height === frame.clientHeight)) return
      width = frame.clientWidth
      height = frame.clientHeight
      setNarrow(width <= 840)
      sheet.disabled = true
      setOriginal(readBackground(doc))
      sheet.disabled = false
    })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [doc, sheet])

  useLayoutEffect(() => {
    setWarning(paintBackground(sheet, original, visual))
  }, [sheet, original, visual])

  function edit(next: Settings, gesture?: string) {
    if (!Object.keys(next.background).length || ('image' in visual.background && !('image' in next.background))) setRevision(n => n + 1)
    history.edit(next, gesture)
    setVisual(history.project.visual)
    setMessage('')
  }

  function move(direction: 'undo' | 'redo') {
    if (direction === 'undo' ? !history.canUndo : !history.canRedo) return
    history.move(direction)
    setVisual(history.project.visual)
    setRevision(n => n + 1)
    setMessage(direction === 'undo' ? 'change undone' : 'change redone')
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.altKey || !(event.ctrlKey || event.metaKey) ||
          document.querySelector('dialog[open]') || !doc.defaultView?.frameElement?.clientWidth) return
      const key = event.key.toLowerCase()
      if (key !== 'z' && key !== 'y') return
      event.preventDefault()
      move(key === 'y' || event.shiftKey ? 'redo' : 'undo')
    }
    document.addEventListener('keydown', shortcut)
    doc.addEventListener('keydown', shortcut)
    return () => {
      document.removeEventListener('keydown', shortcut)
      doc.removeEventListener('keydown', shortcut)
    }
  }, [doc, history])

  return <>
    <div className="panel-heading">
      <span className="panel-title">customize</span>
      <button className="fold" aria-expanded={!collapsed} aria-controls="settings"
        onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? 'show' : 'hide'} settings
      </button>
      {narrow && selected === page && <BackgroundOnly doc={doc} />}
      <div className="history">
        <button title="undo (ctrl or cmd + z)" disabled={!history.canUndo} onClick={() => move('undo')}>undo</button>
        <button title="redo (ctrl or cmd + shift + z)" disabled={!history.canRedo} onClick={() => move('redo')}>redo</button>
      </div>
    </div>
    <output className="sr-only">{message}</output>
    <div id="settings" className={collapsed ? 'folded' : ''} onBlur={() => history.finish()}>
      <div className="target">
        <ElementPicker targets={targets} selected={selected} select={select} />
        {selected === page
          ? <p>click the preview to customize.</p>
          : <p>only the page background is editable so far. <button onClick={() => select(page)}>edit page background</button></p>}
      </div>
      {selected === page && <>
        {warning && <div className="warning" role="status">{warning}</div>}
        <BackgroundControls original={original} revision={revision} visual={visual}
          edit={edit} finish={() => history.finish()} remote={remote} />
      </>}
    </div>
  </>
}
