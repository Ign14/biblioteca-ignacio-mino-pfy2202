import { http, HttpResponse, graphql } from 'msw'
import { server } from '../mocks/server.js'
import { contarPeticiones } from '../../tests/utils.jsx'
import { crearStore } from './index.js'
import { cargarResumen, seleccionarResumen } from './resumenSlice.js'
import {
  cambiarBusqueda,
  cambiarFiltro,
  cargarUsuario,
  cargarUsuarios,
  limpiarFiltros,
  seleccionarDetalleUsuario,
  seleccionarUsuariosFiltrados,
} from './usuariosSlice.js'
import { cargarCatalogo, cargarGeneros, seleccionarCatalogo, seleccionarGeneros } from './catalogoSlice.js'

describe('store de Redux', () => {
  test('estado inicial de los tres slices', () => {
    const state = crearStore().getState()
    expect(state.resumen).toEqual({ estado: 'inactivo', datos: null, error: null })
    expect(state.usuarios).toMatchObject({ busqueda: '', filtro: 'todos', detalles: {} })
    expect(state.catalogo).toMatchObject({ secciones: {} })
  })
})

describe('resumen', () => {
  test('cargarResumen pasa por cargando y guarda los datos', async () => {
    const store = crearStore()
    const promesa = store.dispatch(cargarResumen())
    expect(seleccionarResumen(store.getState()).estado).toBe('cargando')
    await promesa
    expect(seleccionarResumen(store.getState())).toMatchObject({
      estado: 'exito',
      datos: { totalLibros: 46 },
    })
  })

  test('un fallo deja el error con su mensaje, y reintentar lo recupera', async () => {
    server.use(http.get('*/api/resumen', () => new HttpResponse(null, { status: 500 }), { once: true }))
    const store = crearStore()
    await store.dispatch(cargarResumen())
    expect(seleccionarResumen(store.getState())).toMatchObject({
      estado: 'error',
      error: { mensaje: 'El servidor tuvo un problema. Intenta nuevamente en unos segundos.', status: 500 },
    })
    await store.dispatch(cargarResumen())
    expect(seleccionarResumen(store.getState()).estado).toBe('exito')
  })
})

describe('usuarios', () => {
  test('lista: no repite la petición si ya está cargada (caché)', async () => {
    const store = crearStore()
    const contador = contarPeticiones(server)
    await Promise.all([store.dispatch(cargarUsuarios()), store.dispatch(cargarUsuarios())])
    await store.dispatch(cargarUsuarios())
    expect(contador.total).toBe(1)
    contador.detener()
    expect(store.getState().usuarios.lista.datos).toHaveLength(12)
  })

  test('búsqueda sin tildes ni mayúsculas, por nombre o correo', async () => {
    const store = crearStore()
    await store.dispatch(cargarUsuarios())
    store.dispatch(cambiarBusqueda('  matias '))
    expect(seleccionarUsuariosFiltrados(store.getState()).map((u) => u.nombre)).toEqual(['Matías Rojas'])
    store.dispatch(cambiarBusqueda('herrera@'))
    expect(seleccionarUsuariosFiltrados(store.getState()).map((u) => u.nombre)).toEqual(['Isidora Herrera'])
  })

  test('filtros por préstamos y limpiar filtros', async () => {
    const store = crearStore()
    await store.dispatch(cargarUsuarios())
    store.dispatch(cambiarFiltro('con-prestamos'))
    expect(seleccionarUsuariosFiltrados(store.getState())).toHaveLength(11)
    store.dispatch(cambiarFiltro('con-vencidos'))
    expect(seleccionarUsuariosFiltrados(store.getState())).toHaveLength(8)
    store.dispatch(cambiarFiltro('valor-desconocido'))
    expect(store.getState().usuarios.filtro).toBe('todos')
    store.dispatch(cambiarBusqueda('xyz'))
    store.dispatch(limpiarFiltros())
    expect(store.getState().usuarios).toMatchObject({ busqueda: '', filtro: 'todos' })
    expect(seleccionarUsuariosFiltrados(store.getState())).toHaveLength(12)
  })

  test('sin datos cargados el selector devuelve una lista vacía', () => {
    expect(seleccionarUsuariosFiltrados(crearStore().getState())).toEqual([])
  })

  test('detalle: se guarda por id y un id inexistente queda como 404', async () => {
    const store = crearStore()
    await store.dispatch(cargarUsuario('U02'))
    await store.dispatch(cargarUsuario('U99'))
    expect(seleccionarDetalleUsuario(store.getState(), 'U02')).toMatchObject({
      estado: 'exito',
      datos: { nombre: 'Matías Rojas' },
    })
    expect(seleccionarDetalleUsuario(store.getState(), 'U99')).toMatchObject({
      estado: 'error',
      error: { status: 404, mensaje: 'El recurso solicitado no existe.' },
    })
    expect(seleccionarDetalleUsuario(store.getState(), 'U05').estado).toBe('inactivo')
  })
})

describe('catálogo', () => {
  test('géneros y catálogo se cargan vía GraphQL', async () => {
    const store = crearStore()
    await store.dispatch(cargarGeneros())
    await store.dispatch(cargarCatalogo(null))
    await store.dispatch(cargarCatalogo('Poesía'))
    expect(seleccionarGeneros(store.getState()).datos).toHaveLength(6)
    expect(seleccionarCatalogo(store.getState(), null).datos).toHaveLength(6)
    expect(seleccionarCatalogo(store.getState(), 'Poesía').datos[0].libros).toHaveLength(5)
  })

  test('cada género se guarda por separado: volver a uno ya visto no repite la petición', async () => {
    const store = crearStore()
    const contador = contarPeticiones(server)
    await store.dispatch(cargarCatalogo('Novela'))
    await store.dispatch(cargarCatalogo('Misterio'))
    await store.dispatch(cargarCatalogo('Novela'))
    expect(contador.total).toBe(2)
    contador.detener()
  })

  test('un error GraphQL queda guardado en el género que lo produjo', async () => {
    server.use(
      graphql.query('Catalogo', () => HttpResponse.json({ errors: [{ message: 'Caída' }] }), { once: true }),
    )
    const store = crearStore()
    await store.dispatch(cargarCatalogo('Fantasía'))
    expect(seleccionarCatalogo(store.getState(), 'Fantasía')).toMatchObject({
      estado: 'error',
      error: { mensaje: 'Caída' },
    })
    expect(seleccionarCatalogo(store.getState(), 'Novela').estado).toBe('inactivo')
  })
})
