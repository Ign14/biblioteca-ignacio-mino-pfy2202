import { graphql, http, HttpResponse } from 'msw'
import { server } from '../mocks/server.js'
import { ApiError, consultarGraphql, pedirJson, urlApi } from './http.js'

describe('cliente HTTP', () => {
  test('urlApi resuelve rutas relativas contra el documento', () => {
    expect(urlApi('api/usuarios')).toBe('http://localhost/api/usuarios')
  })

  test('pedirJson devuelve el cuerpo JSON en una respuesta exitosa', async () => {
    const usuarios = await pedirJson('api/usuarios')
    expect(usuarios).toHaveLength(12)
  })

  test.each([
    [404, 'El recurso solicitado no existe.'],
    [500, 'El servidor tuvo un problema. Intenta nuevamente en unos segundos.'],
    [503, 'El servicio no está disponible en este momento.'],
    [418, 'Error inesperado (418).'],
  ])('traduce un HTTP %i a un mensaje claro', async (status, mensaje) => {
    server.use(http.get('*/api/usuarios', () => new HttpResponse(null, { status })))
    await expect(pedirJson('api/usuarios')).rejects.toMatchObject({
      name: 'ApiError',
      status,
      message: mensaje,
    })
  })

  test('un fallo de red se informa como problema de conexión', async () => {
    server.use(http.get('*/api/usuarios', () => HttpResponse.error()))
    const error = await pedirJson('api/usuarios').catch((e) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(0)
    expect(error.message).toMatch(/conectarnos/)
  })

  test('consultarGraphql devuelve `data` de la operación', async () => {
    const data = await consultarGraphql('query Generos { generos { nombre } }')
    expect(data.generos).toHaveLength(6)
  })

  test('los errores GraphQL NOT_FOUND se marcan como 404', async () => {
    const error = await consultarGraphql(
      'query Catalogo($genero: String) { catalogo(genero: $genero) { genero } }',
      { genero: 'Terror' },
    ).catch((e) => e)
    expect(error).toMatchObject({ status: 404, message: 'No existe el género «Terror»' })
  })

  test('otros errores GraphQL conservan status 200', async () => {
    server.use(
      graphql.query('Generos', () => HttpResponse.json({ errors: [{ message: 'Fallo del resolver' }] })),
    )
    const error = await consultarGraphql('query Generos { generos { nombre } }').catch((e) => e)
    expect(error).toMatchObject({ status: 200, message: 'Fallo del resolver' })
  })
})
