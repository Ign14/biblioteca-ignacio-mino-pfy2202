import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import { obtenerUsuario, obtenerUsuarios } from '../api/biblioteca.js'
import { normalizar } from '../utils/formato.js'
import { casosDeCarga, conEstadoHttp, debeCargar, RECURSO_SIN_CARGAR, recursoInicial } from './estadoCarga.js'

/** Lista de usuarios con la cantidad de préstamos en curso (REST). */
export const cargarUsuarios = createAsyncThunk('usuarios/cargarLista', conEstadoHttp(obtenerUsuarios), {
  condition: (_, { getState }) => debeCargar(getState().usuarios.lista),
})

/** Detalle de un usuario con todos sus préstamos (REST). Se guarda por id. */
export const cargarUsuario = createAsyncThunk('usuarios/cargarDetalle', conEstadoHttp(obtenerUsuario), {
  condition: (id, { getState }) => debeCargar(getState().usuarios.detalles[id]),
})

/** Filtros de la lista de usuarios. */
export const FILTROS_PRESTAMO = ['todos', 'con-prestamos', 'con-vencidos']

const usuariosSlice = createSlice({
  name: 'usuarios',
  initialState: {
    lista: recursoInicial(),
    detalles: {},
    busqueda: '',
    filtro: 'todos',
  },
  reducers: {
    cambiarBusqueda(state, accion) {
      state.busqueda = accion.payload
    },
    cambiarFiltro(state, accion) {
      state.filtro = FILTROS_PRESTAMO.includes(accion.payload) ? accion.payload : 'todos'
    },
    limpiarFiltros(state) {
      state.busqueda = ''
      state.filtro = 'todos'
    },
  },
  extraReducers: (builder) => {
    casosDeCarga(builder, cargarUsuarios, (state) => state.lista)
    casosDeCarga(builder, cargarUsuario, (state, accion) => {
      const id = accion.meta.arg
      state.detalles[id] ??= recursoInicial()
      return state.detalles[id]
    })
  },
})

export const { cambiarBusqueda, cambiarFiltro, limpiarFiltros } = usuariosSlice.actions

// ── Selectores ─────────────────────────────────────────────────────────

export const seleccionarListaUsuarios = (state) => state.usuarios.lista
export const seleccionarBusqueda = (state) => state.usuarios.busqueda
export const seleccionarFiltro = (state) => state.usuarios.filtro
export const seleccionarDetalleUsuario = (state, id) => state.usuarios.detalles[id] ?? RECURSO_SIN_CARGAR

const CUMPLE_FILTRO = {
  todos: () => true,
  'con-prestamos': (u) => u.prestamosActivos > 0,
  'con-vencidos': (u) => u.prestamosVencidos > 0,
}

/** Usuarios que coinciden con la búsqueda (sin tildes ni mayúsculas) y el filtro. Memorizado. */
export const seleccionarUsuariosFiltrados = createSelector(
  [(state) => state.usuarios.lista.datos, seleccionarBusqueda, seleccionarFiltro],
  (usuarios, busqueda, filtro) => {
    const texto = normalizar(busqueda.trim())
    return (usuarios ?? []).filter(
      (u) => CUMPLE_FILTRO[filtro](u) && (!texto || normalizar(`${u.nombre} ${u.email}`).includes(texto)),
    )
  },
)

export default usuariosSlice.reducer
