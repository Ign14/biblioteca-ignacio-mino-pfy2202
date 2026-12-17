import { formatearFecha } from '../../utils/formato.js'
import { Insignia } from '../ui/ui.jsx'

const ESTADOS = {
  'al-dia': { texto: 'Al día', tono: 'ok' },
  vencido: { texto: 'Vencido', tono: 'alerta' },
  devuelto: { texto: 'Devuelto', tono: 'neutro' },
}

export const EstadoPrestamo = ({ estado }) => (
  <Insignia tono={ESTADOS[estado].tono}>{ESTADOS[estado].texto}</Insignia>
)

/**
 * Préstamos de un usuario: libro (título, autor, ISBN) y fechas.
 * Tabla en pantallas medianas o más grandes; tarjetas apiladas en el teléfono.
 */
export default function TablaPrestamos({ prestamos, titulo }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-papel-200 md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{titulo}</caption>
          <thead className="bg-papel-100 text-xs tracking-wide text-tinta-500 uppercase">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Libro
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                ISBN
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Préstamo
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Devolución
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Estado
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-papel-100">
            {prestamos.map((p) => (
              <tr key={p.id} data-cy="fila-prestamo">
                <td className="px-4 py-3">
                  <p className="font-semibold text-tinta-900">{p.libro.titulo}</p>
                  <p className="text-tinta-500">{p.libro.autor}</p>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-tinta-700">{p.libro.isbn}</td>
                <td className="px-4 py-3 whitespace-nowrap">{formatearFecha(p.fechaPrestamo)}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatearFecha(p.fechaDevolucion)}
                  {p.fechaEntrega && (
                    <span className="block text-xs text-tinta-500">
                      entregado {formatearFecha(p.fechaEntrega)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <EstadoPrestamo estado={p.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden" aria-label={titulo}>
        {prestamos.map((p) => (
          <li key={p.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-papel-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-tinta-900">{p.libro.titulo}</p>
                <p className="text-sm text-tinta-500">{p.libro.autor}</p>
              </div>
              <EstadoPrestamo estado={p.estado} />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="col-span-2">
                <dt className="text-tinta-500">ISBN</dt>
                <dd className="font-mono text-tinta-700">{p.libro.isbn}</dd>
              </div>
              <div>
                <dt className="text-tinta-500">Préstamo</dt>
                <dd className="font-medium">{formatearFecha(p.fechaPrestamo)}</dd>
              </div>
              <div>
                <dt className="text-tinta-500">{p.fechaEntrega ? 'Entregado' : 'Devolución'}</dt>
                <dd className="font-medium">{formatearFecha(p.fechaEntrega ?? p.fechaDevolucion)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}
