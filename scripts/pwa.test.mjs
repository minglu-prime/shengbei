import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const read = file => readFileSync('dist/build/h5/' + file)
test('install from a project subdirectory', () => {
  const html = read('index.html').toString()
  for (const file of ['manifest.webmanifest', 'icon-180.png', 'sw.js']) {
    assert.ok(html.includes('./' + file))
  }
  const manifest = JSON.parse(read('manifest.webmanifest'))
  assert.equal(manifest.display, 'fullscreen')
  assert.equal(manifest.scope, './')
  assert.equal(manifest.start_url, './')
  for (const size of [180, 192, 512]) {
    const name = 'icon-' + size + '.png'
    if (size !== 180) assert.ok(manifest.icons.some(icon => icon.src === './' + name))
    const png = read(name)
    assert.equal(png.readUInt32BE(16), size)
    assert.equal(png.readUInt32BE(20), size)
  }
})

test('offline list includes all H5 files except the worker itself', () => {
  const source = read('sw.js').toString()
  const files = JSON.parse(source.match(/^const files = (.+)$/m)[1])
  const expected = readdirSync('dist/build/h5', { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  assert.equal(files.length, expected.length)
  assert.equal(new Set(files).size, files.length)
  for (const file of files) assert.ok(read(file).length)
})
