import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { obtenerResumen } from '../api/biblioteca.js'
import { casosDeCarga, conEstadoHttp, debeCargar, recursoInicial } from './estadoCarga.js'

/** Carga los totales de la biblioteca (REST). */
export const cargarResumen = createAsyncThunk('resumen/cargar', conEstadoHttp(obtenerResumen), {
  condition: (_, { getState }) => debeCargar(getState().resumen),
})

const resumenSlice = createSlice({
  name: 'resumen',
  initialState: recursoInicial(),
  reducers: {},
  extraReducers: (builder) => casosDeCarga(builder, cargarResumen, (state) => state),
})

export const seleccionarResumen = (state) => state.resumen

export default resumenSlice.reducer
