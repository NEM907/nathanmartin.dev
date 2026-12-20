import { test } from 'node:test'
// Local-only HTTP tests. The temporary score file is never deployed.
import { strict as assert } from 'node:assert'
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scoreboard } from '../server/scores.mjs'

test('Validate score submissions, checkpoint retries, ticket expiry and the persistent top ten', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'nem-score-test-'))
  const file = join(directory, 'scores.json')
  let now = 0
  const load = () => scoreboard(directory, () => now)
  let scores = load()
  const server = createServer((req, res) => scores(req, res, req.url))
  server.listen(0, '127.0.0.1')
  try {
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    const url = origin + '/api/scores'
    const read = async () => (await fetch(url)).json()
    const post = async (body, status = 200, path = '', headers = {}) => {
      const response = await fetch(url + path, {
        method: 'POST',
        headers: { origin, 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
      })
      assert.equal(response.status, status)
      return response.json()
    }
    const start = async () => (await post({}, 201, '/start')).ticket
    assert.deepEqual((await read()).rows, [])
    assert.equal((await read()).names[0], 'Anonymous')
    await post({}, 403, '/start', { origin: 'https://example.com' })
    await post({}, 415, '/start', { 'Content-Type': 'text/plain' })
    await post({ oversized: 'x'.repeat(513) }, 413)
    const run = { score: 8500, alias: 3, zone: 2, won: false, ticket: await start() }
    await post(run, 422)
    now += 61000
    await post({ ...run, score: 1000000 }, 422)
    await post({ ...run, score: 7843.9 }, 422)
    await post({ ...run, alias: 'My Name' }, 422)
    await post({ ...run, alias: 700 }, 422)
    await post({ ...run, zone: 1, won: true }, 422)
    const { rank, retry } = await post(run)
    assert.equal(rank, 1)
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), [{ score: 8500, alias: 3 }])
    await post(run, 410)
    await post({ ...run, ticket: retry }, 422)
    now += 39000
    await post({ ...run, ticket: retry, won: true, score: 12500 })
    assert.equal((await read()).rows.length, 2)
    for (let i = 0; i < 11; i++) {
      const ticket = await start()
      now += 62000
      await post({ ...run, alias: 0, score: 15000 + i, ticket })
    }
    scores = load()
    const stored = (await read()).rows
    assert.equal(stored.length, 10)
    assert.deepEqual(stored[0], { score: 15010, alias: 0 })
    assert.equal(stored[9].score, 15001)
    const ticket = await start()
    now += 7201000
    await post({ ...run, ticket }, 410)
    assert.deepEqual((await read()).rows, stored)
  } finally {
    server.close()
    try {
      unlinkSync(file)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    rmdirSync(directory)
  }
})
