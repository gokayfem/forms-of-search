const { chromium } = require('playwright-core'),
  fs = require('fs'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: [
      '--disk-cache-size=1',
      '--autoplay-policy=no-user-gesture-required',
      '--enable-unsafe-swiftshader',
    ],
  })
  fs.mkdirSync('review', { recursive: true })
  try {
    const home = process.env.GALLERY || pathToFileURL(process.cwd() + '/dist/index.html').href
    const p = await b.newPage({ viewport: { width: 1328, height: 928 } })
    let errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 320))
    })
    await p.goto(home)
    assert.equal(await p.locator('article').count(), 10)
    await p.screenshot({ path: 'review/desktop.jpg' })
    await p.setViewportSize({ width: 391, height: 845 })
    await p.screenshot({ path: 'review/mobile.jpg' })
    await p.setViewportSize({ width: 976, height: 550 })
    for (const [css, duration] of [
      ['#all', 600],
      ['article .still', 60],
      ['#next', 60],
      ['#flight', 60],
    ]) {
      if (css !== '#next' && (await p.locator('dialog').isVisible())) await p.locator('#exit').click()
      await p.locator(css).first().click()
      await p.waitForFunction(
        (d) =>
          document.querySelector('video').duration === d &&
          document.querySelector('video').currentTime > 0.1,
        duration,
        { timeout: 32000 },
      )
      if (css === '#all') {
        await p.selectOption('#chapter', '7')
        await p.waitForFunction(() => document.querySelector('video').currentTime >= 420)
      }
      if (css !== '#flight') {
        if ((await p.locator('#notes').getAttribute('aria-pressed')) === 'false')
          await p.locator('#notes').click()
        await p.evaluate(() => {
          document.querySelector('video').currentTime = 9.9
        })
        await p.waitForFunction(
          () =>
            Array.from(document.querySelector('video').textTracks).some(
              (t) => t.mode === 'showing' && t.activeCues.length,
            ),
          null,
          { timeout: 20000 },
        )
      }
      console.log(
        'playing',
        css,
        await p.evaluate(() => [
          document.querySelector('video').videoWidth,
          ...Array.from(document.querySelector('video').textTracks, (t) => [
            t.label,
            t.mode,
            t.cues?.length,
          ]),
        ]),
      )
    }
    await p.locator('#exit').click()
    for (let j = 1; j <= 11; j++) {
      await p.goto(new URL('players/' + (j === 11 ? '1.html?longtake' : j + '.html'), home).href)
      await p.waitForFunction(() => document.querySelector('#music').duration === 60, undefined, {
        timeout: 22000,
      })
      await p.click('#play')
      await p.waitForFunction(() => document.querySelector('#music').currentTime > 0.15)
      await p.click('#play')
      await p.fill('#bar', '34')
      await p.keyboard.press('Shift+ArrowRight')
      const t = await p.evaluate(() => document.querySelector('#music').currentTime)
      assert(Math.abs(t - 34 - 1 / 48) < 0.002)
      await p.screenshot({ path: 'review/live' + j + '.jpg' })
      console.log(j, await p.title(), t)
    }
    assert.deepEqual(errors, [])
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
