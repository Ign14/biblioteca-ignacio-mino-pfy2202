describe('Préstamos de un usuario', () => {
  it('muestra los libros prestados con título, autor, ISBN y fechas', () => {
    cy.visitarApp('/usuarios')
    cy.contains('[data-cy=tarjeta-usuario]', 'Matías Rojas').click()
    cy.location('hash').should('eq', '#/usuarios/U02')
    cy.contains('h1', 'Matías Rojas')
    cy.contains('Docente · matias.rojas@ejemplo.cl')

    cy.get('table')
      .first()
      .within(() => {
        cy.get('[data-cy=fila-prestamo]').should('have.length', 4)
        cy.get('[data-cy=fila-prestamo]')
          .first()
          .within(() => {
            cy.contains('Crónicas marcianas')
            cy.contains('Ray Bradbury')
            cy.contains(/978-956-\d{4}-\d{2}-\d/)
            cy.contains('8 dic 2026')
            cy.contains('22 dic 2026')
            cy.contains('Al día')
          })
        cy.contains('[data-cy=fila-prestamo]', 'Orgullo y prejuicio').contains('Vencido')
      })
    cy.contains('h2', 'Historial de préstamos').next().contains('Fahrenheit 451')
  })

  it('al volver se conservan la búsqueda y el filtro (estado en Redux)', () => {
    cy.visitarApp('/usuarios')
    cy.get('input[type=search]').type('soto')
    cy.contains('[data-cy=tarjeta-usuario]', 'Valentina Soto').click()
    cy.contains('h1', 'Valentina Soto')
    cy.contains('a', 'Volver a usuarios').click()
    cy.get('input[type=search]').should('have.value', 'soto')
    cy.contains('1 de 12 usuarios')
  })

  it('un usuario sin préstamos lo indica', () => {
    cy.visitarApp('/usuarios/U12')
    cy.contains('h1', 'Joaquín Vargas')
    cy.contains('No tiene libros prestados')
  })

  it('un código de usuario inexistente muestra un aviso', () => {
    cy.visitarApp('/usuarios/U99')
    cy.get('[role=alert]').should('contain', 'No existe un usuario con el código U99.')
    cy.contains('a', 'Ver todos los usuarios').click()
    cy.contains('12 usuarios')
  })
})
