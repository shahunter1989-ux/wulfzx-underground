// Run against a local production preview with Playwright available on NODE_PATH.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  page.setDefaultTimeout(5000)
  const go = path => page.goto('http://127.0.0.1:5200' + path, { waitUntil: 'domcontentloaded' })
  const shot = name => page.screenshot({ path: 'dist/' + name + width + '.png', fullPage: true })
  const topic = page.locator('select[name=topic]')
  let payload
  await page.route('**/*', async route => {
    const req = route.request()
    if (req.method() !== 'POST') return route.continue()
    if (new URL(req.url()).hostname !== 'formsubmit.co') return route.abort()
    payload = await new Response(req.postDataBuffer(), { headers: req.headers() }).formData()
    await route.fulfill({ json: { success: true } })
  })
  for (const path of ['/main/what-i-do/', '/main/']) {
    await go(path)
    const office = page.locator('#projects a[href="/office/"]')
    await office.first().waitFor()
    assert.equal(await office.count(), 1)
    const projects = await page.innerText('#projects')
    for (const name of ['Speed Test', 'Creator Studio', 'Card Skin Studio']) assert.ok(projects.includes(name), name)
    if (path.includes('what-i-do')) {
      assert.match(projects, /GTA VI News/i)
      await page.locator('#projects a[href*="gta-vi-countdown"]').first().evaluate(a => a.closest('article').scrollIntoView({behavior:'instant',block:'center'}))
      await page.screenshot({path:'dist/work'+width+'.png'})
      await page.locator('#future-projects-title').evaluate(h => h.scrollIntoView({behavior:'instant',block:'center'}))
      await page.screenshot({path:'dist/projects'+width+'.png'})
      await office.click()
      await page.getByRole('heading', {name:'WZXU Office',exact:true}).waitFor()
    }
  }
  console.log(width, 'projects and Office OK')
  for (const path of ['/main/', '/main/what-i-do/']) {
    for (const [label, query, expected] of [
      ['Discuss a website', '?topic=website', 'Business website'],
      ['Talk about your idea', '?topic=app', 'Business app inquiry'],
      ['Request artwork', '', 'AI project inquiry'],
    ]) {
      await go(path)
      await page.getByRole('link', { name: label }).click()
      await page.waitForURL('http://127.0.0.1:5200/main/contact/' + query)
      await checkSubmission(expected)
    }
  }

  async function checkSubmission(expected) {
    payload = undefined

    assert.equal(await topic.inputValue(), expected)
    if (expected === 'Business app inquiry') await shot('contact')
    await topic.selectOption('General message')
    assert.equal(await topic.inputValue(), 'General message')
    await topic.selectOption(expected)
    await page.fill('[name=name]', 'Local Test')
    await page.fill('[name=replyEmail]', 'local@example.invalid')
    await page.fill('[name=message]', 'Browser regression test for a synthetic inquiry.')
    await page.click('.contact-submit')
    await page.waitForSelector('.contact-status-sent')
    assert.equal(payload.get('topic'), expected)
    assert.equal(payload.get('_subject'), 'WULFZX Underground - ' + expected)
    assert.equal(await topic.inputValue(), 'AI project inquiry')
  }
  for (const query of ['', '?topic=invalid']) {
    await go('/main/contact/' + query)
    assert.equal(await topic.inputValue(), 'AI project inquiry')
  }
  console.log(width, 'mock contact OK')
  await go('/')
  const tiles = page.locator('.assembly-tile')
  for (const theme of ['win95','win31','winme','win8','win81','win10','win11','terminal','comic','win95']) {
    await page.selectOption('#hub-style',theme)
    if (theme === 'comic') {
      await page.locator('.assembly-dispatch + .assembly-boarding').evaluate(el => el.scrollIntoView({behavior:'instant',block:'center'}))
      await page.locator('.assembly-speed').evaluate(el => el.scrollIntoView({behavior:'instant',block:'center'}))
      assert.equal(await page.locator('.tool-shortcut').count(), 5)
      for (const href of ['/resident-registration/', '/gta-vi-boarding-pass/']) {
        assert.equal(await page.locator('a[href="' + href + '"]').count(), 1)
      }
      await page.locator('.assembly-resident img').evaluate(img => img.decode())
      await page.screenshot({path:'dist/tools'+width+'.png'})
    }
    if (theme !== 'comic') assert.match(await page.innerText('body'), /16 DESTINATIONS/)
    assert.equal(await tiles.count(), 16)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), theme)
  }
  await shot('hub')
  const targets = ['https://wzxu-pipboy-web.vercel.app/?mode=simulator','/main/','Apps & Tools','Gaming','Music & Creators','Fallout 76','https://x.com/Wzxupruh','https://www.tiktok.com/@wzxu.pro','/creator-studio/','/office/','/card-skin-studio/','/network-interface/','/resident-registration/','/play/','https://gta-vi-countdown-sable.vercel.app/','/gta-vi-boarding-pass/']
  for (const [i,target] of targets.entries()) {
    const tile = tiles.nth(i)
    assert.ok((await tile.innerText()).includes(String(i+1).padStart(2, '0')))
    if (i >= 2 && i <= 5) {
      await tile.click()
      const modal = page.locator('dialog[open]')
      assert.ok((await modal.innerText()).toLowerCase().includes(target.toLowerCase()),target)
      assert.ok(await modal.locator('a[href]').count())
      await page.keyboard.press('Escape')
    } else assert.equal(await tile.getAttribute('href'), target)
  }
  await page.locator('.assembly-boarding').click()
  await page.locator('canvas#ticket').waitFor()
  await page.getByText(/Driver Card Generator/i).first().waitFor()
  const text = (await page.innerText('body')).replace(/\s+/g, ' ')
  for (const title of ['Boarding Pass Generator', 'Vice City License Plate', 'Driver Card Generator']) {
    assert.ok(text.toLowerCase().includes(title.toLowerCase()))
  }
  console.log(width, 'hub OK')
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL })
  try {
    for (const width of [1440,390]) await check(browser,width)
  } finally {
    await browser.close()
  }
})()
