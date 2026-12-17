// Publica /dist en la rama gh-pages.
// Usa una carpeta de caché con ruta corta: en Windows la ruta por defecto
// (node_modules/.cache/gh-pages/...) puede superar el límite de 260 caracteres.
import os from 'node:os'
import path from 'node:path'

process.env.CACHE_DIR = path.join(os.tmpdir(), 'ghp')
const { publish } = await import('gh-pages')

publish('dist', { dotfiles: true }, (err) => {
  if (err) {
    console.error('Error al publicar:', err.message)
    process.exit(1)
  }
  console.warn('Publicado en la rama gh-pages ✔')
})
