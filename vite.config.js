import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'

// The date of the last commit, used as the page's "last changed" date for search engines.
const changed = execSync('git log -1 --format=%cI').toString().trim()

const lastChanged = {
  name: 'last-changed',
  transformIndexHtml: (html) => html.replace('%LASTMOD%', changed),
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://gauthk6.github.io/</loc>
    <lastmod>${changed}</lastmod>
  </url>
</urlset>
`,
    })
  },
}

export default defineConfig({
  base: './',
  server: { port: 5175 },
  plugins: [lastChanged],
})
