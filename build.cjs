const fs = require('fs'),
  bundle = require('esbuild').buildSync
fs.mkdirSync('dist/players', { recursive: true })
fs.cpSync('covers', 'dist/covers', { recursive: true })
fs.cpSync('src/lib', 'dist/credits', { recursive: true })
const media = require('./media.json')
const local = process.env.LOCAL_FILMS === '1'
const films = require('./titles.json')
if (local) {
  media.suite = 'Forms of Search.mp4'
  media.flight = 'Flight.mp4'
  films.forEach(([, , key], i) => {
    media[i + 1] = 'films/' + String(i + 1).padStart(2, '0') + '-' + key + '.mp4'
  })
} else {
  for (const id of ['suite', 'flight', ...films.map((_, i) => i + 1)]) {
    if (new URL(media[id]).protocol !== 'https:') throw Error('Invalid media URL for ' + id)
  }
}
for (const id of process.argv.slice(2).length
  ? process.argv.slice(2)
  : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
  const code = bundle({
    entryPoints: ['src/f' + id + '.js'],
    bundle: true,
    minify: true,
    write: false,
    loader: { '.glsl': 'text' },
    legalComments: 'inline',
  }).outputFiles[0].text
  const audio = 'audio/' + id + '.m4a'
  const html = fs
    .readFileSync('src/shell.html', 'utf8')
    .replace('SCORE', () =>
      fs.existsSync(audio) ? 'data:audio/mp4;base64,' + fs.readFileSync(audio).toString('base64') : '',
    )
    .replace(
      '<script>CODE</script>',
      () => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>',
    )
  fs.writeFileSync('dist/players/' + id + '.html', html)
}
const gallery = fs
  .readFileSync('src/index.html', 'utf8')
  .replace('__MEDIA__', () => JSON.stringify(media))
  .replace('__FILMS__', () => fs.readFileSync('titles.json', 'utf8'))
  .replace('__LESSONS__', () => fs.readFileSync('lessons.json', 'utf8'))
fs.writeFileSync('dist/index.html', gallery)
