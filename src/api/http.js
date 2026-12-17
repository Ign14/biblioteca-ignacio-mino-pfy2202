/** Error de API con un mensaje pensado para mostrarse al usuario. */
export class ApiError extends Error {
  constructor(mensaje, { status = 0, causa } = {}) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.cause = causa
  }
}

const MENSAJES_HTTP = {
  404: 'El recurso solicitado no existe.',
  500: 'El servidor tuvo un problema. Intenta nuevamente en unos segundos.',
  503: 'El servicio no está disponible en este momento.',
}

/** URL absoluta a partir de una ruta relativa al sitio (funciona en gh-pages y en pruebas). */
export const urlApi = (ruta) => new URL(ruta, document.baseURI).toString()

export async function pedirJson(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(urlApi(ruta), {
      ...opciones,
      headers: { 'Content-Type': 'application/json', ...opciones.headers },
    })
  } catch (causa) {
    throw new ApiError('No pudimos conectarnos al servidor. Revisa tu conexión.', { causa })
  }
  if (!respuesta.ok) {
    const mensaje = MENSAJES_HTTP[respuesta.status] ?? `Error inesperado (${respuesta.status}).`
    throw new ApiError(mensaje, { status: respuesta.status })
  }
  return respuesta.json()
}

/** Ejecuta una consulta GraphQL y devuelve `data`, o lanza ApiError si hay `errors`. */
export async function consultarGraphql(query, variables) {
  const { data, errors } = await pedirJson('graphql', {
    method: 'POST',
    body: JSON.stringify({ query, variables }),
  })
  if (errors?.length) {
    const [{ message, extensions }] = errors
    throw new ApiError(message, { status: extensions?.code === 'NOT_FOUND' ? 404 : 200 })
  }
  return data
}
