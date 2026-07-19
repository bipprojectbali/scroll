import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Host & port dev/preview dibaca dari env (bukan hardcode). Lihat .env.example.
// Default aman: localhost:5173 jika env tidak diset.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const host = env.HOST || 'localhost'
  const port = Number(env.PORT) || 5173

  return {
    plugins: [react()],
    server: { host, port },
    preview: { host, port },
  }
})
