import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

process.env.VITE_SUPABASE_URL = 'http://127.0.0.1:54321'
process.env.VITE_SUPABASE_ANON_KEY = 'offline-card-verification-fixture-public-key-0000'
const server = await createServer({
  configFile: false, envDir: false, server: { host: '127.0.0.1', port: 0 },

})
let browser
try {
  await server.listen()
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage()
  page.on('pageerror', error => console.error(error))
  await page.goto(server.resolvedUrls.local[0] + 'scripts/card-print/index.html')
  await page.waitForFunction(() => typeof window.exportSide === 'function')
  for (const side of ['front', 'back']) {
    const downloadPromise = page.waitForEvent('download')
    await page.evaluate(side => window.exportSide(side), side)
    const download = await downloadPromise
    assert.equal(download.suggestedFilename(), side + '.png')
    const clipped = await page.locator('article').evaluate(card => {
      const bounds = card.getBoundingClientRect()
      const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT)
      const outside = []
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (!node.textContent.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const rect of range.getClientRects()) {
          if (rect.left < bounds.left || rect.right > bounds.right ||
              rect.top < bounds.top || rect.bottom > bounds.bottom) outside.push(node.textContent)
        }
      }
      return outside
    })
    assert.deepEqual(clipped, [], side + ' text outside the CR80 canvas')
    const bytes = await readFile(await download.path())
    const result = await page.evaluate(src => window.inspectPng(src), 'data:image/png;base64,' + bytes.toString('base64'))
    assert.deepEqual(result, { width: 3840, height: 2421, url: 'https://jwas.app/verify/JAS-2026-10001' })
    if (process.env.CARD_PROOF_DIR) await download.saveAs(process.env.CARD_PROOF_DIR + '/' + side + '.png')
    console.log(side, result)
  }
} finally {
  await browser?.close()
  await server.close()
}
