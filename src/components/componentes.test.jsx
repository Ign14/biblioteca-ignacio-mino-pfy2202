import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderConRouter } from '../../tests/utils.jsx'
import {
  Boton,
  Cargando,
  EncabezadoPagina,
  EstadoVacio,
  Estadistica,
  Insignia,
  MensajeError,
} from './ui/ui.jsx'
import TarjetaLibro, { BarraCopias } from './libros/TarjetaLibro.jsx'
import FiltroGeneros from './libros/FiltroGeneros.jsx'
import SeccionGenero from './libros/SeccionGenero.jsx'
import { colorGenero } from './libros/generos.js'
import TarjetaUsuario from './usuarios/TarjetaUsuario.jsx'
import TablaPrestamos from './usuarios/TablaPrestamos.jsx'

const libro = (over = {}) => ({
  id: 'L001',
  titulo: 'Cien años de soledad',
  autor: 'Gabriel García Márquez',
  isbn: '978-956-0041-07-4',
  anio: 1967,
  copiasTotales: 3,
  copiasPrestadas: 2,
  copiasDisponibles: 1,
  prestamosActivos: [
    {
      id: 'P1',
      fechaPrestamo: '2026-12-01',
      fechaDevolucion: '2026-12-15',
      vencido: false,
      usuario: { id: 'U01', nombre: 'Camila Fuentes' },
    },
    {
      id: 'P2',
      fechaPrestamo: '2026-11-20',
      fechaDevolucion: '2026-12-04',
      vencido: true,
      usuario: { id: 'U03', nombre: 'Valentina Soto' },
    },
  ],
  ...over,
})

const prestamo = (over = {}) => ({
  id: 'P1',
  libro: {
    id: 'L001',
    titulo: 'Rayuela',
    autor: 'Julio Cortázar',
    isbn: '978-956-0041-21-0',
    genero: 'Novela',
  },
  fechaPrestamo: '2026-12-01',
  fechaDevolucion: '2026-12-15',
  fechaEntrega: null,
  estado: 'al-dia',
  ...over,
})

