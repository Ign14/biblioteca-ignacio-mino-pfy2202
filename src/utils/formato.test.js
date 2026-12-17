import { formatearFecha, iniciales, normalizar, plural } from './formato.js'

describe('formato', () => {
  test.each([
    ['2026-12-05', '5 dic 2026'],
    ['2026-01-31', '31 ene 2026'],
    ['2026-09-10', '10 sept 2026'],
    [null, '—'],
  ])('formatearFecha(%p) → %p', (iso, esperado) => {
    expect(formatearFecha(iso)).toBe(esperado)
  })

  test('normalizar quita tildes y mayúsculas', () => {
    expect(normalizar('Matías Muñoz')).toBe('matias munoz')
  })

  test('plural usa singular, plural regular o plural propio', () => {
    expect(plural(1, 'libro')).toBe('1 libro')
    expect(plural(3, 'libro')).toBe('3 libros')
    expect(plural(2, 'libro prestado', 'libros prestados')).toBe('2 libros prestados')
  })

  test('iniciales toma las dos primeras palabras', () => {
    expect(iniciales('Camila Fuentes')).toBe('CF')
    expect(iniciales('ana  maría rojas')).toBe('AM')
  })
})
