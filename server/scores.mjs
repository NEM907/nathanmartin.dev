import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Only a nickname index and a score reach disk. The server owns all display text.
const colors = ['Cosmic', 'Fizzy', 'Turbo', 'Lucky', 'Pixel', 'Icy', 'Neon', 'Solar']
const bots = ['Badger', 'Bot', 'Comet', 'Falcon', 'Fox', 'Otter', 'Panda', 'Rover']
const names = ['Anonymous', ...colors.flatMap((color) => bots.map((bot) => color + ' ' + bot))]
const maxScore = [15000, 30000, 35000]
const earliestZone = [2, 14, 31]
const minScore = [1, 620, 1300]
const limit = 10
const lifetime = 2 * 60 * 60 * 1000

const valid = (entry) =>
  Number.isInteger(entry?.alias) &&
  !!names[entry.alias] &&
  Number.isInteger(entry.score) &&
  entry.score > 0 &&
  entry.score <= maxScore[2]

export function scoreboard(directory, now = Date.now) {
  const file = directory && join(directory, 'scores.json')
  let rows = []
  if (file) {
    mkdirSync(directory, { recursive: true, mode: 0o700 })
    try {
      rows = JSON.parse(readFileSync(file, 'utf8'))
        .filter(valid)
        .slice(0, limit)
        .map(({ alias, score }) => ({ alias, score }))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  // Short-lived one-use tickets discourage accidental duplicate submissions.
  // These sanity checks do not verify a full replay.
  const tickets = new Map()
  function issue(started) {
    const current = now()
    for (const [id, ticket] of tickets) {
      if (tickets.size < 2048 && current - ticket.issued < lifetime) break
      tickets.delete(id)
    }
    const id = randomUUID()
    tickets.set(id, { started, issued: current })
    return id
  }
  let windowStart = now(),
    requests = 0
  return async (req, res, path) => {
    const send = (status, body = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(body))
    }
    if (path === '/api/scores' && (req.method === 'GET' || req.method === 'HEAD'))
      return send(200, { names, rows })
    if (req.method !== 'POST') return send(405)
    const host = req.headers.host
    const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
    if (
      !(local || host === 'nathanmartin.dev' || host === 'www.nathanmartin.dev') ||
      req.headers.origin !== (local ? 'http://' : 'https://') + host ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return send(403)
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return send(415)
    if (now() - windowStart >= 60000) {
      windowStart = now()
      requests = 0
    }
    if (++requests > 240) return send(429)
    if (Number(req.headers['content-length']) > 512) return send(413)
    let data
    try {
      let size = 0
      const chunks = []
      for await (const chunk of req) {
        size += chunk.length
        if (size > 512) return send(413)
        chunks.push(chunk)
      }
      data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      return send(400)
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return send(400)
    if (path === '/api/scores/start') return send(201, { ticket: issue(now()) })

    const { ticket, alias, score, zone, won } = data
    const session = tickets.get(ticket)
    if (!session || now() - session.started > lifetime) return send(410)
    if (
      !valid(data) ||
      ![0, 1, 2].includes(zone) ||
      typeof won !== 'boolean' ||
      (won && zone !== 2) ||
      score > maxScore[zone] ||
      score < (won ? 4350 : minScore[zone])
    )
      return send(422)
    const elapsed = (now() - session.started) / 1000
    if (
      now() - session.issued < 2000 ||
      elapsed < Math.max(won ? 44 : earliestZone[zone], score / 850)
    )
      return send(422)
    const entry = { alias, score }
    const top = [...rows, entry].sort((a, b) => b.score - a.score).slice(0, limit)
    const rank = top.indexOf(entry) + 1
    if (rank && file) {
      // One small atomic write in the single server process, capped at ten rows.
      try {
        writeFileSync(file + '.tmp', JSON.stringify(top), { mode: 0o600 })
        renameSync(file + '.tmp', file)
      } catch {
        return send(503)
      }
    }
    rows = top
    tickets.delete(ticket)
    // A checkpoint retry retains the time spent clearing the earlier stages.
    const retry = zone > 0 && !won ? issue(session.started) : undefined
    send(200, { rows, rank, retry })
  }
}
