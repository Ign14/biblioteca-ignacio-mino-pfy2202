import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import istanbul from 'vite-plugin-istanbul'

// Con VITE_COBERTURA=true (npm run e2e:cobertura) el build se instrumenta con Istanbul
// para medir qué parte del código recorren las pruebas de Cypress.
const medirCobertura = process.env.VITE_COBERTURA === 'true'

// base relativa: el mismo build funciona en GitHub Pages (subcarpeta) y en local.
export default defineConfig({
  base: './',
  build: { sourcemap: medirCobertura },
  plugins: [
    react(),
    tailwindcss(),
    medirCobertura &&
      istanbul({
        include: 'src/*',
        exclude: ['node_modules', 'src/mocks/*', 'src/main.jsx', '**/*.test.*'],
        extension: ['.js', '.jsx'],
        forceBuildInstrument: true,
      }),
  ],
})
