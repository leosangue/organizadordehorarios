import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import handler from './api/agenda.js'

function api(server) {
  server.middlewares.use('/api/agenda', async (req, res) => {
    try {
      let data = ''
      for await (const chunk of req) {
        data += chunk
        if (data.length > 10000) throw new Error()
      }
      req.body = JSON.parse(data || '{}')
      await handler(req, res)
    } catch {
      res.writeHead(400).end()
    }
  })
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['DATABASE_URL', 'POSTGRES_URL'])
  Object.assign(process.env, env)
  return { plugins: [react(), { name: 'agenda', configureServer: api, configurePreviewServer: api }] }
})
