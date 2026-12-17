import '@testing-library/jest-dom'
import { server } from '../src/mocks/server.js'

// MSW intercepta TODAS las peticiones de las pruebas con los mismos handlers
// del navegador (REST y GraphQL). Una petición sin handler hace fallar la prueba.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers()) // descarta los errores simulados en cada prueba
afterAll(() => server.close())

// jsdom no implementa scrollTo (lo usa el Layout al cambiar de ruta).
window.scrollTo = jest.fn()
