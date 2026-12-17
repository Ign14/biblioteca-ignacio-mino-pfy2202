import { delay, graphql, http, HttpResponse } from 'msw'
import { buildSchema, graphql as ejecutarGraphql, GraphQLError } from 'graphql'
import { GENEROS } from './data.js'
import { catalogo, detalleUsuario, generos, listaUsuarios, resumen } from './modelo.js'

// ── Esquema GraphQL ──────────────────────────────────────────────────────
// Se ejecuta con el paquete `graphql`: valida la consulta y devuelve solo los campos pedidos.
const schema = buildSchema(/* GraphQL */ `
  type Usuario {
    id: ID!
    nombre: String!
    tipo: String!
  }

  "Préstamo en curso de una copia del libro"
  type PrestamoActivo {
    id: ID!
    usuario: Usuario!
    fechaPrestamo: String!
    fechaDevolucion: String!
    vencido: Boolean!
  }

  type Libro {
    id: ID!
    titulo: String!
    autor: String!
    isbn: String!
    genero: String!
    anio: Int!
    copiasTotales: Int!
    copiasPrestadas: Int!
    copiasDisponibles: Int!
    prestamosActivos: [PrestamoActivo!]!
  }

  type Genero {
    nombre: String!
    totalLibros: Int!
  }

  type SeccionGenero {
    genero: String!
    "Libros del género en toda la colección"
    total: Int!
    "Como máximo 10 libros, ordenados por título"
    libros: [Libro!]!
  }

  type Query {
    generos: [Genero!]!
    "Sin género devuelve una sección por cada género"
    catalogo(genero: String, limite: Int = 10): [SeccionGenero!]!
  }
`)

const rootValue = {
  generos,
  catalogo: ({ genero, limite }) => {
    if (genero && !GENEROS.includes(genero)) {
      throw new GraphQLError(`No existe el género «${genero}»`, { extensions: { code: 'NOT_FOUND' } })
    }
    return catalogo({ genero, limite })
  },
}

const responderGraphql = async ({ query, variables }) => {
  await delay()
  return HttpResponse.json(
    await ejecutarGraphql({ schema, source: query, rootValue, variableValues: variables }),
  )
}

export const handlers = [
  // ── REST ─────────────────────────────────────────────────────────────
  http.get('*/api/resumen', async () => {
    await delay()
    return HttpResponse.json(resumen())
  }),

  http.get('*/api/usuarios', async () => {
    await delay()
    return HttpResponse.json(listaUsuarios())
  }),

  http.get('*/api/usuarios/:id', async ({ params }) => {
    await delay()
    const usuario = detalleUsuario(params.id)
    return usuario
      ? HttpResponse.json(usuario)
      : HttpResponse.json({ mensaje: `No existe el usuario ${params.id}` }, { status: 404 })
  }),

  // ── GraphQL ──────────────────────────────────────────────────────────
  graphql.query('Generos', responderGraphql),
  graphql.query('Catalogo', responderGraphql),
]
