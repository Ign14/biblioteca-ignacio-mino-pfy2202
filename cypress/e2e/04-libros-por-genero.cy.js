describe('Libros por género', () => {
  it('sin filtro muestra cada género con un máximo de 10 libros', () => {
    cy.visitarApp('/libros')
    cy.get('[data-cy=seccion-genero]').should('have.length', 6)
    cy.get('[data-cy=seccion-genero]').each(($s) => {
      cy.wrap($s).find('[data-cy=tarjeta-libro]').its('length').should('be.lte', 10)
    })
    cy.contains('[data-cy=seccion-genero]', 'Novela').within(() => {
      cy.contains('Mostrando 10 de 13 libros')
      cy.get('[data-cy=tarjeta-libro]').should('have.length', 10)
    })
  })

  it('filtra por género literario y lo deja en la URL', () => {
    cy.visitarApp('/libros')
    cy.get('nav[aria-label="Filtrar por género"]').contains('a', 'Fantasía').click()
    cy.location('hash').should('eq', '#/libros?genero=Fantas%C3%ADa')
    cy.contains('h1', 'Fantasía')
    cy.get('[data-cy=seccion-genero]').should('have.length', 1)
    cy.get('[data-cy=tarjeta-libro]').should('have.length', 8)
    cy.get('nav[aria-label="Filtrar por género"]')
      .contains('a', 'Fantasía')
      .should('have.attr', 'aria-current', 'page')

    cy.get('nav[aria-label="Filtrar por género"]').contains('a', 'Todos los géneros').click()
    cy.get('[data-cy=seccion-genero]').should('have.length', 6)
  })

  it('cada libro muestra copias prestadas y disponibles, detalles y usuarios', () => {
    cy.visitarApp('/libros?genero=Novela')
    cy.contains('[data-cy=tarjeta-libro]', 'Cien años de soledad').within(() => {
      cy.contains('Gabriel García Márquez · 1967')
      cy.contains(/ISBN 978-956-\d{4}-\d{2}-\d/)
      cy.contains('3 prestadas')
      cy.contains('Sin copias disponibles')
      cy.get('a').should('have.length', 3)
    })
    cy.contains('[data-cy=tarjeta-libro]', 'Crimen y castigo').within(() => {
      cy.contains('0 prestadas')
      cy.contains('2 disponibles')
      cy.contains('Ninguna copia prestada.')
    })
  })

  it('desde un libro se abre el usuario que tiene la copia', () => {
    cy.visitarApp('/libros?genero=Novela')
    cy.contains('[data-cy=tarjeta-libro]', 'Cien años de soledad').contains('a', 'Fernanda Morales').click()
    cy.contains('h1', 'Fernanda Morales')
    cy.get('table').first().contains('Cien años de soledad')
  })

  it('un género inexistente muestra un aviso', () => {
    cy.visitarApp('/libros?genero=Terror')
    cy.get('[role=alert]').should('contain', 'No existe el género «Terror»')
    cy.contains('a', 'Ver todos los géneros').click()
    cy.get('[data-cy=seccion-genero]').should('have.length', 6)
  })
})
