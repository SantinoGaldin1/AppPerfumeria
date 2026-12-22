import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite: servidor de desarrollo y build. El plugin agrega soporte para React.
// Documentación: https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
