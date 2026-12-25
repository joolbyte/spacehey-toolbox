import test from 'node:test'
import assert from 'node:assert/strict'
import { compileVisual, EditHistory, imageUrl } from '../editor/project.ts'
import { readFill } from '../editor/background.ts'
import { destinations } from '../preview/fields.js'

test('all eight sources survive visual edits, reset, undo and redo', () => {
  const fields = Object.fromEntries(Object.keys(destinations).map(key => [
    key, `<!-- credit -->\n<style>body { background: purple }</style>\n<b>${key}</b>\n`,
  ]))
  const history = new EditHistory(fields)
  assert.equal(Object.keys(history.project.fields).length, 8)
  const color = { background: { color: '#123456' } }
  history.edit(color)
  history.edit({ background: { color: '#123456', image: { kind: 'solid' } } })
  history.edit(color)
  assert.equal(compileVisual(history.project.visual), 'html body {\n  background-color: #123456 !important;\n}')
  history.move('undo')
  assert.match(compileVisual(history.project.visual), /background-image: none !important;/)
  history.move('redo')
  assert.deepEqual(history.project.visual, color)
  history.edit({ background: {} })
  assert.equal(compileVisual(history.project.visual, ['::before']), '')
  assert.deepEqual(history.project.fields, fields)
})

test('one gesture undoes as a unit and new edits discard redo', () => {
  const history = new EditHistory()
  const edit = color => history.edit({ background: { color } }, 'hex')
  edit('#000000')
  edit('#001122')
  history.finish()
  edit('#112233')
  history.move('undo')
  assert.equal(history.project.visual.background.color, '#001122')
  assert.ok(history.canRedo)
  history.move('undo')
  assert.ok(!history.canUndo)
  edit('#abcdef')
  assert.ok(!history.canRedo)
})

test('image URLs are https only and cannot terminate the generated CSS string', () => {
  for (const url of ['http://example.org/', 'data:,test', 'https://user:pw@example.org/', 'broken']) {
    assert.equal(imageUrl(url), undefined)
  }
  const url = 'https://example.org/a");}</style>'
  const css = compileVisual({ background: { image: { kind: 'image', url } } })
  assert.ok(css.includes('%22'))
  assert.ok(!css.includes('</style>'))
})

test('computed wallpaper, gradients and complex imports stay distinct', () => {
  const url = 'https://example.org/paper.png'
  assert.deepEqual(readFill(`url("${url}")`), { kind: 'image', url })
  const image = readFill('linear-gradient(45deg, rgb(1, 2, 3), rgba(255, 255, 255, 0.5))')
  assert.deepEqual(image, { kind: 'linear', angle: 45, start: '#010203', end: '#ffffff80' })
  assert.equal(readFill('linear-gradient(to right, rgb(0, 0, 0) 0%, rgb(1, 2, 3) 100%)').angle, 90)
  const css = compileVisual({ background: { image, position: '50% 50%', attachment: 'fixed' } }, ['::before'])
  assert.match(css, /linear-gradient\(45deg, #010203, #ffffff80\)/)
  assert.match(css, /background-position: 50% 50% !important;/)
  assert.match(css, /background-attachment: fixed !important;/)
  assert.match(css, /html body::before { background-image: none !important; }/)
  assert.equal(readFill(`url("${url}"), url("${url}")`), undefined)
  assert.equal(readFill('linear-gradient(rgb(1, 2, 3) 20%, rgb(4, 5, 6))'), undefined)
})
