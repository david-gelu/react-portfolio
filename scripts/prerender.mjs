// Optional: snapshot the rendered page into dist/index.html so crawlers that do not run
// JavaScript still see the content. Run AFTER `yarn build`:
//   node scripts/prerender.mjs
import { chromium } from 'playwright'
import { preview } from 'vite'
import { writeFile } from 'node:fs/promises'

const server = await preview({ preview: { port: 4173, open: false } })
const url = server.resolvedUrls?.local?.[0] ?? 'http://localhost:4173/'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })

try {
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForSelector('h1', { timeout: 15000 })

  // The app only mounts Projects/About/Jobs/Contact after the home typing animation ends.
  await page.waitForSelector('#contact', { timeout: 60000 })
  await page.waitForTimeout(2000) // let entrance animations settle

  const html =
    '<!DOCTYPE html>\n' +
    (await page.evaluate(() => {
      // Portals (e.g. the react-bootstrap Offcanvas navbar) live in <body> outside #root.
      // React does not clear them on startup, so keeping them would duplicate the navbar.
      document.querySelectorAll('body > *').forEach((el) => {
        if (el.id !== 'root' && !['SCRIPT', 'NOSCRIPT'].includes(el.tagName)) el.remove()
      })
      document.body.removeAttribute('style')
      return document.documentElement.outerHTML
    }))

  await writeFile('dist/index.html', html)
  console.log('Prerendered dist/index.html (' + html.length + ' bytes)')
} finally {
  await browser.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}