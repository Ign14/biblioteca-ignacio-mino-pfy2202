import { configureStore } from '@reduxjs/toolkit'
import resumen from './resumenSlice.js'
import usuarios from './usuariosSlice.js'
import catalogo from './catalogoSlice.js'

/**
 * Crea el store de Redux. Es una función (y no un objeto único) para que cada
 * prueba parta con un estado limpio.
 *
 * Estado:
 *  - resumen:  totales de la biblioteca (REST)
 *  - usuarios: lista, detalle por id y filtros de búsqueda (REST)
 *  - catalogo: géneros y libros por género (GraphQL)
 */
export const crearStore = (estadoInicial) =>
  configureStore({ reducer: { resumen, usuarios, catalogo }, preloadedState: estadoInicial })
