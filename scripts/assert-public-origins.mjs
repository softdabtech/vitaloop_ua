import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

// Fail the production build if a loopback development origin reaches the
// public Ukrainian website. Check both JS handoffs and SEO static pages.
const dist = resolve('dist')
const offenders = []
const pattern = /https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?(?:\/|\b)/gi

function scan(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      scan(path)
      continue
    }
    if (!/\.(?:js|html|xml|json|txt)$/i.test(name)) continue
    if (pattern.test(readFileSync(path, 'utf8'))) {
      offenders.push(relative(dist, path))
    }
    pattern.lastIndex = 0
  }
}
scan(dist)
if (offenders.length) {
  console.error('Public UA build contains forbidden loopback URLs:', offenders.join(', '))
  process.exit(1)
}
console.log('UA public origin gate PASS: no loopback URLs in distributable')
