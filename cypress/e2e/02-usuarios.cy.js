describe('Lista de usuarios', () => {
  beforeEach(() => cy.visitarApp('/usuarios'))

  it('lista los usuarios con sus préstamos en curso', () => {
    cy.contains('12 usuarios')
    cy.get('[data-cy=tarjeta-usuario]').should('have.length', 12)
    cy.contains('[data-cy=tarjeta-usuario]', 'Camila Fuentes').within(() => {
      cy.contains('3 libros prestados')
      cy.contains('1 vencido')
      cy.get('ul[aria-label="Libros prestados a Camila Fuentes"] li').should('have.length', 3)
      cy.contains('Cien años de soledad')
    })
    cy.contains('[data-cy=tarjeta-usuario]', 'Joaquín Vargas').contains('Sin préstamos')
  })

  it('busca sin importar tildes ni mayúsculas', () => {
    cy.get('input[type=search]').type('ISIDORA')
    cy.contains('1 de 12 usuarios')
    cy.get('[data-cy=tarjeta-usuario]').should('have.length', 1).and('contain', 'Isidora Herrera')
    cy.get('input[type=search]').clear()
    cy.get('input[type=search]').type('muñoz')
    cy.get('[data-cy=tarjeta-usuario]').should('have.length', 1).and('contain', 'Benjamín Muñoz')
  })

  it('filtra por préstamos y limpia los filtros', () => {
    cy.get('select').select('Con préstamos vencidos')
    cy.contains('8 de 12 usuarios')
    cy.get('select').select('Con libros prestados')
    cy.contains('11 de 12 usuarios')
    cy.get('input[type=search]').type('zzz')
    cy.contains('Ningún usuario coincide con la búsqueda')
    cy.contains('button', 'Limpiar').click()
    cy.contains('12 usuarios')
    cy.get('select').should('have.value', 'todos')
  })
})
