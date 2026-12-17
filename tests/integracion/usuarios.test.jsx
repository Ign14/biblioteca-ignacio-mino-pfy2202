import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../../src/mocks/server.js'
import { renderApp } from '../utils.jsx'

describe('usuarios y sus préstamos', () => {
  test('lista los 12 usuarios con sus préstamos en curso', async () => {
    renderApp('/usuarios')
    expect(screen.getByRole('status')).toHaveTextContent('Cargando usuarios…')
    expect(await screen.findByText('12 usuarios')).toBeInTheDocument()
    const camila = screen.getByRole('link', { name: /Camila Fuentes/ })
    expect(camila).toHaveTextContent('3 libros prestados')
    expect(camila).toHaveTextContent('1 vencido')
    const libros = within(screen.getByRole('list', { name: 'Libros prestados a Camila Fuentes' }))
    expect(libros.getAllByRole('listitem')).toHaveLength(3)
    expect(libros.getByText('Cien años de soledad')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Joaquín Vargas/ })).toHaveTextContent('Sin préstamos')
  })

  test('busca por nombre y filtra por préstamos', async () => {
    const { user } = renderApp('/usuarios')
    const buscador = await screen.findByRole('searchbox', { name: 'Buscar usuario' })
    await user.type(buscador, 'sebastian')
    expect(screen.getByText('1 de 12 usuarios')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Sebastián Díaz/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpiar' }))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Mostrar' }), 'con-vencidos')
    expect(screen.getByText('8 de 12 usuarios')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Joaquín Vargas/ })).not.toBeInTheDocument()
  })

  test('una búsqueda sin resultados lo indica', async () => {
    const { user } = renderApp('/usuarios')
    await user.type(await screen.findByRole('searchbox'), 'zzz')
    expect(screen.getByText('Ningún usuario coincide con la búsqueda')).toBeInTheDocument()
  })

  test('detalle: libros prestados con título, autor, ISBN y fechas, e historial', async () => {
    const { user } = renderApp('/usuarios')
    await user.click(await screen.findByRole('link', { name: /Matías Rojas/ }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Matías Rojas' })).toBeInTheDocument()
    expect(screen.getByText(/Docente · matias.rojas@ejemplo.cl/)).toBeInTheDocument()

    const prestados = screen.getByRole('table', { name: 'Libros prestados' })
    const filas = within(prestados).getAllByRole('row').slice(1)
    expect(filas).toHaveLength(4)
    expect(filas[0]).toHaveTextContent('Crónicas marcianas')
    expect(filas[0]).toHaveTextContent('Ray Bradbury')
    expect(filas[0]).toHaveTextContent(/978-956-\d{4}-\d{2}-\d/)
    expect(filas[0]).toHaveTextContent('8 dic 2026')
    expect(filas[0]).toHaveTextContent('22 dic 2026')
    expect(within(prestados).getAllByText('Vencido')).toHaveLength(1)

    const historial = screen.getByRole('table', { name: 'Historial de préstamos' })
    expect(within(historial).getByText('Fahrenheit 451')).toBeInTheDocument()
  })

  test('los filtros se conservan en Redux al ir al detalle y volver', async () => {
    const { user } = renderApp('/usuarios')
    await user.type(await screen.findByRole('searchbox'), 'rojas')
    await user.click(screen.getByRole('link', { name: /Matías Rojas/ }))
    await user.click(await screen.findByRole('link', { name: '← Volver a usuarios' }))
    expect(screen.getByRole('searchbox')).toHaveValue('rojas')
    expect(screen.getByText('1 de 12 usuarios')).toBeInTheDocument()
  })

  test('un usuario sin préstamos lo indica', async () => {
    renderApp('/usuarios/U12')
    expect(await screen.findByText('No tiene libros prestados')).toBeInTheDocument()
    expect(screen.getByText('Aún no ha devuelto libros')).toBeInTheDocument()
  })

  test('un usuario inexistente muestra un aviso y vuelve a la lista', async () => {
    const { user } = renderApp('/usuarios/U99')
    expect(await screen.findByRole('alert')).toHaveTextContent('No existe un usuario con el código U99.')
    await user.click(screen.getByRole('link', { name: 'Ver todos los usuarios' }))
    expect(await screen.findByText('12 usuarios')).toBeInTheDocument()
  })

  test('si falla la lista o el detalle se puede reintentar', async () => {
    server.use(
      http.get('*/api/usuarios', () => HttpResponse.error(), { once: true }),
      http.get('*/api/usuarios/:id', () => new HttpResponse(null, { status: 500 }), { once: true }),
    )
    const { user } = renderApp('/usuarios')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectarnos al servidor')
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    await user.click(await screen.findByRole('link', { name: /Valentina Soto/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('El servidor tuvo un problema')
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Valentina Soto' })).toBeInTheDocument()
  })
})
