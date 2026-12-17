import { conEstadoHttp, debeCargar, mensajeDeError, RECURSO_SIN_CARGAR } from './estadoCarga.js'

describe('estadoCarga', () => {
  test('debeCargar solo permite pedir lo que no está cargado o falló', () => {
    expect(debeCargar(undefined)).toBe(true)
    expect(debeCargar(RECURSO_SIN_CARGAR)).toBe(true)
    expect(debeCargar({ estado: 'error' })).toBe(true)
    expect(debeCargar({ estado: 'cargando' })).toBe(false)
    expect(debeCargar({ estado: 'exito' })).toBe(false)
  })

  test('RECURSO_SIN_CARGAR es siempre el mismo objeto y no se puede modificar', () => {
    expect(Object.isFrozen(RECURSO_SIN_CARGAR)).toBe(true)
    expect(RECURSO_SIN_CARGAR).toEqual({ estado: 'inactivo', datos: null, error: null })
  })

  test('conEstadoHttp devuelve el resultado de la llamada', async () => {
    const thunk = conEstadoHttp(async (x) => x * 2)
    await expect(thunk(21, { rejectWithValue: jest.fn() })).resolves.toBe(42)
  })

  test('conEstadoHttp rechaza con mensaje y status (0 si el error no trae status)', async () => {
    const rejectWithValue = jest.fn((valor) => valor)
    await conEstadoHttp(async () => {
      throw Object.assign(new Error('No existe'), { status: 404 })
    })(null, { rejectWithValue })
    await conEstadoHttp(async () => {
      throw new TypeError('x is undefined')
    })(null, { rejectWithValue })
    expect(rejectWithValue.mock.calls).toEqual([
      [{ status: 404, mensaje: 'No existe' }],
      [{ status: 0, mensaje: 'x is undefined' }],
    ])
  })

  test('mensajeDeError tiene un texto por defecto', () => {
    expect(mensajeDeError(undefined)).toBe('Ocurrió un error inesperado.')
    expect(mensajeDeError({})).toBe('Ocurrió un error inesperado.')
  })
})
