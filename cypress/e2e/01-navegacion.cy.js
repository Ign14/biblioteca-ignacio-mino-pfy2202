describe('Navegación y resumen', () => {
  it('muestra el resumen de la biblioteca (REST) y los géneros (GraphQL)', () => {
    cy.visitarApp('/')
    cy.contains('h1', 'Lecturas para Todos')
    cy.contains('30/120').should('be.visible')
    cy.contains('Títulos en la colección').prev().should('have.text', '46')
    cy.contains('Préstamos vencidos').prev().should('have.text', '9')
    cy.contains('Datos al 15 dic 2026')
    cy.contains('h2', 'Explorar por género').parent().find('a').should('have.length', 6)
  })

  it('recorre el sitio desde el menú principal', () => {
    cy.visitarApp('/')
    cy.get('nav[aria-label="Principal"]').contains('a', 'Usuarios').click()
    cy.location('hash').should('eq', '#/usuarios')
    cy.contains('h1', 'Usuarios')
    cy.get('nav[aria-label="Principal"]')
      .contains('a', 'Usuarios')
      .should('have.attr', 'aria-current', 'page')

    cy.get('nav[aria-label="Principal"]').contains('a', 'Libros').click()
    cy.contains('h1', 'Libros por género')

    cy.get('a[aria-label="Lecturas para Todos, inicio"]').click()
    cy.contains('30/120')
  })

  it('un género del inicio abre el catálogo filtrado', () => {
    cy.visitarApp('/')
    cy.contains('h2', 'Explorar por género').parent().contains('a', 'Poesía').click()
    cy.contains('h1', 'Poesía')
    cy.get('[data-cy=seccion-genero]').should('have.length', 1)
  })

  it('una ruta inexistente muestra la página 404 y permite volver', () => {
    cy.visitarApp('/no-existe')
    cy.contains('h1', 'Esta página no está en el catálogo')
    cy.contains('a', 'Volver al inicio').click()
    cy.contains('30/120')
  })
})
