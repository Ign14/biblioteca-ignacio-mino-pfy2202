import {
  LIBROS_POR_GENERO,
  obtenerCatalogo,
  obtenerGeneros,
  obtenerResumen,
  obtenerUsuario,
  obtenerUsuarios,
} from './biblioteca.js'

describe('API REST', () => {
  test('resumen: totales de la colección y de los préstamos', async () => {
    const resumen = await obtenerResumen()
    expect(resumen).toEqual({
      fechaCorte: '2026-12-15',
      totalLibros: 46,
      totalGeneros: 6,
      totalCopias: 120,
      copiasPrestadas: 30,
      usuarios: 12,
      usuariosConPrestamos: 11,
      prestamosVencidos: 9,
    })
  })

  test('usuarios: cada uno con sus préstamos en curso y vencidos', async () => {
    const usuarios = await obtenerUsuarios()
    expect(usuarios).toHaveLength(12)
    expect(usuarios[0]).toEqual({
      id: 'U01',
      nombre: 'Camila Fuentes',
      email: 'camila.fuentes@ejemplo.cl',
      tipo: 'Estudiante',
      socioDesde: expect.any(String),
      prestamosActivos: 3,
      prestamosVencidos: 1,
      librosPrestados: expect.arrayContaining([
        { id: 'L001', titulo: 'Cien años de soledad', fechaDevolucion: expect.any(String), vencido: false },
      ]),
    })
    expect(usuarios[0].librosPrestados).toHaveLength(3)
    expect(usuarios[0].librosPrestados.filter((l) => l.vencido)).toHaveLength(1)
    expect(usuarios.find((u) => u.id === 'U12')).toMatchObject({ prestamosActivos: 0, librosPrestados: [] })
  })

  test('detalle de usuario: libro (título, autor, ISBN) y fechas de préstamo y devolución', async () => {
    const usuario = await obtenerUsuario('U02')
    expect(usuario.nombre).toBe('Matías Rojas')
    expect(usuario.prestamos).toHaveLength(5)
    const [prestamo] = usuario.prestamos
    expect(prestamo).toEqual({
      id: expect.any(String),
      libro: {
        id: expect.any(String),
        titulo: expect.any(String),
        autor: expect.any(String),
        isbn: expect.stringMatching(/^978-956-\d{4}-\d{2}-\d$/),
        genero: expect.any(String),
      },
      fechaPrestamo: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      fechaDevolucion: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      fechaEntrega: null,
      estado: 'al-dia',
    })
    expect(usuario.prestamos.map((p) => p.estado)).toEqual([
      'al-dia',
      'al-dia',
      'al-dia',
      'vencido',
      'devuelto',
    ])
  })

  test('un usuario inexistente responde 404', async () => {
    await expect(obtenerUsuario('U99')).rejects.toMatchObject({ status: 404 })
  })
})

describe('API GraphQL', () => {
  test('géneros con la cantidad de libros de cada uno', async () => {
    const generos = await obtenerGeneros()
    expect(generos).toEqual([
      { nombre: 'Novela', totalLibros: 13 },
      { nombre: 'Ciencia ficción', totalLibros: 7 },
      { nombre: 'Fantasía', totalLibros: 8 },
      { nombre: 'Misterio', totalLibros: 7 },
      { nombre: 'Poesía', totalLibros: 5 },
      { nombre: 'Historia y ensayo', totalLibros: 6 },
    ])
  })

  test('el catálogo entrega como máximo 10 libros por género', async () => {
    const [novela] = await obtenerCatalogo('Novela')
    expect(LIBROS_POR_GENERO).toBe(10)
    expect(novela.total).toBe(13)
    expect(novela.libros).toHaveLength(10)
  })

  test('sin género devuelve una sección por género, cada una con su máximo', async () => {
    const secciones = await obtenerCatalogo()
    expect(secciones.map((s) => s.genero)).toHaveLength(6)
    secciones.forEach((s) => expect(s.libros.length).toBeLessThanOrEqual(10))
  })

  test('cada libro trae copias prestadas/disponibles y quién tiene las copias', async () => {
    const [novela] = await obtenerCatalogo('Novela')
    const cienAnios = novela.libros.find((l) => l.titulo === 'Cien años de soledad')
    expect(cienAnios).toMatchObject({
      autor: 'Gabriel García Márquez',
      copiasTotales: 3,
      copiasPrestadas: 3,
      copiasDisponibles: 0,
    })
    expect(cienAnios.prestamosActivos.map((p) => p.usuario.nombre)).toEqual([
      'Camila Fuentes',
      'Valentina Soto',
      'Fernanda Morales',
    ])
    novela.libros.forEach((l) => {
      expect(l.copiasPrestadas + l.copiasDisponibles).toBe(l.copiasTotales)
      expect(l.prestamosActivos).toHaveLength(l.copiasPrestadas)
    })
  })

  test('un género inexistente se informa como 404', async () => {
    await expect(obtenerCatalogo('Terror')).rejects.toMatchObject({ status: 404 })
  })
})
