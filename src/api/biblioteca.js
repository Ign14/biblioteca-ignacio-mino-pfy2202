// Servicios del backend de la biblioteca.
// REST: resumen y usuarios con sus préstamos. GraphQL: géneros y catálogo de libros.
import { consultarGraphql, pedirJson } from './http.js'

// ── REST ───────────────────────────────────────────────────────────────

/** GET /api/resumen → totales de la colección y de los préstamos. */
export const obtenerResumen = () => pedirJson('api/resumen')

/** GET /api/usuarios → usuarios con la cantidad de préstamos en curso. */
export const obtenerUsuarios = () => pedirJson('api/usuarios')

/** GET /api/usuarios/:id → usuario con sus préstamos (libro, fechas y estado). */
export const obtenerUsuario = (id) => pedirJson(`api/usuarios/${encodeURIComponent(id)}`)

// ── GraphQL ────────────────────────────────────────────────────────────

export const CONSULTA_GENEROS = /* GraphQL */ `
  query Generos {
    generos {
      nombre
      totalLibros
    }
  }
`

export const CONSULTA_CATALOGO = /* GraphQL */ `
  query Catalogo($genero: String, $limite: Int) {
    catalogo(genero: $genero, limite: $limite) {
      genero
      total
      libros {
        id
        titulo
        autor
        isbn
        anio
        copiasTotales
        copiasPrestadas
        copiasDisponibles
        prestamosActivos {
          id
          fechaPrestamo
          fechaDevolucion
          vencido
          usuario {
            id
            nombre
          }
        }
      }
    }
  }
`

/** Máximo de libros que se muestran por género. */
export const LIBROS_POR_GENERO = 10

export async function obtenerGeneros() {
  const { generos } = await consultarGraphql(CONSULTA_GENEROS)
  return generos
}

/** Secciones del catálogo: una por género, o solo la del género indicado. */
export async function obtenerCatalogo(genero = null) {
  const { catalogo } = await consultarGraphql(CONSULTA_CATALOGO, { genero, limite: LIBROS_POR_GENERO })
  return catalogo
}
