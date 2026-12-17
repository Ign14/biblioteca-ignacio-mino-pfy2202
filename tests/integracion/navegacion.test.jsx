import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../../src/mocks/server.js'
import { renderApp } from '../utils.jsx'

describe('navegación (React Router)', () => {
  test('el inicio muestra el resumen REST y los géneros GraphQL', async () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Lecturas para Todos' })).toBeInTheDocument()
    expect(await screen.findByText('30/120')).toBeInTheDocument()
    expect(screen.getByText('Préstamos vencidos')).toBeInTheDocument()
    expect(screen.getByText('Datos al 15 dic 2026')).toBeInTheDocument()
    const generos = await screen.findByRole('region', { name: 'Explorar por género' })
    expect(within(generos).getByRole('link', { name: /Novela/ })).toHaveAttribute(
      'href',
      '/libros?genero=Novela',
    )
  })

  test('el menú lleva a cada página y marca la actual', async () => {
    const { user } = renderApp('/')
    const menu = screen.getByRole('navigation', { name: 'Principal' })
    await user.click(within(menu).getByRole('link', { name: 'Usuarios' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Usuarios' })).toBeInTheDocument()
    expect(within(menu).getByRole('link', { name: 'Usuarios' })).toHaveAttribute('aria-current', 'page')

    await user.click(within(menu).getByRole('link', { name: 'Libros' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Libros por género' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Lecturas para Todos, inicio' }))
    expect(await screen.findByText('30/120')).toBeInTheDocument()
  })

  test('los botones del inicio llevan a usuarios y a libros', async () => {
    const { user } = renderApp('/')
    await user.click(screen.getByRole('link', { name: 'Ver libros por género' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Libros por género' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Inicio' }))
    await user.click(screen.getByRole('link', { name: 'Ver usuarios y préstamos' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Usuarios' })).toBeInTheDocument()
  })

  test('una ruta inexistente muestra la página 404', async () => {
    const { user } = renderApp('/no-existe')
    expect(screen.getByRole('heading', { name: 'Esta página no está en el catálogo' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(await screen.findByText('30/120')).toBeInTheDocument()
  })

  test('si falla el resumen se puede reintentar', async () => {
    server.use(http.get('*/api/resumen', () => new HttpResponse(null, { status: 503 }), { once: true }))
    const { user } = renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El servicio no está disponible en este momento.',
    )
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('30/120')).toBeInTheDocument()
  })
})
