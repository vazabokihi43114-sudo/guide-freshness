import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
// @ts-ignore - shared JS module used by both Vite dev middleware and Netlify Functions
import { zhihuApiPlugin } from './server/vite-api-plugin.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), zhihuApiPlugin()],
  server: {
    // Allow temporary public demo tunnels (ngrok / cloudflared) during the hackathon.
    allowedHosts: ['.ngrok-free.dev', '.ngrok.app', '.ngrok.io', '.trycloudflare.com'],
  },
  preview: {
    allowedHosts: ['.ngrok-free.dev', '.ngrok.app', '.ngrok.io', '.trycloudflare.com'],
  },
})
