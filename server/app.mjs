import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { scoreboard } from './scores.mjs'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const contentTypes = new Map(
  Object.entries({
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
  }),
)

// Snapshot only the built site. A request URL is always a map key, never a disk path.
async function loadAssets() {
  const files = new Map()
  for (const item of await readdir(root, { recursive: true, withFileTypes: true })) {
    const type = contentTypes.get(extname(item.name))
    if (!item.isFile() || !type) continue
    const file = join(item.parentPath, item.name)
    const body = await readFile(file)
    const tag = '"' + createHash('sha256').update(body).digest('hex') + '"'
    const url = '/' + relative(root, file).split(sep).join('/')
    files.set(url, { body, type, tag })
  }
  if (!files.has('/index.html')) throw Error('Run npm run build before starting the server.')
  files.set('/', files.get('/index.html'))
  return files
}

function servePage(files, req, res, path) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  if (path === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end('ok')
    return
  }
  const project = /^\/projects\/([a-z0-9-]+)\/?$/.exec(path)
  const page = project ? '/projects/' + project[1] + '/index.html' : path
  const file = files.get(page)
  if (!file) {
    res
      .writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      .end(
        '<!doctype html><title>404 | Nem</title><h1>404. The robot took a wrong turn.</h1><a href="/">Back to Nem’s portfolio</a>',
      )
    return
  }
  res.setHeader(
    'Cache-Control',
    path.startsWith('/fonts/')
      ? 'public, max-age=604800'
      : 'public, max-age=0, must-revalidate, no-transform',
  )
  res.setHeader('ETag', file.tag)
  if (req.headers['if-none-match'] === file.tag) {
    res.writeHead(304).end()
    return
  }
  res
    .writeHead(200, { 'Content-Type': file.type, 'Content-Length': file.body.length })
    .end(file.body)
}

export async function createPortfolioServer({ scoreDirectory } = {}) {
  const files = await loadAssets()
  const scores = scoreboard(scoreDirectory)
  return createServer((req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'self'",
    )
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    const path = req.url.split('?')[0]
    if (path === '/api/scores' || path === '/api/scores/start') {
      scores(req, res, path).catch(() => {
        if (!res.headersSent) res.writeHead(500)
        res.end()
      })
      return
    }
    servePage(files, req, res, path)
  })
}
