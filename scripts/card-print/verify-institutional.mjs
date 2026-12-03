import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import tailwindcss from '@tailwindcss/vite'
process.env.VITE_SUPABASE_URL = 'http://127.0.0.1:54321'
process.env.VITE_SUPABASE_ANON_KEY = 'offline-card-verification-fixture-public-key-0000'
const server = await createServer({ configFile: false, envDir: false, plugins: [tailwindcss()], server: { host: '127.0.0.1', port: 0 } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
  const errors=[];page.on('pageerror',error=>errors.push(error.message))
  await page.goto(server.resolvedUrls.local[0] + 'scripts/card-print/institutional.html')
  await page.waitForFunction(() => typeof window.renderInstitutional === 'function')
  if (process.env.CARD_PROOF_DIR) await mkdir(process.env.CARD_PROOF_DIR, {recursive:true})
  const checkLayout = async (name, frozen = false) => {
    const issues=await page.locator('article').evaluate((card, frozen)=>{
      // Simulate export-style frozen dimensions with a fallback font. This is
      // additional geometry coverage, not a replacement for actual PNG inspection.
      let clone
      if (frozen) {
        clone = card.cloneNode(true)
        const originals = [card, ...card.querySelectorAll('*')]
        const copies = [clone, ...clone.querySelectorAll('*')]
        originals.forEach((element, i) => {
          const computed = getComputedStyle(element)
          for (const key of computed) copies[i].style.setProperty(key, computed.getPropertyValue(key))
          copies[i].style.fontFamily = 'system-ui, sans-serif'
          copies[i].removeAttribute('class')
        })
        Object.assign(clone.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' })
        card.parentElement.appendChild(clone)
        card = clone
      }
      try {
      const issues=[], bounds=card.getBoundingClientRect(), footer=card.querySelector('footer').getBoundingClientRect(), regions=[...card.querySelectorAll('[data-card-panel], header, footer')]
      const inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1
      for (const p of regions) if(!inside(p.getBoundingClientRect(),bounds)) issues.push('region: '+(p.dataset.cardPanel||p.tagName))
      const walker=document.createTreeWalker(card,NodeFilter.SHOW_TEXT), texts=[]
      while(walker.nextNode()){
        const n=walker.currentNode;if(!n.textContent.trim())continue
        const region=n.parentElement.closest('[data-card-panel],header,footer')||card
        const range=document.createRange();range.selectNodeContents(n)
        const rects=[...range.getClientRects()];if(!rects.length)issues.push('hidden: '+n.textContent)
        for(const r of rects){
          if(!inside(r,bounds)||!inside(r,region.getBoundingClientRect())||(!card.querySelector('footer').contains(n)&&r.bottom>footer.top+1))issues.push('outside: '+n.textContent)
          for(const prev of texts){if(prev.n!==n&&Math.min(r.right,prev.r.right)-Math.max(r.left,prev.r.left)>2&&Math.min(r.bottom,prev.r.bottom)-Math.max(r.top,prev.r.top)>3)issues.push('overlap: '+n.textContent+' / '+prev.n.textContent)}
          texts.push({n,r})
        }
      }
      // Check the actual nested QR box, not merely the much larger enclosing rail.
      const box = card.querySelector('[data-card-qr-box]')
      const caption = box.querySelector('[data-card-qr-caption]')
      const guidance = box.querySelector('[data-card-qr-guidance]')
      const url = box.querySelector('[data-card-qr-url]')
      const textRects = element => {
        const range = card.ownerDocument.createRange()
        range.selectNodeContents(element)
        return [...range.getClientRects()].filter(r => r.width > 0 && r.height > 0)
      }
      const textBounds = element => {
        const rects = textRects(element)
        return { top: Math.min(...rects.map(r => r.top)), bottom: Math.max(...rects.map(r => r.bottom)) }
      }
      const boxBounds = box.getBoundingClientRect()
      const qr = box.querySelector('img[alt="Membership verification QR code"]')
      const capRects = textRects(caption)
      if (capRects.length !== 1) issues.push('QR caption must occupy exactly one line')
      if (!capRects.every(r => inside(r, boxBounds))) issues.push('QR caption outside nested box')
      if (!textRects(guidance).every(r => inside(r, boxBounds))) issues.push('QR guidance outside nested box')
      if (textBounds(guidance).top - textBounds(caption).bottom < 3) issues.push('QR caption/guidance clearance')
      if (boxBounds.bottom - textBounds(guidance).bottom < 8) issues.push('QR guidance bottom clearance')
      if (qr) {
        const r = qr.getBoundingClientRect(), size = card.dataset.cardSide === 'front' ? 170 : 160
        if (Math.abs(r.width - size) > 1 || Math.abs(r.height - size) > 1) issues.push('QR dimensions changed')
        if (textBounds(caption).top - r.bottom < 4) issues.push('QR image/caption clearance')
      }
      if (url) {
        if (textBounds(url).top - textBounds(guidance).bottom < 4) issues.push('QR guidance/URL clearance')
        if (!textRects(url).every(r => inside(r, boxBounds))) issues.push('QR URL outside nested box')
        const number = url.querySelector('[data-card-url-number]')
        if (!number || textRects(number).length !== 1 || !/^JAS-\d{4}-\d{4,10}$/.test(number.textContent.trim())) issues.push('Membership number must remain on one line')
      }
      if (card.dataset.cardSide === 'front') {
        const fields = [...card.querySelectorAll('[data-card-field]')]
        if (fields.length !== 6) issues.push('Expected six front fields')
        for (const field of fields) {
          const label = field.querySelector('[data-card-field-label]'), value = field.querySelector('[data-card-field-value]')
          if (!textRects(value).every(r => inside(r, field.getBoundingClientRect()))) issues.push('Field value exceeds reserved row: ' + field.dataset.cardField)
          if (textBounds(value).top - textBounds(label).bottom < 2) issues.push('Field label/value clearance: ' + field.dataset.cardField)
        }
        for (let i = 0; i < 4; i++) {
          const value = fields[i].querySelector('[data-card-field-value]')
          const next = fields[i + 2].querySelector('[data-card-field-label]')
          if (textBounds(next).top - textBounds(value).bottom < 6) issues.push('Insufficient clearance before ' + fields[i+2].dataset.cardField)
        }
      }
      return issues
      } finally { clone?.remove() }
    }, frozen);assert.deepEqual(issues,[],name+' layout')
  }
  for(const variant of ['short','long'])for(const side of ['front','back']){
    const name=variant+'-'+side
    const url=await page.evaluate(([s,v])=>window.renderInstitutional(s,v),[side,variant])
    await checkLayout(name)
    // Exercise the fallback metrics seen in exported images without changing the design.
    const originalFont = await page.locator('article').evaluate(card => {
      const original = card.style.fontFamily
      card.style.fontFamily = 'system-ui, sans-serif'
      return original
    })
    try { await checkLayout(name + ' fallback font') }
    finally { await page.locator('article').evaluate((card, font) => { card.style.fontFamily = font }, originalFont) }
    await checkLayout(name + ' restored font')
    await checkLayout(name + ' frozen-style fallback', true)
    const design = await page.locator('article').evaluate(card => ({ marker:card.dataset.cardDesign, header:getComputedStyle(card.querySelector('header')).backgroundImage, weight:getComputedStyle(card.querySelector('h2')).fontWeight, watermark:[...card.querySelectorAll('img')].some(img=>img.classList.contains('opacity-[0.04]')) }))
    assert.equal(design.marker,'jwas-jas-direct-v1.1'); assert.match(design.header,/gradient/); assert.equal(design.weight,'900'); assert.equal(design.watermark,true)
    const downloadPromise=page.waitForEvent('download');await page.evaluate(n=>window.exportInstitutional(n),name);const download=await downloadPromise
    assert.equal(download.suggestedFilename(),name+'.png')
    const bytes=await readFile(await download.path());const result=await page.evaluate(src=>window.inspectInstitutional(src),'data:image/png;base64,'+bytes.toString('base64'))
    assert.deepEqual(result,{width:3840,height:2421,results:[url,url]},name+' export/QR')
    if(process.env.CARD_PROOF_DIR)await download.saveAs(process.env.CARD_PROOF_DIR+'/'+name+'.png')
    console.log('PASS:',name,result)
  }
  for(const status of ['pending','rejected'])for(const side of ['front','back']){
    await page.evaluate(([s,t])=>window.renderInstitutional(s,'short',t),[side,status]);await checkLayout(status+'-'+side)
    await checkLayout(status+'-'+side+' frozen-style fallback', true)
    const card = page.locator('article')
    const expected = status === 'pending' ? 'Pending review' : 'Not approved'
    const normalize = value => value.replace(/\s+/g, ' ').trim().toLowerCase()
    const text = normalize(await card.innerText())
    const badge = card.locator('header').getByText(expected, { exact: true })
    assert.equal(await badge.count(), 1, status + '-' + side + ' badge count')
    assert(await badge.isVisible(), status + '-' + side + ' badge visibility')
    assert.equal(normalize(await badge.innerText()), normalize(expected))
    assert(!text.includes('approved member'), status + '-' + side + ' false approval')
    console.log('PASS:', status + '-' + side, 'status verification')
  }
  assert.deepEqual(errors,[],'browser page errors');console.log('PASS: CARD.2-r1.1 layout and QR browser verification')
}finally{await browser?.close();await server.close()}
