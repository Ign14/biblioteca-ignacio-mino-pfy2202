import { Link } from 'react-router-dom'
import { colorGenero } from './generos.js'

/**
 * Filtro por género literario. Cada opción es un enlace (?genero=…): el filtro
 * queda en la URL, se puede compartir y funciona con "atrás" del navegador.
 */
export default function FiltroGeneros({ generos, seleccionado }) {
  const opciones = [{ nombre: null, totalLibros: generos.reduce((s, g) => s + g.totalLibros, 0) }, ...generos]
  return (
    <nav aria-label="Filtrar por género" className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {opciones.map(({ nombre, totalLibros }) => {
          const activo = nombre === seleccionado
          return (
            <li key={nombre ?? 'todos'}>
              <Link
                to={nombre ? `/libros?genero=${encodeURIComponent(nombre)}` : '/libros'}
                aria-current={activo ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  activo
                    ? 'border-bosque-800 bg-bosque-800 text-white'
                    : 'border-papel-300 bg-white text-tinta-700 hover:border-bosque-500'
                }`}
              >
                {nombre && (
                  <span className={`h-3 w-1.5 rounded-sm ${colorGenero(nombre).lomo}`} aria-hidden="true" />
                )}
                {nombre ?? 'Todos los géneros'}
                <span className={`text-xs ${activo ? 'text-bosque-100' : 'text-tinta-500'}`}>
                  {totalLibros}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
