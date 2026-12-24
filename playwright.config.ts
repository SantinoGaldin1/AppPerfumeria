// Pruebas de punta a punta: la app compilada, usada como la usaría una persona, en modo
// demo (no toca la base ni gasta IA). Usa el navegador ya instalado: no descarga ninguno.
import { defineConfig } from '@playwright/test'

const PORT = 4199

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: process.env.CI ? 'chrome' : 'msedge',
    viewport: { width: 390, height: 763 },
    serviceWorkers: 'block',
  },
  webServer: {
    command: `npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
    // Datos falsos: en la demo ningún pedido sale del navegador
    env: {
      VITE_SUPABASE_URL: 'https://demo.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo',
      VITE_TURNSTILE_SITE_KEY: '',
    },
  },
})