describe('componentes de interfaz', () => {
  test('Cargando se anuncia como estado', () => {
    renderConRouter(<Cargando texto="Cargando libros…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando libros…')
  })

  test('MensajeError muestra el mensaje, reintenta y ofrece un enlace alternativo', async () => {
    const reintentar = jest.fn()
    renderConRouter(
      <MensajeError
        mensaje="Sin conexión"
        onReintentar={reintentar}
        enlace={{ to: '/', texto: 'Ir al inicio' }}
      />,
    )
    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('Sin conexión')
    await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))
    expect(reintentar).toHaveBeenCalledTimes(1)
    expect(within(alerta).getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
  })

  test('MensajeError sin acciones no muestra botones', () => {
    renderConRouter(<MensajeError mensaje="Falló" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('EstadoVacio, Estadistica, Insignia, Boton y EncabezadoPagina', () => {
    renderConRouter(
      <>
        <EstadoVacio titulo="Nada por aquí">Prueba otro filtro</EstadoVacio>
        <EstadoVacio titulo="Solo título" />
        <Estadistica valor={30} etiqueta="Copias prestadas" detalle="de 120" destacado />
        <Estadistica valor={9} etiqueta="Vencidos" />
        <Insignia tono="alerta">Vencido</Insignia>
        <Boton variante="primario">Guardar</Boton>
        <EncabezadoPagina antetitulo="Catálogo" titulo="Libros" />
      </>,
    )
    expect(screen.getByText('Prueba otro filtro')).toBeInTheDocument()
    expect(screen.getByText('Copias prestadas')).toBeInTheDocument()
    expect(screen.getByText('de 120')).toBeInTheDocument()
    expect(screen.getByText('Vencido')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute('type', 'button')
    expect(screen.getByRole('heading', { level: 1, name: 'Libros' })).toBeInTheDocument()
  })
})

describe('libros', () => {
  test('BarraCopias indica prestadas y disponibles', () => {
    renderConRouter(<BarraCopias prestadas={1} totales={3} />)
    expect(screen.getByText('1 prestada')).toBeInTheDocument()
    expect(screen.getByText('2 disponibles')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '1 de 3 copias prestadas' })).toBeInTheDocument()
  })

  test('BarraCopias avisa cuando no quedan copias', () => {
    renderConRouter(<BarraCopias prestadas={3} totales={3} />)
    expect(screen.getByText('Sin copias disponibles')).toBeInTheDocument()
  })

  test('TarjetaLibro: datos del libro, copias y usuarios con préstamo', () => {
    renderConRouter(<TarjetaLibro libro={libro()} genero="Novela" />)
    const tarjeta = screen.getByRole('article', { name: 'Cien años de soledad' })
    expect(tarjeta).toHaveTextContent('Gabriel García Márquez · 1967')
    expect(tarjeta).toHaveTextContent('ISBN 978-956-0041-07-4')
    expect(tarjeta).toHaveTextContent('2 prestadas')
    expect(within(tarjeta).getByRole('link', { name: 'Camila Fuentes' })).toHaveAttribute(
      'href',
      '/usuarios/U01',
    )
    expect(within(tarjeta).getAllByText('Vencido')).toHaveLength(1)
    expect(tarjeta).toHaveTextContent('devuelve 4 dic 2026')
  })

  test('TarjetaLibro sin préstamos', () => {
    renderConRouter(
      <TarjetaLibro libro={libro({ copiasPrestadas: 0, prestamosActivos: [] })} genero="Novela" />,
    )
    expect(screen.getByText('Ninguna copia prestada.')).toBeInTheDocument()
  })

  test('FiltroGeneros marca la opción actual y suma el total', () => {
    const generos = [
      { nombre: 'Novela', totalLibros: 13 },
      { nombre: 'Poesía', totalLibros: 5 },
    ]
    renderConRouter(<FiltroGeneros generos={generos} seleccionado="Poesía" />)
    expect(screen.getByRole('link', { name: /Todos los géneros/ })).toHaveTextContent('18')
    expect(screen.getByRole('link', { name: /Poesía/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Novela/ })).toHaveAttribute('href', '/libros?genero=Novela')
    expect(screen.getByRole('link', { name: /Novela/ })).not.toHaveAttribute('aria-current')
  })

  test('SeccionGenero resume cuántos libros muestra y sus copias', () => {
    renderConRouter(
      <SeccionGenero
        seccion={{
          genero: 'Ciencia ficción',
          total: 13,
          libros: [libro(), libro({ id: 'L002', titulo: 'Dune' })],
        }}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Ciencia ficción' })).toBeInTheDocument()
    expect(
      screen.getByText(/Mostrando 2 de 13 libros · 4 copias prestadas · 2 disponibles/),
    ).toBeInTheDocument()
  })

  test('colorGenero tiene un color por defecto para géneros nuevos', () => {
    expect(colorGenero('Novela').lomo).toBe('bg-terracota-500')
    expect(colorGenero('Teatro').lomo).toBe('bg-bosque-600')
  })
})

describe('usuarios', () => {
  test('TarjetaUsuario enlaza al detalle y muestra sus préstamos', () => {
    const usuario = {
      id: 'U07',
      nombre: 'Fernanda Morales',
      email: 'f@ejemplo.cl',
      tipo: 'Docente',
      prestamosActivos: 1,
      prestamosVencidos: 2,
    }
    renderConRouter(
      <ul>
        <TarjetaUsuario usuario={usuario} />
      </ul>,
    )
    const enlace = screen.getByRole('link', { name: /Fernanda Morales/ })
    expect(enlace).toHaveAttribute('href', '/usuarios/U07')
    expect(enlace).toHaveTextContent('1 libro prestado')
    expect(enlace).toHaveTextContent('2 vencidos')
    expect(enlace).toHaveTextContent('FM')
  })

  test('TarjetaUsuario lista los libros prestados con su fecha de devolución', () => {
    const usuario = {
      id: 'U01',
      nombre: 'Camila Fuentes',
      email: 'c@ejemplo.cl',
      tipo: 'Estudiante',
      prestamosActivos: 2,
      prestamosVencidos: 1,
      librosPrestados: [
        { id: 'L001', titulo: 'Cien años de soledad', fechaDevolucion: '2026-12-20', vencido: false },
        { id: 'L002', titulo: 'Rayuela', fechaDevolucion: '2026-12-04', vencido: true },
      ],
    }
    renderConRouter(
      <ul>
        <TarjetaUsuario usuario={usuario} />
      </ul>,
    )
    const libros = within(
      screen.getByRole('list', { name: 'Libros prestados a Camila Fuentes' }),
    ).getAllByRole('listitem')
    expect(libros).toHaveLength(2)
    expect(libros[0]).toHaveTextContent('Cien años de soledadhasta 20 dic 2026')
    expect(libros[1]).toHaveTextContent('Rayuelavencido 4 dic 2026')
  })

  test('TarjetaUsuario sin préstamos', () => {
    const usuario = {
      id: 'U12',
      nombre: 'Joaquín Vargas',
      email: 'j@ejemplo.cl',
      tipo: 'Comunidad',
      prestamosActivos: 0,
      prestamosVencidos: 0,
    }
    renderConRouter(
      <ul>
        <TarjetaUsuario usuario={usuario} />
      </ul>,
    )
    expect(screen.getByText('Sin préstamos')).toBeInTheDocument()
    expect(screen.queryByText(/vencido/)).not.toBeInTheDocument()
  })

  test('TablaPrestamos: libro, ISBN, fechas y estado (tabla y lista móvil)', () => {
    renderConRouter(
      <TablaPrestamos
        titulo="Préstamos"
        prestamos={[
          prestamo(),
          prestamo({ id: 'P2', estado: 'vencido', fechaDevolucion: '2026-12-04' }),
          prestamo({ id: 'P3', estado: 'devuelto', fechaEntrega: '2026-11-10' }),
        ]}
      />,
    )
    const tabla = screen.getByRole('table', { name: 'Préstamos' })
    const filas = within(tabla).getAllByRole('row')
    expect(filas).toHaveLength(4)
    expect(filas[1]).toHaveTextContent('Rayuela')
    expect(filas[1]).toHaveTextContent('978-956-0041-21-0')
    expect(filas[1]).toHaveTextContent('1 dic 2026')
    expect(filas[1]).toHaveTextContent('15 dic 2026')
    expect(filas[1]).toHaveTextContent('Al día')
    expect(filas[2]).toHaveTextContent('Vencido')
    expect(filas[3]).toHaveTextContent('entregado 10 nov 2026')
    const lista = screen.getByRole('list', { name: 'Préstamos' })
    expect(within(lista).getAllByRole('listitem')).toHaveLength(3)
    expect(within(lista).getByText('Entregado')).toBeInTheDocument()
  })
})
