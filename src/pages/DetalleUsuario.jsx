import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useCargar } from '../hooks/useCargar.js'
import { cargarUsuario, seleccionarDetalleUsuario } from '../store/usuariosSlice.js'
import { Cargando, EstadoVacio, Estadistica, MensajeError } from '../components/ui/ui.jsx'
import { Avatar } from '../components/usuarios/TarjetaUsuario.jsx'
import TablaPrestamos from '../components/usuarios/TablaPrestamos.jsx'
import { formatearFecha } from '../utils/formato.js'

const Volver = () => (
  <Link to="/usuarios" className="mb-6 inline-flex text-sm font-semibold text-bosque-700 hover:underline">
    ← Volver a usuarios
  </Link>
)

export default function DetalleUsuario() {
  const { id } = useParams()
  const reintentar = useCargar(cargarUsuario, id)
  const { estado, datos: usuario, error } = useSelector((state) => seleccionarDetalleUsuario(state, id))

  if (estado === 'error') {
    return (
      <>
        <Volver />
        {error.status === 404 ? (
          <MensajeError
            titulo="Usuario no encontrado"
            mensaje={`No existe un usuario con el código ${id}.`}
            enlace={{ to: '/usuarios', texto: 'Ver todos los usuarios' }}
          />
        ) : (
          <MensajeError mensaje={error.mensaje} onReintentar={reintentar} />
        )}
      </>
    )
  }
  if (estado !== 'exito') return <Cargando texto="Cargando préstamos del usuario…" tarjetas={3} />

  const enCurso = usuario.prestamos.filter((p) => p.estado !== 'devuelto')
  const historial = usuario.prestamos.filter((p) => p.estado === 'devuelto')
  const vencidos = enCurso.filter((p) => p.estado === 'vencido').length

  return (
    <>
      <Volver />
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar nombre={usuario.nombre} grande />
        <div>
          <h1 className="font-display text-3xl font-semibold text-tinta-900 sm:text-4xl">{usuario.nombre}</h1>
          <p className="text-tinta-500">
            {usuario.tipo} · {usuario.email} · socio desde {formatearFecha(usuario.socioDesde)}
          </p>
        </div>
      </header>

      <div className="mb-10 grid grid-cols-3 gap-3 sm:gap-4">
        <Estadistica destacado valor={enCurso.length} etiqueta="En préstamo" />
        <Estadistica valor={vencidos} etiqueta="Vencidos" />
        <Estadistica valor={historial.length} etiqueta="Devueltos" />
      </div>

      <section aria-labelledby="titulo-en-curso" className="mb-10">
        <h2 id="titulo-en-curso" className="mb-4 font-display text-2xl font-semibold">
          Libros prestados
        </h2>
        {enCurso.length === 0 ? (
          <EstadoVacio titulo="No tiene libros prestados">
            Datos al {formatearFecha(usuario.fechaCorte)}.
          </EstadoVacio>
        ) : (
          <TablaPrestamos prestamos={enCurso} titulo="Libros prestados" />
        )}
      </section>

      <section aria-labelledby="titulo-historial">
        <h2 id="titulo-historial" className="mb-4 font-display text-2xl font-semibold">
          Historial de préstamos
        </h2>
        {historial.length === 0 ? (
          <EstadoVacio titulo="Aún no ha devuelto libros" />
        ) : (
          <TablaPrestamos prestamos={historial} titulo="Historial de préstamos" />
        )}
      </section>
    </>
  )
}
