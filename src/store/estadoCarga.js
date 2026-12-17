// Piezas compartidas por los slices que cargan datos del backend.

/** Estado inicial de un recurso remoto. */
export const recursoInicial = () => ({ estado: 'inactivo', datos: null, error: null })

/**
 * Lo que devuelven los selectores para un recurso que aún no se pide. Es siempre
 * el mismo objeto: así useSelector no provoca renders de más.
 */
export const RECURSO_SIN_CARGAR = Object.freeze(recursoInicial())

/**
 * Condición para createAsyncThunk: no vuelve a pedir lo que ya está cargado o
 * cargándose. Así Redux funciona como caché y se evitan peticiones duplicadas.
 * Si hubo un error, sí permite reintentar.
 */
export const debeCargar = (recurso) => !recurso || recurso.estado === 'inactivo' || recurso.estado === 'error'

/**
 * Envuelve una llamada a la API para createAsyncThunk: si falla, rechaza con el
 * mensaje y el status HTTP. Así la interfaz distingue "no existe" (404) de otros fallos.
 */
export const conEstadoHttp =
  (llamada) =>
  async (argumento, { rejectWithValue }) => {
    try {
      return await llamada(argumento)
    } catch (error) {
      return rejectWithValue({ status: error.status ?? 0, mensaje: mensajeDeError(error) })
    }
  }

/** Mensaje de error de un thunk rechazado (lo que muestra la interfaz). */
export const mensajeDeError = (error) => error?.message ?? 'Ocurrió un error inesperado.'

/** Agrega al builder los tres casos de un thunk que guarda su resultado en `obtenerRecurso(state, accion)`. */
export function casosDeCarga(builder, thunk, obtenerRecurso) {
  builder
    .addCase(thunk.pending, (state, accion) => {
      const recurso = obtenerRecurso(state, accion)
      recurso.estado = 'cargando'
      recurso.error = null
    })
    .addCase(thunk.fulfilled, (state, accion) => {
      const recurso = obtenerRecurso(state, accion)
      recurso.estado = 'exito'
      recurso.datos = accion.payload
    })
    .addCase(thunk.rejected, (state, accion) => {
      const recurso = obtenerRecurso(state, accion)
      recurso.estado = 'error'
      recurso.error = accion.payload // { mensaje, status } armado por conEstadoHttp
    })
}
