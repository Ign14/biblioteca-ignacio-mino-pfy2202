import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import App from './App.jsx'
import { crearStore } from './store/index.js'
import './index.css'

// El backend mock (MSW) corre en un Service Worker: se inicia antes de
// renderizar para que ninguna petición escape a la red real.
async function iniciarBackendMock() {
  const { worker } = await import('./mocks/browser.js')
  return worker.start({
    serviceWorker: { url: './mockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
    quiet: true,
  })
}

const store = crearStore()
const raiz = createRoot(document.getElementById('root'))

iniciarBackendMock()
  .then(() =>
    raiz.render(
      <StrictMode>
        <Provider store={store}>
          <HashRouter>
            <App />
          </HashRouter>
        </Provider>
      </StrictMode>,
    ),
  )
  .catch((error) => {
    console.error('No se pudo iniciar el backend mock (MSW):', error)
    raiz.render(
      <div
        role="alert"
        style={{ maxWidth: 560, margin: '15vh auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}
      >
        <h1 style={{ fontSize: 22 }}>No se pudo iniciar la aplicación</h1>
        <p>
          Este sitio simula su backend con un Service Worker. Ábrelo desde su dirección http(s) (no como
          archivo local) en un navegador que permita Service Workers; algunos modos privados los bloquean.
        </p>
      </div>,
    )
  })
