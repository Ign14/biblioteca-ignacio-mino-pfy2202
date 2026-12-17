describe('Diseño responsivo (teléfono)', () => {
  beforeEach(() => cy.viewport('iphone-x'))

  it('el menú cabe en pantalla y el nombre se oculta tras el logo', () => {
    cy.visitarApp('/')
    cy.get('nav[aria-label="Principal"]').should('be.visible')
    cy.contains('header span', 'Lecturas para Todos').should('not.be.visible')
    cy.document().its('documentElement.scrollWidth').should('be.lte', 375)
  })

  it('los préstamos se ven como tarjetas en vez de tabla', () => {
    cy.visitarApp('/usuarios/U02')
    cy.contains('h1', 'Matías Rojas')
    cy.get('table').should('not.be.visible')
    cy.get('ul[aria-label="Libros prestados"]').should('be.visible').find('li').should('have.length', 4)
  })

  it('los géneros se desplazan de lado y los libros van en una columna', () => {
    cy.visitarApp('/libros')
    cy.get('nav[aria-label="Filtrar por género"]').should('be.visible')
    cy.get('[data-cy=tarjeta-libro]').first().invoke('outerWidth').should('be.gt', 300)
    cy.document().its('documentElement.scrollWidth').should('be.lte', 375)
  })
})
