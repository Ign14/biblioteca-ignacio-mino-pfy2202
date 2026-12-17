import { Link } from 'react-router-dom'
import { formatearFecha, iniciales, plural } from '../../utils/formato.js'
import { Insignia } from '../ui/ui.jsx'

export function Avatar({ nombre, grande = false }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-bosque-100 font-display font-semibold text-bosque-800 ${
        grande ? 'h-16 w-16 text-2xl' : 'h-11 w-11 text-base'
      }`}
      aria-hidden="true"
    >
      {iniciales(nombre)}
    </span>
  )
}

/** Usuario de la lista con los libros que tiene prestados. Toda la tarjeta enlaza a su detalle. */
export default function TarjetaUsuario({ usuario }) {
  const { id, nombre, email, tipo, prestamosActivos, prestamosVencidos, librosPrestados = [] } = usuario
  return (
    <li>
      <Link
        to={`/usuarios/${id}`}
        className="flex h-full items-start gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-papel-200 transition hover:-translate-y-0.5 hover:ring-bosque-500 focus-visible:outline-2 focus-visible:outline-bosque-500"
        data-cy="tarjeta-usuario"
      >
        <Avatar nombre={nombre} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold text-tinta-900">{nombre}</p>
          <p className="truncate text-sm text-tinta-500">{email}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Insignia tono="info">{tipo}</Insignia>
            <Insignia tono={prestamosActivos ? 'ok' : 'neutro'}>
              {prestamosActivos
                ? plural(prestamosActivos, 'libro prestado', 'libros prestados')
                : 'Sin préstamos'}
            </Insignia>
            {prestamosVencidos > 0 && (
              <Insignia tono="alerta">{plural(prestamosVencidos, 'vencido', 'vencidos')}</Insignia>
            )}
          </div>
          {librosPrestados.length > 0 && (
            <ul
              className="mt-3 space-y-1 border-t border-papel-100 pt-3"
              aria-label={`Libros prestados a ${nombre}`}
            >
              {librosPrestados.map((libro) => (
                <li key={libro.id} className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate text-tinta-900">{libro.titulo}</span>
                  <span
                    className={`shrink-0 text-xs ${libro.vencido ? 'font-semibold text-terracota-600' : 'text-tinta-500'}`}
                  >
                    {libro.vencido ? 'vencido' : 'hasta'} {formatearFecha(libro.fechaDevolucion)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>
    </li>
  )
}
