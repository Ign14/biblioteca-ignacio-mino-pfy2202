import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Inicio from './pages/Inicio.jsx'
import Usuarios from './pages/Usuarios.jsx'
import DetalleUsuario from './pages/DetalleUsuario.jsx'
import Libros from './pages/Libros.jsx'
import NoEncontrado from './pages/NoEncontrado.jsx'

/** Rutas de la aplicación (React Router). Todas comparten el Layout con la barra de navegación. */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="usuarios/:id" element={<DetalleUsuario />} />
        <Route path="libros" element={<Libros />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  )
}
