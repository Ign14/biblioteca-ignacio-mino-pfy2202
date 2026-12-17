// Comandos compartidos por las pruebas E2E.
import '@cypress/code-coverage/support'

/**
 * Visita una ruta de la app (HashRouter) y espera a que el backend mock (MSW)
 * esté activo: la app solo se renderiza después de iniciar el Service Worker.
 */
Cypress.Commands.add('visitarApp', (ruta = '/') => {
  cy.visit(`/#${ruta}`)
  cy.get('main#contenido', { timeout: 15000 }).should('be.visible')
})
