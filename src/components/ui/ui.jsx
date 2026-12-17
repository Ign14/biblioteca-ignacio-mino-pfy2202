// Componentes de interfaz reutilizables (Tailwind CSS).
import { Link } from 'react-router-dom'

/** Indicador de carga accesible con tarjetas "esqueleto". */
export function Cargando({ texto = 'Cargando…', tarjetas = 3 }) {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <p className="flex items-center gap-2 text-sm font-medium text-tinta-500">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-bosque-100 border-t-bosque-600"
          aria-hidden="true"
        />
        {texto}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: tarjetas }, (_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-papel-100" />
        ))}
      </div>
    </div>
  )
}

/** Mensaje de error con botón para reintentar y una salida alternativa opcional. */
export function MensajeError({ titulo = 'No pudimos cargar la información', mensaje, onReintentar, enlace }) {
  return (
    <div role="alert" className="rounded-2xl border border-terracota-100 bg-white p-6 shadow-sm">
      <h2 className="font-display text-lg font-semibold text-terracota-700">{titulo}</h2>
      <p className="mt-1 text-sm text-tinta-700">{mensaje}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {onReintentar && (
          <Boton onClick={onReintentar} variante="primario">
            Reintentar
          </Boton>
        )}
        {enlace && (
          <Link
            to={enlace.to}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-bosque-700 underline-offset-4 hover:underline"
          >
            {enlace.texto}
          </Link>
        )}
      </div>
    </div>
  )
}

/** Mensaje para listas sin resultados. */
export function EstadoVacio({ titulo, children }) {
  return (
    <div className="rounded-2xl border border-dashed border-papel-300 bg-white/60 p-8 text-center">
      <p className="font-display text-lg font-semibold text-tinta-900">{titulo}</p>
      {children && <div className="mt-2 text-sm text-tinta-500">{children}</div>}
    </div>
  )
}

const VARIANTES_BOTON = {
  primario: 'bg-bosque-700 text-white hover:bg-bosque-800',
  secundario: 'border border-papel-300 bg-white text-tinta-700 hover:border-bosque-500 hover:text-bosque-700',
}

export function Boton({ variante = 'secundario', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bosque-500 ${VARIANTES_BOTON[variante]} ${className}`}
      {...props}
    />
  )
}

const TONOS_INSIGNIA = {
  neutro: 'bg-papel-100 text-tinta-700',
  ok: 'bg-bosque-50 text-bosque-700',
  alerta: 'bg-terracota-100 text-terracota-700',
  info: 'bg-white text-tinta-700 ring-1 ring-papel-300',
}

/** Etiqueta pequeña de estado. */
export function Insignia({ tono = 'neutro', children, ...props }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONOS_INSIGNIA[tono]}`}
      {...props}
    >
      {children}
    </span>
  )
}

/** Tarjeta con un indicador numérico. */
export function Estadistica({ valor, etiqueta, detalle, destacado = false }) {
  return (
    <div
      className={`rounded-2xl p-5 ${destacado ? 'bg-bosque-800 text-white' : 'bg-white text-tinta-900 ring-1 ring-papel-200'}`}
    >
      <p className="font-display text-3xl font-semibold">{valor}</p>
      <p className={`mt-1 text-sm font-medium ${destacado ? 'text-bosque-100' : 'text-tinta-700'}`}>
        {etiqueta}
      </p>
      {detalle && (
        <p className={`mt-0.5 text-xs ${destacado ? 'text-bosque-100/80' : 'text-tinta-500'}`}>{detalle}</p>
      )}
    </div>
  )
}

/** Título de página con bajada opcional. */
export function EncabezadoPagina({ antetitulo, titulo, children }) {
  return (
    <header className="mb-8">
      {antetitulo && (
        <p className="text-xs font-semibold tracking-[0.18em] text-terracota-600 uppercase">{antetitulo}</p>
      )}
      <h1 className="mt-1 font-display text-3xl font-semibold text-tinta-900 sm:text-4xl">{titulo}</h1>
      {children && <div className="mt-2 max-w-2xl text-tinta-500">{children}</div>}
    </header>
  )
}
