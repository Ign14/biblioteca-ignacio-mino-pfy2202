import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { crearStore } from '../src/store/index.js'

/** Renderiza la aplicación completa (Redux + Router) en una ruta, con un store nuevo. */
export function renderApp(ruta = '/', { store = crearStore() } = {}) {
  const user = userEvent.setup()
  const utils = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[ruta]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
  return { user, store, ...utils }
}

/** Renderiza un componente suelto dentro de un router (para los enlaces). */
export function renderConRouter(ui, { store = crearStore() } = {}) {
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  )
}

/** Cuenta las peticiones que llegan al backend mock (para verificar la caché de Redux). */
export function contarPeticiones(server) {
  const peticiones = []
  server.events.on('request:start', ({ request }) => peticiones.push(request))
  return {
    get total() {
      return peticiones.length
    },
    detener: () => server.events.removeAllListeners(),
  }
}
