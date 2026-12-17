import { useDispatch, useSelector } from 'react-redux'
import {
  cambiarBusqueda,
  cambiarFiltro,
  limpiarFiltros,
  seleccionarBusqueda,
  seleccionarFiltro,
} from '../../store/usuariosSlice.js'

const OPCIONES = [
  { valor: 'todos', texto: 'Todos los usuarios' },
  { valor: 'con-prestamos', texto: 'Con libros prestados' },
  { valor: 'con-vencidos', texto: 'Con préstamos vencidos' },
]

/** Búsqueda y filtro de usuarios. Su estado vive en Redux: se conserva al navegar y volver. */
export default function FiltrosUsuarios() {
  const dispatch = useDispatch()
  const busqueda = useSelector(seleccionarBusqueda)
  const filtro = useSelector(seleccionarFiltro)
  const hayFiltros = busqueda !== '' || filtro !== 'todos'

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex-1 text-sm font-medium text-tinta-700">
        Buscar usuario
        <input
          type="search"
          value={busqueda}
          onChange={(e) => dispatch(cambiarBusqueda(e.target.value))}
          placeholder="Nombre o correo"
          className="mt-1 w-full rounded-xl border border-papel-300 bg-white px-4 py-2.5 text-base text-tinta-900 placeholder:text-tinta-500 focus:border-bosque-500 focus:outline-none sm:text-sm"
        />
      </label>
      <label className="text-sm font-medium text-tinta-700 sm:w-64">
        Mostrar
        <select
          value={filtro}
          onChange={(e) => dispatch(cambiarFiltro(e.target.value))}
          className="mt-1 w-full rounded-xl border border-papel-300 bg-white px-3 py-2.5 text-base text-tinta-900 focus:border-bosque-500 focus:outline-none sm:text-sm"
        >
          {OPCIONES.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      </label>
      {hayFiltros && (
        <button
          type="button"
          onClick={() => dispatch(limpiarFiltros())}
          className="rounded-xl px-3 py-2.5 text-sm font-semibold text-bosque-700 hover:underline"
        >
          Limpiar
        </button>
      )}
    </div>
  )
}
