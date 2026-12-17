import { setupServer } from 'msw/node'
import { handlers } from './handlers.js'

// Mismo set de handlers que el navegador: las pruebas usan el backend real simulado.
export const server = setupServer(...handlers)
