import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const distDir = 'dist'
const routes = [
  'arcade',
  'games',
  'office',
  'main/arcade',
  'main',
  'main/what-i-do',
  'main/contact',
  'main/owner',
  'admin',
  'main/community-agreement',
  'main/gallery',
  'main/painter-of-dreams',
  'main/wasteland-companion-guide',
  'privacy',
  'privacy/wzxu-seller-inventory',
]

await Promise.all(
  routes.map(async (route) => {
    const routeDir = join(distDir, route)
    await mkdir(routeDir, { recursive: true })
    await copyFile(join(distDir, 'index.html'), join(routeDir, 'index.html'))
  }),
)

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
