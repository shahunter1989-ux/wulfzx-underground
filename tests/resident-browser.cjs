// Run with the same preview and Playwright setup as main-browser.cjs.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')

async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: { width: mobile ? 390 : 1440, height: 900 },
    isMobile: mobile, hasTouch: mobile,
  })
  page.on('pageerror', console.error)
  page.setDefaultTimeout(5000)
  await page.route(/^https?:/, route => new URL(route.request().url()).origin === 'http://127.0.0.1:5200'
    ? route.continue() : route.abort())
  await page.goto('http://127.0.0.1:5200/resident-registration/')
  const fixtures = await page.evaluate(() => {
    // Hold actual decode events until the test releases them.
    window.events = []
    window.Image = class extends Image {
      constructor() {
        super()
        for (const type of ['load', 'error']) {
          this.addEventListener(type, event => {
            if (!window.hold) return
            event.stopImmediatePropagation()
            const callback = this['on' + type]
            events.push(() => callback.call(this, event))
          })
        }
      }
    }
    const canvas = document.createElement('canvas')
    return ['red', 'blue'].map(color => {
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = color
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      return canvas.toDataURL().split(',')[1]
    })
  })
  const upload = i => page.setInputFiles('#photo', {
    name: 'test.png', mimeType: 'image/png', buffer: Buffer.from(fixtures[i] || 'AAAA', 'base64'),
  })
  async function verify(color, error = false) {
    await page.waitForFunction(({ color, error }) => {
      const card = document.querySelector('#card')
      const [r,g,b] = card.getContext('2d').getImageData(650,200,1,1).data
      const actual = r === 255 ? 'red' : b === 255 ? 'blue' : r === 200 && g === 201 ? 'empty' : null
      return actual === color && document.querySelector('#status').textContent === (error ? 'Cannot read image.' : '')
        && ['save','imageSave'].every(id => document.getElementById(id).disabled === (color === 'empty'))
    }, { color, error })
  }
  await page.fill('#name','Synthetic')
  await page.fill('#level','76')
  await upload(0)
  await verify('red')
  await upload(2)
  await verify('empty', true)
  await upload(1)
  await verify('blue')
  let src
  if (mobile) {
    await page.click('#imageSave')
    await page.waitForSelector('#imageDialog[open]')
    src = await page.getAttribute('#savePreview','src')
    await page.screenshot({path:'dist/mobile-save.png'})
    await page.click('#closeImage')
  } else {
    const downloading = page.waitForEvent('download', { timeout: 25000 })
    await page.click('#save')
    const download = await downloading
    assert.equal(download.suggestedFilename(),'WZXU76-Resident-ID.png')
    src = 'data:image/png;base64,' + await fs.readFile(await download.path(),'base64')
    await page.screenshot({path:'dist/desktop-card.png'})
  }
  assert.match(src,/^data:image\/png;base64,iVBOR/)
  assert.deepEqual(await page.evaluate(async src => {
    const image = new Image()
    image.src = src
    await image.decode()
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.drawImage(image,-650,-200)
    return [image.width,image.height,...ctx.getImageData(0,0,1,1).data]
  },src), [1518,830,0,0,255,255])

  async function delay(i) {
    await page.evaluate(() => { window.hold = true })
    await upload(i)
    await page.waitForFunction(() => events.length)
    await page.evaluate(() => { window.hold = false })
    await verify('empty')
  }
  const release = () => page.evaluate(() => events.shift()())
  for (const i of [0,2]) {
    await delay(i)
    await upload(1)
    await verify('blue')
    await release()
    await verify('blue')
  }
  await delay(0)
  await page.click('#reset')
  await release()
  await verify('empty')
  await upload(2)
  await verify('empty',true)
  await page.click('#reset')
  await verify('empty')
  await page.close()
  console.log(mobile ? 'Mobile Save Image OK' : 'Desktop download OK')
}

;(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL })
  try {
    for (const mobile of [false,true]) await check(browser,mobile)
  } finally {
    await browser.close()
  }
})()
