import { useState, type ReactNode } from 'react'
import { imageUrl, type Settings, type Background, type Gradient } from './project.ts'
import type { Original } from './background.ts'

type Props = {
  visual: Settings
  original: Original
  edit: (next: Settings, gesture?: string) => void
  finish: () => void
  remote: boolean
  revision: number
}

const options = {
  position: {
    '0% 0%': 'top left', '50% 0%': 'top center', '100% 0%': 'top right',
    '0% 50%': 'center left', '50% 50%': 'center', '100% 50%': 'center right',
    '0% 100%': 'bottom left', '50% 100%': 'bottom center', '100% 100%': 'bottom right',
  },
  repeat: {
    repeat: 'tile', 'no-repeat': 'no repeat', 'repeat-x': 'horizontal',
    'repeat-y': 'vertical', space: 'space', round: 'round',
  },
  size: { auto: 'original', cover: 'cover', contain: 'contain', '100% 100%': 'stretch' },
  attachment: { scroll: 'scroll', fixed: 'fixed' },
}

const hexPattern = /^(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i

function Color({ label, value, change, finish }: {
  label: string, value: string, change: (value: string, gesture: string) => void, finish: () => void
}) {
  const [draft, setDraft] = useState<string>()
  const hex = draft?.replace(/^#/, '')
  const valid = hex && hexPattern.test(hex)
  return <div className="color">
    <input type="color" aria-label={label + ' swatch'} value={value.slice(0, 7)}
      onInput={event => change(event.currentTarget.value, label + ' swatch')}
      onPointerDown={finish} />
    <input type="text" aria-label={label + ' hex'} value={draft ?? value} maxLength={9}
      spellCheck={false} autoComplete="off" aria-invalid={draft !== undefined && !valid}
      onChange={event => {
        const text = event.target.value
        setDraft(text)
        const digits = text.replace(/^#/, '')
        if (hexPattern.test(digits)) {
          change('#' + (digits.length === 3 ? [...digits].map(n => n + n).join('') : digits), label)
        }
      }}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
      onBlur={() => setDraft(undefined)} />
    {draft !== undefined && !valid && <small>use 3, 6 or 8 hex digits</small>}
  </div>
}

function GradientControls({ value, update, finish }: {
  value: Gradient, update: (value: Gradient, gesture?: string) => void, finish: () => void
}) {
  return <>
    <label className="row">shape
      <select aria-label="shape" value={value.kind} onChange={event =>
        update({ ...value, kind: event.target.value === 'linear' ? 'linear' : 'radial' })}>
        <option value="linear">linear</option>
        <option value="radial">radial</option>
      </select>
    </label>
    {(['start', 'end'] as const).map(stop =>
      <div className="row" key={stop}>{stop}
        <Color label={stop} value={value[stop]} finish={finish}
          change={(color, gesture) => update({ ...value, [stop]: color }, gesture)} />
      </div>
    )}
    {value.kind === 'linear' && <label className="row">angle
      <span className="angle">
        <input type="range" min="0" max="360" value={value.angle}
          onChange={event => update({ ...value, angle: Number(event.target.value) }, 'angle')}
          onPointerUp={finish} onKeyUp={finish} />
        {value.angle}°
      </span>
    </label>}
  </>
}

function FillControls({ fill, change, remote, finish }: {
  fill?: Background['image'], change: (value: Background['image'], gesture?: string) => void,
  remote: boolean, finish: () => void
}) {
  const [draft, setDraft] = useState<string>()
  const kind = draft !== undefined ? 'image' : fill?.kind ?? 'custom'
  const mode = kind === 'linear' || kind === 'radial' ? 'gradient' : kind
  return <>
    <label className="row">fill
      <select aria-label="fill" value={mode} onChange={event => {
        const next = event.target.value
        setDraft(next === 'image' ? '' : undefined)
        if (next === 'solid') change({ kind: 'solid' })
        if (next === 'gradient') change({ kind: 'linear', start: '#ffffff', end: '#000000', angle: 180 })
      }}>
        {!fill && <option value="custom" disabled>custom css</option>}
        <option value="solid">solid color</option>
        <option value="image">image url</option>
        <option value="gradient">gradient</option>
      </select>
    </label>
    {mode === 'image' && <>
      <label className="url">image url
        <input type="url" placeholder="https://" autoComplete="off" spellCheck={false}
          value={draft ?? (fill?.kind === 'image' ? fill.url : '')}
          onChange={event => {
            const text = event.target.value
            setDraft(text)
            const url = imageUrl(text)
            if (url) change({ kind: 'image', url }, 'url')
          }} />
      </label>
      {draft !== undefined && !imageUrl(draft) && <p>enter an https image url to apply it.</p>}
      {!remote && <p className="warning">external files are off for this import. the image won’t load.</p>}
    </>}
    {mode === 'gradient' && fill && (fill.kind === 'linear' || fill.kind === 'radial') &&
      <GradientControls value={fill} update={change} finish={finish} />}
  </>
}

export function BackgroundControls({ original, visual, edit, revision, remote, finish }: Props) {
  const changes = visual.background
  const fill = changes.image ?? original.image
  const color = changes.color ?? original.color
  function change<K extends keyof Background>(name: K, value?: Background[K], gesture?: string) {
    const background = { ...changes }
    if (value === undefined) delete background[name]
    else background[name] = value
    edit({ ...visual, background }, gesture)
  }

  function property(name: keyof Background, control: ReactNode) {
    return <div className="property">
      {control}
      {name in changes && <button className="reset" aria-label={'reset ' + name}
        onClick={() => change(name)}>reset</button>}
    </div>
  }

  return <>
    <details open>
      <summary>background</summary>
      <div className="controls">
        {property('color', <div className="row">
          color
          <Color key={revision} value={color ?? '#000000'} label="background color" finish={finish}
            change={(value, gesture) => change('color', value, gesture)} />
        </div>)}
        {!color && <p>imported color · {original.rawColor}</p>}
        {property('image', <FillControls key={revision} fill={fill}
          change={(value, gesture) => change('image', value, gesture)} remote={remote} finish={finish} />)}
        {fill?.kind !== 'solid' && <p>the color sits behind the fill. choose solid color to see it alone.</p>}
        {!!original.duplicates.length && Object.keys(changes).length > 0 &&
          <p>duplicate wallpaper hidden while editing.</p>}
      </div>
    </details>
    {fill?.kind !== 'solid' &&
      <details open>
        <summary>placement</summary>
        <div className="controls">
          {(Object.keys(options) as (keyof typeof options)[]).map(name => {
            const value = changes[name] ?? original[name]
            return <div key={name}>
              {property(name, <label className="row">
                {name === 'attachment' ? 'scrolling' : name}
                <select aria-label={name === 'attachment' ? 'scrolling' : name} value={value} onChange={event => change(name, event.target.value)}>
                  {!(value in options[name]) && <option value={value} disabled>{value}</option>}
                  {Object.entries(options[name]).map(([css, label]) =>
                    <option value={css} key={css}>{label}</option>)}
                </select>
              </label>)}
            </div>
          })}
        </div>
      </details>}
    {Object.keys(changes).length > 0 && <button className="reset-all"
      onClick={() => edit({ ...visual, background: {} })}>reset page background</button>}
  </>
}
