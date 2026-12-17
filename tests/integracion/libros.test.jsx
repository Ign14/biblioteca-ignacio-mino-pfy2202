import { screen, within } from '@testing-library/react'
import { graphql, HttpResponse } from 'msw'
import { server } from '../../src/mocks/server.js'
import { renderApp } from '../utils.jsx'

const seccion = (nombre) => screen.getByRole('region', { name: nombre })

describe('libros por género (GraphQL)', () => {
  test('sin filtro muestra una sección por género, con un máximo de 10 libros cada una', async () => {
    renderApp('/libros')
    expect(await screen.findByRole('region', { name: 'Novela' })).toBeInTheDocument()
    expect(screen.getAllByRole('region')).toHaveLength(6)
    expect(within(seccion('Novela')).getAllByRole('article')).toHaveLength(10)
    expect(seccion('Novela')).toHaveTextContent('Mostrando 10 de 13 libros')
    expect(within(seccion('Poesía')).getAllByRole('article')).toHaveLength(5)
  })

  test('filtrar por género muestra solo ese género y marca el filtro', async () => {
    const { user } = renderApp('/libros')
    const filtro = await screen.findByRole('navigation', { name: 'Filtrar por género' })
    await user.click(within(filtro).getByRole('link', { name: /Misterio/ }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Misterio' })).toBeInTheDocument()
    expect(await screen.findByRole('region', { name: 'Misterio' })).toBeInTheDocument()
    expect(screen.getAllByRole('region')).toHaveLength(1)
    expect(within(filtro).getByRole('link', { name: /Misterio/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('article')).toHaveLength(7)
  })

  test('cada libro indica copias, detalles y quién tiene las copias prestadas', async () => {
    renderApp('/libros?genero=Novela')
    const libro = await screen.findByRole('article', { name: 'Cien años de soledad' })
    expect(libro).toHaveTextContent('Gabriel García Márquez · 1967')
    expect(libro).toHaveTextContent(/ISBN 978-956-\d{4}-\d{2}-\d/)
    expect(libro).toHaveTextContent('3 prestadas')
    expect(libro).toHaveTextContent('Sin copias disponibles')
    expect(
      within(libro)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Camila Fuentes', 'Valentina Soto', 'Fernanda Morales'])
    expect(screen.getByRole('article', { name: 'Crimen y castigo' })).toHaveTextContent(
      'Ninguna copia prestada.',
    )
  })

  test('desde un libro se llega a los préstamos del usuario', async () => {
    const { user } = renderApp('/libros?genero=Novela')
    const libro = await screen.findByRole('article', { name: 'Cien años de soledad' })
    await user.click(within(libro).getByRole('link', { name: 'Valentina Soto' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Valentina Soto' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Libros prestados' })).toHaveTextContent('Cien años de soledad')
  })

  test('un género inexistente en la URL muestra un aviso', async () => {
    const { user } = renderApp('/libros?genero=Terror')
    expect(await screen.findByRole('alert')).toHaveTextContent('No existe el género «Terror»')
    await user.click(screen.getByRole('link', { name: 'Ver todos los géneros' }))
    expect(await screen.findByRole('region', { name: 'Fantasía' })).toBeInTheDocument()
  })

  test('si falla el catálogo o los géneros se puede reintentar', async () => {
    server.use(
      graphql.query(
        'Catalogo',
        () => HttpResponse.json({ errors: [{ message: 'Servicio GraphQL caído' }] }),
        {
          once: true,
        },
      ),
      graphql.query('Generos', () => HttpResponse.json({ errors: [{ message: 'Sin géneros' }] }), {
        once: true,
      }),
    )
    const { user } = renderApp('/libros')
    expect(await screen.findByText('Servicio GraphQL caído')).toBeInTheDocument()
    expect(screen.getByText('Sin géneros')).toBeInTheDocument()
    for (const boton of screen.getAllByRole('button', { name: 'Reintentar' })) await user.click(boton)
    expect(await screen.findByRole('region', { name: 'Historia y ensayo' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Filtrar por género' })).toBeInTheDocument()
  })
})
