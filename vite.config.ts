import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Same host as Next.js: use subpath, e.g. VITE_BASE=/wallet/ then Nginx location /wallet/
// Leave default / for subdomain-only or local dev.
const base = process.env.VITE_BASE ?? '/'

// https://vitejs.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
  server: {
    // VPS: always bind 0.0.0.0; fixed port so firewall (5173) matches Vite
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: true,
  },
})












