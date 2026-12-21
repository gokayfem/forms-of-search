const { chromium } = require('playwright-core'),
  fs = require('fs'),
  { pathToFileURL } = require('url')
;(async () => {
  fs.mkdirSync('frames', { recursive: true })
  const b = await chromium.launch({
    channel: 'chrome',
    args: [
      '--disk-cache-size=1',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--autoplay-policy=no-user-gesture-required',
      '--enable-unsafe-swiftshader',
    ],
  })
  try {
    const width = +(process.env.WIDTH || 1920),
      height = Math.round((width * 9) / 32) * 2
    const spec = process.env.SNAPS,
      n = +(process.env.N || 2880)
    for (const id of process.argv.slice(2)) {
      const p = await b.newPage({ viewport: { width, height } })
      let err = ''
      p.on('pageerror', (e) => {
        err += e
        console.log(e.message.slice(0, 600))
      })
      p.on('console', (e) => {
        if (e.type() === 'error') err += e.text()
        console.log(e.text().slice(-1600))
      })
      const take = process.env.TAKE === '1' && id === '1'
      const out = 'frames/' + (take ? 'flight' : id) + '.h264'
      let fd
      if (!spec) {
        fd = fs.openSync(out, 'w')
        await p.exposeFunction('send', (s) => fs.writeSync(fd, Buffer.from(s, 'base64')))
      }
      const file =
        pathToFileURL(process.cwd() + '/dist/players/' + id + '.html').href +
        '?render&ss=' +
        (process.env.SS || 1) +
        (take ? '&longtake' : '')
      await p.goto(file)
      if (err) throw Error(err.slice(-1300))
      const start = Date.now()
      if (spec) {
        fs.mkdirSync('review/' + (take ? 'flight' : id), { recursive: true })
        for (const t of JSON.parse(spec)) {
          const jpg = await p.evaluate((t) => {
            draw(t)
            return document.querySelector('#scene').toDataURL('image/jpeg', 0.94).split(',')[1]
          }, t)
          if (err) throw Error(err.slice(-1600))
          fs.writeFileSync(
            'review/' +
              (take ? 'flight' : id) +
              '/' +
              String(Math.round(t * 100)).padStart(4, '0') +
              '.jpg',
            Buffer.from(jpg, 'base64'),
          )
        }
      } else {
        await p.evaluate(async (n) => {
          const config = {
            codec: innerWidth > 1920 ? 'avc1.640034' : 'avc1.64002a',
            width: innerWidth,
            height: innerHeight,
            bitrate: innerWidth > 1920 ? 71900000 : 26500000,
            framerate: 48,
            latencyMode: 'realtime',
            hardwareAcceleration: 'prefer-hardware',
            avc: { format: 'annexb' },
          }
          let q = await VideoEncoder.isConfigSupported(config)
          if (!q.supported) config.hardwareAcceleration = 'no-preference'
          let err,
            tail = Promise.resolve(),
            count = 0
          const enc = new VideoEncoder({
            output: (chunk) => {
              const x = new Uint8Array(chunk.byteLength)
              chunk.copyTo(x)
              let s = ''
              for (let j = 0; j < x.length; j += 24576)
                s += String.fromCharCode(...x.subarray(j, j + 24576))
              const b = btoa(s)
              tail = tail.then(() => send(b))
              count++
            },
            error: (e) => {
              err = e
            },
          })
          enc.configure(config)
          const time = performance.now()
          for (let k = 0; k < n; k++) {
            draw(k / 48)
            let frame = new VideoFrame(document.querySelector('#scene'), {
              timestamp: Math.round((1e6 * k) / 48),
              duration: 20833,
            })
            enc.encode(frame, { keyFrame: k % 72 === 0 })
            frame.close()
            if (err) throw err
            while (enc.encodeQueueSize > 5 && !err) await new Promise((r) => setTimeout(r, 1))
            if (k % 144 === 143) {
              await tail
              console.log(k + 1, (((k + 1) * 1e3) / (performance.now() - time)).toFixed(1) + ' fps')
            }
          }
          await enc.flush()
          await tail
          enc.close()
          if (count !== n) throw Error('loss ' + count + '/' + n)
        }, n)
        fs.closeSync(fd)
      }
      console.log('Finished', id, Date.now() - start)
      await p.close()
      if (err) throw Error(err.slice(-1300))
    }
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
