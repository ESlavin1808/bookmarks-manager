import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import type { Connect } from 'vite'

const DATA_FILE = path.resolve(__dirname, 'data.json')

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ bookmarks: [], categories: [] }), 'utf-8')
  }
}

function apiHandler(req: Connect.IncomingMessage, res: Connect.ServerResponse) {
  ensureDataFile()

  if (req.method === 'GET') {
    try {
      const data = fs.readFileSync(DATA_FILE, 'utf-8')
      res.setHeader('Content-Type', 'application/json')
      res.end(data)
    } catch {
      res.statusCode = 500
      res.end(JSON.stringify({ error: 'read error' }))
    }
    return
  }

  if (req.method === 'POST') {
    let body = ''
    req.on('data', (chunk: string) => body += chunk)
    req.on('end', () => {
      try {
        fs.writeFileSync(DATA_FILE, body, 'utf-8')
        res.end(JSON.stringify({ ok: true }))
      } catch {
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'write error' }))
      }
    })
    return
  }

  res.statusCode = 405
  res.end(JSON.stringify({ error: 'method not allowed' }))
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'data-api',
      configureServer(server) {
        server.middlewares.use('/api/data', apiHandler)
      },
    },
  ],
})
