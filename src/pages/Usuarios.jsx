import { useSelector } from 'react-redux'
import { useCargar } from '../hooks/useCargar.js'
import {
  cargarUsuarios,
  seleccionarListaUsuarios,
  seleccionarUsuariosFiltrados,
} from '../store/usuariosSlice.js'
import { Cargando, EncabezadoPagina, EstadoVacio, MensajeError } from '../components/ui/ui.jsx'
import FiltrosUsuarios from '../components/usuarios/FiltrosUsuarios.jsx'
import TarjetaUsuario from '../components/usuarios/TarjetaUsuario.jsx'
import { plural } from '../utils/formato.js'

export default function Usuarios() {
  const reintentar = useCargar(cargarUsuarios)
  const { estado, datos, error } = useSelector(seleccionarListaUsuarios)
  const filtrados = useSelector(seleccionarUsuariosFiltrados)

  return (
    <>
      <EncabezadoPagina antetitulo="Préstamos" titulo="Usuarios">
        Elige un usuario para ver los libros que tiene prestados, con sus fechas de préstamo y devolución.
      </EncabezadoPagina>

      {estado === 'error' ? (
        <MensajeError mensaje={error.mensaje} onReintentar={reintentar} />
      ) : estado !== 'exito' ? (
        <Cargando texto="Cargando usuarios…" tarjetas={6} />
      ) : (
        <>
          <FiltrosUsuarios />
          <p className="mb-4 text-sm text-tinta-500" aria-live="polite">
            {filtrados.length === datos.length
              ? plural(datos.length, 'usuario')
              : `${filtrados.length} de ${plural(datos.length, 'usuario')}`}
          </p>
          {filtrados.length === 0 ? (
            <EstadoVacio titulo="Ningún usuario coincide con la búsqueda">
              Prueba con otro nombre o cambia el filtro.
            </EstadoVacio>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtrados.map((u) => (
                <TarjetaUsuario key={u.id} usuario={u} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
