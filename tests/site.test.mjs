import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { after, before, test } from 'node:test'
import { createPortfolioServer } from '../server/app.mjs'

// Every test runs against a temporary local port with an empty in-memory leaderboard.
const projects = JSON.parse(readFileSync('src/projects.json', 'utf8'))
let server
let base
let home
before(async () => {
  server = await createPortfolioServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  base = 'http://127.0.0.1:' + server.address().port
  home = await (await fetch(base + '/')).text()
})
after(() => server?.close())

test('View source opens the portfolio repository separately from the GitHub profile', () => {
  assert.ok(home.includes('href="https://github.com/NEM907"'))
  assert.match(
    home,
    /<a\s+href="https:\/\/github\.com\/NEM907\/nathanmartin\.dev"[^>]*target="_blank"[^>]*>\s*View source /,
  )
})

test('The homepage renders every project and links to the public résumé', () => {
  assert.equal(home, readFileSync('dist/index.html', 'utf8'))
  assert.equal((home.match(/<article class="card"/g) || []).length, projects.length - 1)
  assert.ok(home.includes('id="emberfall"') && home.includes('remote work and relocation'))
  assert.ok(home.includes('href="mailto:me@nathanmartin.dev"'))
  assert.ok(home.includes('id="copy-mail"'))
  assert.equal(home.split('href="https://nathanmartin.dev/nathan-martin-resume.pdf"').length - 1, 2)
  assert.doesNotMatch(home, /\{\{|@gmail|localhost|127\.0\.0\.1|[\u2014]/)
  const documentOnly = home.replace(/<template>[\s\S]*?<\/template>/g, '')
  const ids = Array.from(documentOnly.matchAll(/\sid="([^"]+)"/g), (match) => match[1])
  assert.equal(new Set(ids).size, ids.length, 'IDs must be unique outside inert templates')
  for (const [, icon] of home.matchAll(/<use\s+href="#([^"]+)"/g))
    assert.ok(ids.includes(icon), 'Missing SVG definition ' + icon)
})

test('All project routes have matching links, metadata and sitemap entries', async () => {
  const sitemap = await (await fetch(base + '/sitemap.xml')).text()
  for (const project of projects) {
    const path = '/projects/' + project.slug + '/'
    const canonical = 'https://nathanmartin.dev' + path
    assert.ok(home.includes('href="' + path + '"'))
    const response = await fetch(base + path)
    assert.equal(response.status, 200, path)
    const body = await response.text()
    assert.ok(body.includes('<title>' + project.name + ' · Nathan Martin</title>'))
    assert.ok(body.includes('rel="canonical" href="' + canonical + '"'))
    assert.ok(body.includes('property="og:url" content="' + canonical + '"'))
    assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'))
    assert.equal(await (await fetch(base + path.slice(0, -1))).text(), body)
    if (project.slug === 'emberfall') {
      assert.ok(
        body.includes(
          'property="og:image" content="https://nathanmartin.dev/art/emberfall/camp.jpg"',
        ),
      )
      assert.ok(body.includes('class="ef-trip"') && body.includes('class="ef-viewer"'))
      for (const name of ['night', 'map', 'skills', 'camp'])
        assert.ok(body.includes('/art/emberfall/' + name + '.jpg'))
    }
  }
})

test('Every linked asset resolves and all scripts and styles use content hashes', async () => {
  const publicFiles = new Set()
  for (const entry of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name === '.generated') continue
    const file = join(entry.parentPath, entry.name)
    const url = '/' + relative('dist', file).split(sep).join('/')
    publicFiles.add(url)
    const bytes = readFileSync(file)
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 10)
    const versioned = /\.(js|css)$/.test(url)
    const resource = versioned ? url + '?v=' + version : url
    if (versioned) assert.ok(home.includes('"' + resource + '"'), url)
    const response = await fetch(base + resource)
    assert.equal(response.status, 200, url)
    if (url.endsWith('.jpg')) assert.equal(response.headers.get('content-type'), 'image/jpeg')
    assert.ok(bytes.equals(Buffer.from(await response.arrayBuffer())), url)
  }
  for (const [, url] of home.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
    const target = url.split('?')[0].replace(/\/$/, '/index.html')
    assert.ok(publicFiles.has(target), target)
  }
})

test('Score and health endpoints work independently of the public assets', async () => {
  const board = await (await fetch(base + '/api/scores')).json()
  assert.deepEqual(board.rows, [])
  assert.equal(board.names[0], 'Anonymous')
  assert.equal(await (await fetch(base + '/healthz')).text(), 'ok')
  const ticket = await fetch(base + '/api/scores/start', {
    method: 'POST',
    headers: { Origin: base, 'Content-Type': 'application/json' },
    body: '{}',
  })
  assert.equal(ticket.status, 201)
  assert.equal(typeof (await ticket.json()).ticket, 'string')
})

test('The server keeps source files and score data outside the site and supports conditional GET', async () => {
  for (const path of [
    '/.generated',
    '/server/app.mjs',
    '/src/site.ts',
    '/scores.json',
    '/.env',
    '/README.md',
    '/package.json',
    '/nathan-martin-resume.pdf',
    '/missing.html',
  ]) {
    assert.equal((await fetch(base + path)).status, 404, path)
  }
  assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405)
  const head = await fetch(base + '/', { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  const etag = head.headers.get('ETag')
  assert.ok(etag)
  assert.equal((await fetch(base + '/', { headers: { 'If-None-Match': etag } })).status, 304)
})
