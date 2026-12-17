// Color de lomo de cada género (identidad visual del catálogo).
const COLORES = {
  Novela: { lomo: 'bg-terracota-500', suave: 'bg-terracota-100 text-terracota-700' },
  'Ciencia ficción': { lomo: 'bg-sky-700', suave: 'bg-sky-100 text-sky-800' },
  Fantasía: { lomo: 'bg-violet-700', suave: 'bg-violet-100 text-violet-800' },
  Misterio: { lomo: 'bg-tinta-900', suave: 'bg-papel-200 text-tinta-900' },
  Poesía: { lomo: 'bg-rose-600', suave: 'bg-rose-100 text-rose-800' },
  'Historia y ensayo': { lomo: 'bg-amber-600', suave: 'bg-amber-100 text-amber-900' },
}

const POR_DEFECTO = { lomo: 'bg-bosque-600', suave: 'bg-bosque-50 text-bosque-700' }

export const colorGenero = (genero) => COLORES[genero] ?? POR_DEFECTO
