import { relative, join } from 'node:path'
import { createHash } from 'node:crypto'
import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const dir = 'dist/build/h5'
cpSync('pwa', dir, { recursive: true })
const index = dir + '/index.html'
const html = readFileSync(index, 'utf8')
if (!html.includes('</head>')) throw new Error('Missing H5 head')
writeFileSync(index, html.replace('</head>', `  <link rel="icon" href="./icon-192.png">
    <link rel="manifest" href="./manifest.webmanifest">
    <link rel="apple-touch-icon" href="./icon-180.png">
    <meta name="theme-color" content="#14100c">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="圣杯">
    <script>
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(error => console.error('离线功能注册失败', error))
      }
    </script>
  </head>`))

// Include lazy routes and local artwork/audio, even before the first visit to a route.
const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative(dir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .filter(file => file !== 'sw.js')
  .sort()
const worker = readFileSync('scripts/worker.js', 'utf8')
const hash = createHash('sha256').update(worker)
for (const file of files) hash.update(file).update(readFileSync(dir + '/' + file))
writeFileSync(dir + '/sw.js', worker.replace('__VERSION__', hash.digest('hex'))
  .replace('__FILES__', JSON.stringify(files)))
