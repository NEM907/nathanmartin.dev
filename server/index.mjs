import { createPortfolioServer } from './app.mjs'

const port = Number(process.env.PORT || 4178)
const host = process.env.BIND || '127.0.0.1'
const server = await createPortfolioServer({ scoreDirectory: process.env.SCORE_DIR })

server.listen(port, host, () =>
  console.log('Portfolio listening at http://' + host + ':' + server.address().port),
)
process.once('SIGINT', () => server.close())
process.once('SIGTERM', () => server.close())
