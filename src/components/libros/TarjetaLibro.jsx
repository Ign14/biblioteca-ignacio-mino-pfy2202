import { Link } from 'react-router-dom'
import { formatearFecha, plural } from '../../utils/formato.js'
import { Insignia } from '../ui/ui.jsx'
import { colorGenero } from './generos.js'

/** Barra de copias: prestadas (terracota) sobre el total. */
export function BarraCopias({ prestadas, totales }) {
  const disponibles = totales - prestadas
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-tinta-900">{plural(prestadas, 'prestada')}</span>
        <span className={disponibles === 0 ? 'font-semibold text-terracota-600' : 'text-bosque-700'}>
          {disponibles === 0 ? 'Sin copias disponibles' : plural(disponibles, 'disponible')}
        </span>
      </div>
      <div
        className="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full"
        role="img"
        aria-label={`${prestadas} de ${totales} copias prestadas`}
      >
        {Array.from({ length: totales }, (_, i) => (
          <span key={i} className={`flex-1 ${i < prestadas ? 'bg-terracota-500' : 'bg-bosque-100'}`} />
        ))}
      </div>
    </div>
  )
}

/** Libro del catálogo: datos, copias y usuarios que tienen copias prestadas. */
export default function TarjetaLibro({ libro, genero }) {
  const { titulo, autor, isbn, anio, copiasTotales, copiasPrestadas, prestamosActivos } = libro
  return (
    <article
      className="flex overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-papel-200"
      aria-labelledby={`libro-${libro.id}`}
      data-cy="tarjeta-libro"
    >
      <span className={`w-2 shrink-0 ${colorGenero(genero).lomo}`} aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div>
          <h3
            id={`libro-${libro.id}`}
            className="font-display text-lg leading-snug font-semibold text-tinta-900"
          >
            {titulo}
          </h3>
          <p className="text-sm text-tinta-700">
            {autor} · {anio}
          </p>
          <p className="mt-1 font-mono text-xs text-tinta-500">ISBN {isbn}</p>
        </div>

        <BarraCopias prestadas={copiasPrestadas} totales={copiasTotales} />

        <div className="border-t border-papel-100 pt-3">
          <h4 className="text-xs font-semibold tracking-wide text-tinta-500 uppercase">Copias prestadas a</h4>
          {prestamosActivos.length === 0 ? (
            <p className="mt-1 text-sm text-tinta-500">Ninguna copia prestada.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {prestamosActivos.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm"
                >
                  <Link
                    to={`/usuarios/${p.usuario.id}`}
                    className="font-medium text-bosque-700 underline-offset-4 hover:underline"
                  >
                    {p.usuario.nombre}
                  </Link>
                  <span className="flex items-center gap-1.5 text-xs text-tinta-500">
                    devuelve {formatearFecha(p.fechaDevolucion)}
                    {p.vencido && <Insignia tono="alerta">Vencido</Insignia>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  )
}
