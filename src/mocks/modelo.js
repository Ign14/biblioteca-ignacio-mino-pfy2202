// Lógica del backend mock: arma las respuestas a partir de los datos ficticios.
// La usan los handlers REST y GraphQL (src/mocks/handlers.js).
import { FECHA_CORTE, GENEROS, LIBROS, PRESTAMOS, USUARIOS } from './data.js'

/** Máximo de libros que se entregan por género (requisito del sistema). */
export const MAXIMO_POR_GENERO = 10

const porTitulo = (a, b) => a.titulo.localeCompare(b.titulo, 'es')

/** Estado de un préstamo respecto a la fecha de corte. */
export function estadoPrestamo(prestamo) {
  if (prestamo.fechaEntrega) return 'devuelto'
  return prestamo.fechaDevolucion < FECHA_CORTE ? 'vencido' : 'al-dia'
}

const activos = () => PRESTAMOS.filter((p) => !p.fechaEntrega)
const buscarLibro = (id) => LIBROS.find((l) => l.id === id)
const buscarUsuario = (id) => USUARIOS.find((u) => u.id === id)

// ── REST ───────────────────────────────────────────────────────────────

export function resumen() {
  const enCurso = activos()
  return {
    fechaCorte: FECHA_CORTE,
    totalLibros: LIBROS.length,
    totalGeneros: GENEROS.length,
    totalCopias: LIBROS.reduce((suma, l) => suma + l.copiasTotales, 0),
    copiasPrestadas: enCurso.length,
    usuarios: USUARIOS.length,
    usuariosConPrestamos: new Set(enCurso.map((p) => p.usuarioId)).size,
    prestamosVencidos: enCurso.filter((p) => estadoPrestamo(p) === 'vencido').length,
  }
}

export function listaUsuarios() {
  return USUARIOS.map((u) => {
    const enCurso = activos().filter((p) => p.usuarioId === u.id)
    return {
      ...u,
      prestamosActivos: enCurso.length,
      prestamosVencidos: enCurso.filter((p) => estadoPrestamo(p) === 'vencido').length,
      // Libros que tiene hoy en préstamo (resumen para la lista; el detalle trae ISBN y fechas)
      librosPrestados: enCurso.map((p) => ({
        id: p.libroId,
        titulo: buscarLibro(p.libroId).titulo,
        fechaDevolucion: p.fechaDevolucion,
        vencido: estadoPrestamo(p) === 'vencido',
      })),
    }
  })
}

/** Usuario con todos sus préstamos (en curso primero, luego el historial). Null si no existe. */
export function detalleUsuario(id) {
  const usuario = buscarUsuario(id)
  if (!usuario) return null
  const prestamos = PRESTAMOS.filter((p) => p.usuarioId === id)
    .map((p) => {
      const { titulo, autor, isbn, genero } = buscarLibro(p.libroId)
      return {
        id: p.id,
        libro: { id: p.libroId, titulo, autor, isbn, genero },
        fechaPrestamo: p.fechaPrestamo,
        fechaDevolucion: p.fechaDevolucion,
        fechaEntrega: p.fechaEntrega,
        estado: estadoPrestamo(p),
      }
    })
    .sort((a, b) => b.fechaPrestamo.localeCompare(a.fechaPrestamo))
  return { ...usuario, fechaCorte: FECHA_CORTE, prestamos }
}

// ── GraphQL ────────────────────────────────────────────────────────────

/** Libro con sus copias prestadas/disponibles y los usuarios que tienen copias. */
export function libroConCopias(libro) {
  const enCurso = activos().filter((p) => p.libroId === libro.id)
  return {
    ...libro,
    copiasPrestadas: enCurso.length,
    copiasDisponibles: libro.copiasTotales - enCurso.length,
    prestamosActivos: enCurso.map((p) => ({
      id: p.id,
      usuario: buscarUsuario(p.usuarioId),
      fechaPrestamo: p.fechaPrestamo,
      fechaDevolucion: p.fechaDevolucion,
      vencido: estadoPrestamo(p) === 'vencido',
    })),
  }
}

export function generos() {
  return GENEROS.map((nombre) => ({ nombre, totalLibros: LIBROS.filter((l) => l.genero === nombre).length }))
}

/**
 * Catálogo agrupado por género. Cada sección entrega como máximo 10 libros
 * (ordenados por título); `total` indica cuántos tiene el género en la colección.
 */
export function catalogo({ genero, limite = MAXIMO_POR_GENERO } = {}) {
  const tope = Math.min(Math.max(limite, 1), MAXIMO_POR_GENERO)
  const elegidos = genero ? [genero] : GENEROS
  return elegidos.map((nombre) => {
    const delGenero = LIBROS.filter((l) => l.genero === nombre).sort(porTitulo)
    return { genero: nombre, total: delGenero.length, libros: delGenero.slice(0, tope).map(libroConCopias) }
  })
}
