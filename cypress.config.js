import { defineConfig } from 'cypress'
import coberturaCypress from '@cypress/code-coverage/task.js'

export default defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:4173', // IPv4 explícito: en GitHub Actions «localhost» puede resolver a IPv6
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    defaultCommandTimeout: 8000,
    // Recoge la cobertura del build instrumentado (npm run e2e:cobertura) y genera el reporte con nyc.
    setupNodeEvents(on, config) {
      coberturaCypress(on, config)
      return config
    },
  },
})
