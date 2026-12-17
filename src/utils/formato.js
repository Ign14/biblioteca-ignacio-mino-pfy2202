const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']

/** '2026-12-05' → '5 dic 2026'. Se lee la fecha como texto para no depender de la zona horaria. */
export function formatearFecha(iso) {
  if (!iso) return '—'
  const [anio, mes, dia] = iso.split('-').map(Number)
  return `${dia} ${MESES[mes - 1]} ${anio}`
}

/** Texto en minúsculas y sin tildes, para búsquedas. */
export const normalizar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/** Pluraliza: plural(1, 'libro') → '1 libro'; plural(3, 'libro') → '3 libros'. */
export const plural = (n, singular, pluralTexto = `${singular}s`) =>
  `${n} ${n === 1 ? singular : pluralTexto}`

/** Iniciales para el avatar: 'Camila Fuentes' → 'CF'. */
export const iniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
