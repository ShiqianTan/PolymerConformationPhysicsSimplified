const fs = require('node:fs')
const assert = require('node:assert/strict')
const { controls, draw } = require('./figures.js')

const html = fs.readFileSync('docs/index.html', 'utf8')
const source = fs.readFileSync('src/讲义.md', 'utf8')
const chapters = source.split('\n## ').slice(1)
assert.equal(chapters.length, 16)
assert.equal(controls.length, chapters.length + 1)
assert.equal((html.match(/<details>/g) || []).length, chapters.length)
assert.equal((html.match(/<figure data-i=/g) || []).length, chapters.length)
assert(!/katex-error|\/Users\/|file:\/\/|<script src=|url\(fonts\//.test(html))
assert(fs.readFileSync('docs/book.pdf').subarray(0, 5).equals(Buffer.from('%PDF-')))
for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) {
  assert(html.includes('id="' + id + '"'), 'Missing anchor ' + id)
}
chapters.forEach((chapter, j) => {
  const i = j + 1
  assert(chapter.includes('<!-- fig:' + i + ' -->'))
  assert(html.includes('id="ch' + i + '"'))
  const [, min, max, step, initial] = controls[i]
  assert(min <= initial && initial <= max && step > 0)
  for (const value of [min, initial, max]) {
    const diagram = draw(i, value)
    assert(diagram.includes('<svg') && diagram.includes('<output>'))
    assert(!/NaN|Infinity|undefined/.test(diagram), 'Invalid diagram ' + i)
  }
})
assert(draw(1, 100).includes('10.00 b'))
assert(draw(6, 0).includes('0.0%'))
assert(draw(14, 100).includes('0.605'))
console.log('Verified 16 chapters, 48 diagram states, self-tests, links and PDF header.')
