import TarjetaLibro from './TarjetaLibro.jsx'
import { colorGenero } from './generos.js'

/** Un género con sus libros (máximo 10, los entrega así el backend). */
export default function SeccionGenero({ seccion }) {
  const { genero, total, libros } = seccion
  const prestadas = libros.reduce((s, l) => s + l.copiasPrestadas, 0)
  const disponibles = libros.reduce((s, l) => s + l.copiasDisponibles, 0)
  const id = `genero-${genero.replace(/\s+/g, '-').toLowerCase()}`

  return (
    <section aria-labelledby={id} className="scroll-mt-24" data-cy="seccion-genero">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-papel-200 pb-3">
        <h2 id={id} className="flex items-center gap-3 font-display text-2xl font-semibold text-tinta-900">
          <span className={`h-7 w-2.5 rounded-sm ${colorGenero(genero).lomo}`} aria-hidden="true" />
          {genero}
        </h2>
        <p className="text-sm text-tinta-500">
          Mostrando {libros.length} de {total} libros · {prestadas} copias prestadas · {disponibles}{' '}
          disponibles
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {libros.map((libro) => (
          <TarjetaLibro key={libro.id} libro={libro} genero={genero} />
        ))}
      </div>
    </section>
  )
}
