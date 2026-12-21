import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'

const root = resolve(process.argv[2] ?? '.output/public')
const port = Number(process.argv[3] ?? process.env.PORT ?? 4173)
const host = process.env.HOST ?? '127.0.0.1'

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
}

const rootPrefix = root.endsWith(sep) ? root : `${root}${sep}`

function resolveFile(pathname) {
  const candidate = resolve(join(root, normalize(pathname)))
  if (candidate !== root && !candidate.startsWith(rootPrefix)) {
    return null
  }

  if (existsSync(candidate)) {
    const stats = statSync(candidate)
    if (stats.isFile()) return candidate
    if (stats.isDirectory()) {
      const indexFile = join(candidate, 'index.html')
      if (existsSync(indexFile) && statSync(indexFile).isFile()) return indexFile
    }
  }

  if (!pathname.includes('.') || pathname.endsWith('/')) {
    const fallback = join(root, 'index.html')
    if (existsSync(fallback)) return fallback
  }

  return null
}

const server = createServer((request, response) => {
  try {
    const requestUrl = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`)
    const pathname = decodeURIComponent(requestUrl.pathname)
    const filePath = resolveFile(pathname)

    if (!filePath) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      response.end('Not found')
      return
    }

    const stats = statSync(filePath)
    const extension = extname(filePath).toLowerCase()
    response.writeHead(200, {
      'Content-Type': mimeTypes[extension] ?? 'application/octet-stream',
      'Content-Length': stats.size,
      'Cache-Control': extension === '.html' ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    })

    if (request.method === 'HEAD') {
      response.end()
      return
    }

    createReadStream(filePath).pipe(response)
  }
  catch {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('Internal server error')
  }
})

server.listen(port, host, () => {
  console.log(`Static preview: http://${host}:${port} (${root})`)
})
