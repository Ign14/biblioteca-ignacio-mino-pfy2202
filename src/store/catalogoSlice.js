import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { obtenerCatalogo, obtenerGeneros } from '../api/biblioteca.js'
import { casosDeCarga, conEstadoHttp, debeCargar, RECURSO_SIN_CARGAR, recursoInicial } from './estadoCarga.js'

/** Clave con la que se guarda el catálogo sin filtro de género. */
export const TODOS = 'todos'
const clave = (genero) => genero ?? TODOS

/** Géneros literarios con la cantidad de libros de cada uno (GraphQL). */
export const cargarGeneros = createAsyncThunk('catalogo/cargarGeneros', conEstadoHttp(obtenerGeneros), {
  condition: (_, { getState }) => debeCargar(getState().catalogo.generos),
})

/**
 * Catálogo de un género (o de todos, con `null`) vía GraphQL: máximo 10 libros
 * por género. Cada filtro se guarda por separado, así volver a uno ya visto
 * no repite la petición.
 */
export const cargarCatalogo = createAsyncThunk('catalogo/cargarSecciones', conEstadoHttp(obtenerCatalogo), {
  condition: (genero, { getState }) => debeCargar(getState().catalogo.secciones[clave(genero)]),
})

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: { generos: recursoInicial(), secciones: {} },
  reducers: {},
  extraReducers: (builder) => {
    casosDeCarga(builder, cargarGeneros, (state) => state.generos)
    casosDeCarga(builder, cargarCatalogo, (state, accion) => {
      const k = clave(accion.meta.arg)
      state.secciones[k] ??= recursoInicial()
      return state.secciones[k]
    })
  },
})

export const seleccionarGeneros = (state) => state.catalogo.generos
export const seleccionarCatalogo = (state, genero) =>
  state.catalogo.secciones[clave(genero)] ?? RECURSO_SIN_CARGAR

export default catalogoSlice.reducer
