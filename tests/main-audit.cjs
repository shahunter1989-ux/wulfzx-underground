// Run against the local production preview with Playwright on NODE_PATH.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const origin = 'http://127.0.0.1:5200'

async function check(browser, width) {
  const mobile = width === 390
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 900 },
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
  })
  const go = path => page.goto(origin + path, { waitUntil: 'domcontentloaded' })
  const shot = name => page.screenshot({ path: 'dist/' + name + '.png' })
  const posts = []
  let response
  await page.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === 'GET' && url.origin === origin) return route.continue()
    if (request.method() !== 'POST' || url.hostname !== 'formsubmit.co') return route.abort()
    const body = await new Response(request.postDataBuffer(), { headers: request.headers() }).formData()
    posts.push(body)
    await route.fulfill(await response)
  })

  for (const path of ['/main/', '/main/contact/', '/main/what-i-do/', '/main/what-i-do/#services']) {
    await go(path)
    if (!path.includes('#')) {
      if (mobile) await page.click('.wf-menu')
      await page.click('#wf-nav a[href$="#services"]')
    }
    await page.waitForURL(origin + '/main/what-i-do/#services')
    await page.waitForFunction(() => {
      const rect = document.querySelector('#services h2')?.getBoundingClientRect()
      return rect && rect.top >= 0 && rect.top < 200 && rect.bottom <= innerHeight
    }, null, { timeout: 5000 })
    await page.waitForLoadState('load')
    await page.evaluate(() => document.fonts.ready)
    const heading = await page.locator('#services h2').boundingBox()
    assert.ok(heading.y >= 0 && heading.y < 200, path + ' ' + heading.y)
    if (path === '/main/') await shot('services-' + width)
  }
  console.log(width, 'Services navigation OK')

  for (const [query, topic] of [['', 'General message'], ['?topic=art', 'AI project inquiry'], ['?topic=website', 'Business website']]) {
    await go('/main/contact/' + query)
    assert.equal(await page.locator('#contact-form select').inputValue(), topic)
  }
  if (mobile) {
    await page.click('.wf-menu')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.wf-menu').getAttribute('aria-expanded'), 'false')
    assert.ok(await page.locator('.wf-menu').evaluate(button => button === document.activeElement))
  }
  await go('/main/contact/?topic=app')
  const name = page.locator('[name=name]')
  const message = page.locator('[name=message]')
  const submit = page.locator('.contact-submit')
  await page.fill('[name=replyEmail]', 'test@example.invalid')
  await name.fill('   ')
  await message.fill('   ')
  for (const [field, value] of [[name, 'Local Test'], [message, 'Synthetic message']]) {
    await submit.click()
    assert.ok(await field.evaluate(el => el.validity.customError && el === document.activeElement))
    assert.equal(posts.length, 0)
    await field.fill(value)
  }

  const replies = [
    { status: 503, json: { success: false } },
    { status: 200, json: { success: 'false' } },
    { status: 200, json: { success: false } },
    { status: 200, body: 'invalid JSON' },
    { status: 200, json: { success: 'true' } },
  ]
  for (const reply of replies) {
    const rejected = reply.json?.success !== 'true'
    const pending = Promise.withResolvers()
    response = pending.promise
    const request = page.waitForRequest(req => req.method() === 'POST')
    await submit.click()
    await request
    const controls = page.locator('#contact-form :is(input,textarea,select,button)')
    try {
      assert.equal(await controls.count(), 5)
      assert.ok(await controls.evaluateAll(fields => fields.every(el => el.disabled)))
      await page.keyboard.type('Unsent edit')
      assert.equal(await message.inputValue(), 'Synthetic message')
    } finally {
      pending.resolve(reply)
    }
    await page.waitForSelector(rejected ? '.contact-status-error' : '.contact-status-sent')
    assert.ok(await controls.evaluateAll(fields => fields.every(el => !el.disabled)))
    assert.equal(await message.inputValue(), rejected ? 'Synthetic message' : '')
    assert.equal(await name.inputValue(), rejected ? 'Local Test' : '')
    assert.equal(posts.at(-1).get('message'), 'Synthetic message')
    assert.equal(posts.at(-1).get('topic'), 'Business app inquiry')
  }
  assert.equal(posts.length, replies.length)
  console.log(width, 'validation, pending lock, failed send and retry OK')

  await go('/main/wasteland-companion-guide/')
  await page.waitForSelector('.wf-vault')
  await page.evaluate(() => document.fonts.ready)
  for (const size of mobile ? [390, 760, 761, 768, 812, 844, 900, 901] : [1440, 1024, 768]) {
    await page.setViewportSize({ width: size, height: mobile ? (size === 390 ? 844 : 390) : 900 })
    const links = page.locator('.wf-tool-links a')
    assert.equal(await links.count(), 2)
    for (const link of await links.all()) {
      const box = await link.boundingBox()
      assert.ok(box.width > 0 && box.x >= 0 && box.x + box.width <= size, size + ' ' + JSON.stringify(box))
      await link.click({ trial: true })
    }
    if (size === 812 || (!mobile && size === 768)) await shot('guide-' + size)
  }
  console.log(width, 'guide header OK')
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL })
  try {
    for (const width of [1440, 390]) await check(browser, width)
  } finally {
    await browser.close()
  }
})()
