import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { pageHtml, robots, sitemap } from './scripts/pages.mjs'

export default defineConfig({
  base: '/',
  plugins: [react(), {
    name: 'local-page-metadata',
    apply: 'serve',
    transformIndexHtml(html, context) {
      const path = (context.originalUrl || context.path).split('?')[0]
      return pageHtml(html, path.replace(/^\/|\/$/g, ''))
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/robots.txt') return res.setHeader('Content-Type', 'text/plain').end(robots)
        if (req.url === '/sitemap.xml') return res.setHeader('Content-Type', 'application/xml').end(sitemap)
        next()
      })
    },
  }],
})
