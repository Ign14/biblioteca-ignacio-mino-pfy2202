import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useCargar } from '../hooks/useCargar.js'
import {
  cargarCatalogo,
  cargarGeneros,
  seleccionarCatalogo,
  seleccionarGeneros,
} from '../store/catalogoSlice.js'
import { LIBROS_POR_GENERO } from '../api/biblioteca.js'
import { Cargando, EncabezadoPagina, MensajeError } from '../components/ui/ui.jsx'
import FiltroGeneros from '../components/libros/FiltroGeneros.jsx'
import SeccionGenero from '../components/libros/SeccionGenero.jsx'

function Catalogo({ genero }) {
  const reintentar = useCargar(cargarCatalogo, genero)
  const { estado, datos, error } = useSelector((state) => seleccionarCatalogo(state, genero))

  if (estado === 'error') {
    return error.status === 404 ? (
      <MensajeError
        titulo="Género no encontrado"
        mensaje={error.mensaje}
        enlace={{ to: '/libros', texto: 'Ver todos los géneros' }}
      />
    ) : (
      <MensajeError mensaje={error.mensaje} onReintentar={reintentar} />
    )
  }
  if (estado !== 'exito') return <Cargando texto="Cargando libros…" tarjetas={6} />

  return (
    <div className="space-y-12">
      {datos.map((seccion) => (
        <SeccionGenero key={seccion.genero} seccion={seccion} />
      ))}
    </div>
  )
}

export default function Libros() {
  const [params] = useSearchParams()
  const genero = params.get('genero')
  const reintentarGeneros = useCargar(cargarGeneros)
  const generos = useSelector(seleccionarGeneros)

  return (
    <>
      <EncabezadoPagina antetitulo="Catálogo" titulo={genero ?? 'Libros por género'}>
        Copias prestadas y disponibles de cada libro, y quién tiene hoy las copias prestadas. Se muestran
        hasta {LIBROS_POR_GENERO} libros por género.
      </EncabezadoPagina>

      <div className="mb-8">
        {generos.estado === 'exito' && <FiltroGeneros generos={generos.datos} seleccionado={genero} />}
        {generos.estado === 'error' && (
          <MensajeError
            titulo="No pudimos cargar los géneros"
            mensaje={generos.error.mensaje}
            onReintentar={reintentarGeneros}
          />
        )}
      </div>

      <Catalogo genero={genero} />
    </>
  )
}
