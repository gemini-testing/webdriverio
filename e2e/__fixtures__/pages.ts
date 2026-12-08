import { once } from 'node:events'
import { readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

export async function startTestPages (onRequest?: (pathname: string) => void) {
    const root = new URL('./pages/', import.meta.url)
    const pages = new Map(readdirSync(root).filter(name => name.endsWith('.html')).map(name => [
        `/${name}`, readFileSync(new URL(name, root))
    ]))
    const server = createServer((req, res) => {
        const pathname = new URL(req.url!, 'http://localhost').pathname
        onRequest?.(pathname)
        const page = pages.get(pathname === '/' ? '/index.html' : pathname)
        if (!page) {
            res.writeHead(404).end()
            return
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page)
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    return {
        url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
        close: () => server[Symbol.asyncDispose]()
    }
}
