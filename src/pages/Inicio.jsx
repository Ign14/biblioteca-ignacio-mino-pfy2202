import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useCargar } from '../hooks/useCargar.js'
import { cargarResumen, seleccionarResumen } from '../store/resumenSlice.js'
import { cargarGeneros, seleccionarGeneros } from '../store/catalogoSlice.js'
import { Cargando, Estadistica, MensajeError } from '../components/ui/ui.jsx'
import { colorGenero } from '../components/libros/generos.js'
import { formatearFecha } from '../utils/formato.js'

function Resumen() {
  const reintentar = useCargar(cargarResumen)
  const { estado, datos, error } = useSelector(seleccionarResumen)

  if (estado === 'error') return <MensajeError mensaje={error.mensaje} onReintentar={reintentar} />
  if (estado !== 'exito') return <Cargando texto="Cargando el resumen de la biblioteca…" tarjetas={4} />

  return (
    <section aria-labelledby="titulo-resumen">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-resumen" className="font-display text-2xl font-semibold">
          La biblioteca hoy
        </h2>
        <p className="text-sm text-tinta-500">Datos al {formatearFecha(datos.fechaCorte)}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Estadistica
          destacado
          valor={`${datos.copiasPrestadas}/${datos.totalCopias}`}
          etiqueta="Copias prestadas"
          detalle={`${datos.totalCopias - datos.copiasPrestadas} disponibles en sala`}
        />
        <Estadistica
          valor={datos.totalLibros}
          etiqueta="Títulos en la colección"
          detalle={`${datos.totalGeneros} géneros literarios`}
        />
        <Estadistica
          valor={datos.usuariosConPrestamos}
          etiqueta="Usuarios con libros"
          detalle={`de ${datos.usuarios} usuarios registrados`}
        />
        <Estadistica
          valor={datos.prestamosVencidos}
          etiqueta="Préstamos vencidos"
          detalle="Pasaron su fecha de devolución"
        />
      </div>
    </section>
  )
}

function AccesoGeneros() {
  useCargar(cargarGeneros)
  const { estado, datos } = useSelector(seleccionarGeneros)
  if (estado !== 'exito') return null
  return (
    <section aria-labelledby="titulo-generos" className="mt-12">
      <h2 id="titulo-generos" className="font-display text-2xl font-semibold">
        Explorar por género
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {datos.map((g) => (
          <li key={g.nombre}>
            <Link
              to={`/libros?genero=${encodeURIComponent(g.nombre)}`}
              className="group flex h-full flex-col justify-between gap-6 rounded-2xl bg-white p-4 ring-1 ring-papel-200 transition hover:ring-bosque-500"
            >
              <span className={`h-10 w-2.5 rounded-sm ${colorGenero(g.nombre).lomo}`} aria-hidden="true" />
              <span>
                <span className="block font-semibold text-tinta-900 group-hover:text-bosque-700">
                  {g.nombre}
                </span>
                <span className="text-xs text-tinta-500">{g.totalLibros} libros</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Inicio() {
  return (
    <>
      <section className="relative mb-12 overflow-hidden rounded-3xl bg-bosque-800 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-terracota-100 uppercase">
            Biblioteca comunitaria
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight font-semibold sm:text-5xl">
            Lecturas para Todos
          </h1>
          <p className="mt-4 text-bosque-100">
            Revisa qué libros tiene cada usuario, cuándo debe devolverlos y cuántas copias quedan disponibles
            en cada género.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/usuarios"
              className="rounded-xl bg-terracota-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-terracota-600"
            >
              Ver usuarios y préstamos
            </Link>
            <Link
              to="/libros"
              className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/20"
            >
              Ver libros por género
            </Link>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -right-6 bottom-0 hidden h-full items-end gap-2 pr-10 md:flex"
          aria-hidden="true"
        >
          {[
            ['h-44', 'bg-terracota-500'],
            ['h-56', 'bg-papel-100'],
            ['h-36', 'bg-bosque-500'],
            ['h-52', 'bg-papel-300'],
            ['h-40', 'bg-terracota-600'],
            ['h-60', 'bg-papel-200'],
            ['h-48', 'bg-bosque-600'],
          ].map(([alto, color], i) => (
            <span key={i} className={`w-9 rounded-t-md ${alto} ${color} opacity-80`} />
          ))}
        </div>
      </section>
      <Resumen />
      <AccesoGeneros />
    </>
  )
}
