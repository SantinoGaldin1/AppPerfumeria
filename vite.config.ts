import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite: servidor de desarrollo y build. El plugin agrega soporte para React.
// Documentación: https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Las librerías van en archivos propios: el celular los baja a la vez y los
        // conserva entre versiones, porque no cambian cuando cambia la app
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/](zod|lucide-react)[\\/]/ },
          ],
        },
      },
    },
  },
})
