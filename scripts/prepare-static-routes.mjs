import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { pageHtml, robots, routes, sitemap } from './pages.mjs'

const distDir = 'dist'
const template = await readFile(join(distDir, 'index.html'), 'utf8')
await Promise.all(routes.map(async route => {
  const dir = join(distDir, route)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'index.html'), pageHtml(template, route))
}))
await writeFile(join(distDir, 'robots.txt'), robots)
await writeFile(join(distDir, 'sitemap.xml'), sitemap)

// Keep the public scoreboard opt-in until the remote service is ready.
if (process.env.WDR_SCORE_ORIGIN) {
  const endpoint = new URL('/api/wdr/daily', process.env.WDR_SCORE_ORIGIN)
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) {
    throw new Error('WDR_SCORE_ORIGIN must be an HTTPS origin without credentials')
  }
  const game = join(distDir, 'play', 'index.html')
  const html = await readFile(game, 'utf8')
  await writeFile(game, html.replace('<title>', `<meta name="score-api" content="${endpoint.href}"><title>`))
}
