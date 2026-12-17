# Lecturas para Todos · Gestión de préstamos

[![Calidad](https://github.com/Ign14/biblioteca-ignacio-mino-pfy2202/actions/workflows/calidad.yml/badge.svg)](https://github.com/Ign14/biblioteca-ignacio-mino-pfy2202/actions/workflows/calidad.yml)
![Cobertura unitaria](https://img.shields.io/badge/cobertura%20unitaria-100%25%20l%C3%ADneas-brightgreen)
![Cobertura E2E](https://img.shields.io/badge/cobertura%20E2E-99%25%20l%C3%ADneas-brightgreen)

Sistema web para la biblioteca **«Lecturas para Todos»**. Permite ver qué libros tiene prestados cada usuario, con sus fechas de préstamo y devolución, y revisar la colección por género literario: copias prestadas y disponibles de cada libro y quién tiene hoy las copias prestadas.

> **Asignatura:** Desarrollo Frontend II (PFY2202) — Duoc UC
> **Actividad:** Semana 9 · Evaluación Final Transversal
> **Autor:** Ignacio Miño Astorga

🔗 **Sitio publicado:** https://ign14.github.io/biblioteca-ignacio-mino-pfy2202/
📄 **Documento de entrega con capturas:** [docs/Ignacio_Mino_Astorga_PFY2202_EFT_Semana9_Documento.pdf](docs/Ignacio_Mino_Astorga_PFY2202_EFT_Semana9_Documento.pdf)

| Inicio (REST + GraphQL)             | Libros por género (GraphQL)                          |
| ----------------------------------- | ---------------------------------------------------- |
| ![Inicio](docs/capturas/inicio.png) | ![Libros de Novela](docs/capturas/libros-novela.png) |

| Usuarios (REST)                         | Préstamos de un usuario (REST)                                  | Teléfono                                                                                 |
| --------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ![Usuarios](docs/capturas/usuarios.png) | ![Préstamos de un usuario](docs/capturas/prestamos-usuario.png) | <img src="docs/capturas/movil-prestamos.png" alt="Préstamos en el teléfono" width="200"> |

---

## Funcionalidades

**Usuarios y libros prestados** (`/usuarios` y `/usuarios/:id`)

- Lista de usuarios con **los libros que tiene prestados cada uno** y su fecha de devolución, marcando los vencidos.
- Búsqueda por nombre o correo (sin importar tildes ni mayúsculas) y filtro: todos, con libros prestados o con préstamos vencidos.
- Detalle de cada usuario: nombre, tipo, correo y sus préstamos con **título, autor, ISBN, fecha de préstamo y fecha de devolución**. Separa los libros prestados del historial de préstamos ya devueltos, y marca cada préstamo como _Al día_, _Vencido_ o _Devuelto_.

**Filtro por género y libros disponibles** (`/libros?genero=…`)

- Filtro por género literario (Novela, Ciencia ficción, Fantasía, Misterio, Poesía, Historia y ensayo). El filtro queda en la URL, así se puede compartir o volver atrás.
- Se muestran **como máximo 10 libros por género**. Novela tiene 13 libros en la colección: la página indica «Mostrando 10 de 13 libros».
- Para cada libro: **copias prestadas y disponibles**, **título, autor, ISBN** y año, y los **usuarios que tienen copias prestadas** con su fecha de devolución. Cada nombre lleva a los préstamos de ese usuario.

**Inicio** (`/`): totales de la biblioteca (copias prestadas, títulos, usuarios con libros, préstamos vencidos) y acceso rápido a cada género.

**Otros:** página 404, mensajes de error claros con botón **Reintentar**, indicadores de carga, diseño responsivo (tablas que pasan a tarjetas en el teléfono) y navegación por teclado.

**Alcance:** sin login (se entra directo a la página principal) y solo consulta: no hay operaciones de creación, modificación ni eliminación.

---

## Tecnologías

| Área               | Herramienta                                                                             |
| ------------------ | --------------------------------------------------------------------------------------- |
| Interfaz           | HTML, CSS, JavaScript, **React 19** (Vite)                                              |
| Estilos            | **Tailwind CSS 4** (tema propio: colores, tipografías y diseño responsivo)              |
| Navegación         | **React Router 7** (`HashRouter`, rutas con parámetros y query string)                  |
| Estado             | **React Redux** con Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`) |
| Backend mock       | **MSW** (Mock Service Worker) con API **REST** y API **GraphQL**                        |
| Pruebas unitarias  | **Jest** + **React Testing Library** + `user-event`                                     |
| Pruebas end-to-end | **Cypress** + `@cypress/code-coverage` (Istanbul) para medir cobertura                  |
| Calidad            | ESLint, Prettier y GitHub Actions                                                       |

---

## Arquitectura

```
Componentes React ──useSelector / dispatch──▶ Store de Redux ──thunks──▶ src/api ──fetch──▶ Backend mock (MSW)
   (pages, components)                        resumen · usuarios · catalogo                  REST: /api/…
                                                                                               GraphQL: /graphql
```

### Backend mock (MSW)

El backend se simula con **[MSW](https://mswjs.io)**. Los mismos handlers (`src/mocks/handlers.js`) funcionan en dos lugares:

- **En el navegador:** un Service Worker (`public/mockServiceWorker.js`) responde las peticiones. Por eso el sitio funciona en GitHub Pages sin un servidor.
- **En Jest:** `setupServer` de `msw/node` responde las peticiones de las pruebas.

| Tipo    | Operación                                       | Respuesta                                                                                                                                                  |
| ------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REST    | `GET /api/resumen`                              | Totales: títulos, copias, copias prestadas, usuarios con préstamos, préstamos vencidos y fecha de los datos                                                |
| REST    | `GET /api/usuarios`                             | `[{ id, nombre, email, tipo, prestamosActivos, prestamosVencidos, librosPrestados: [{ titulo, fechaDevolucion, vencido }] }]`                              |
| REST    | `GET /api/usuarios/:id`                         | Usuario con `prestamos: [{ libro { titulo, autor, isbn, genero }, fechaPrestamo, fechaDevolucion, fechaEntrega, estado }]`; 404 si no existe               |
| GraphQL | `query Generos`                                 | `generos { nombre totalLibros }`                                                                                                                           |
| GraphQL | `query Catalogo($genero: String, $limite: Int)` | `catalogo { genero total libros { titulo autor isbn copiasPrestadas copiasDisponibles prestamosActivos { usuario { nombre } fechaDevolucion vencido } } }` |

La API GraphQL se ejecuta contra un **esquema real** (`buildSchema` y `graphql()` del paquete `graphql`): valida la consulta y devuelve solo los campos pedidos. El límite de **10 libros por género** se aplica en el servidor, aunque se pida un `limite` mayor. Un género inexistente responde un error `NOT_FOUND`.

```graphql
query Catalogo($genero: String, $limite: Int) {
  catalogo(genero: $genero, limite: $limite) {
    genero
    total
    libros {
      titulo
      autor
      isbn
      copiasPrestadas
      copiasDisponibles
      prestamosActivos {
        fechaDevolucion
        vencido
        usuario {
          nombre
        }
      }
    }
  }
}
```

Los datos son ficticios (`src/mocks/data.js`): 46 libros en 6 géneros, 12 usuarios y 48 préstamos. Los títulos y autores son reales; los ISBN, socios y préstamos son inventados. El estado de cada préstamo se calcula respecto a la fecha de corte de los datos (15-12-2026).

### Estado con Redux

| Slice      | Contenido                                              | Origen  |
| ---------- | ------------------------------------------------------ | ------- |
| `resumen`  | Totales de la biblioteca                               | REST    |
| `usuarios` | Lista, detalle por id, texto de búsqueda y filtro      | REST    |
| `catalogo` | Géneros y libros de cada género (guardados por género) | GraphQL |

- Cada carga usa `createAsyncThunk` y pasa por los estados `cargando → exito | error`.
- **Caché:** los thunks tienen una `condition` que evita volver a pedir lo que ya está en el store. Volver a un género o a un usuario ya visto no hace una nueva petición, y si dos componentes piden lo mismo a la vez sale una sola petición. Tras un error sí se permite reintentar.
- La búsqueda y el filtro de usuarios viven en Redux: se conservan al entrar al detalle de un usuario y volver.
- `seleccionarUsuariosFiltrados` es un selector memorizado (`createSelector`).

---

## Estructura

```
src/
├── api/            # http.js (fetch + errores), biblioteca.js (servicios REST y consultas GraphQL)
├── store/          # index.js (configureStore), resumenSlice, usuariosSlice, catalogoSlice, estadoCarga
├── mocks/          # data.js, modelo.js, handlers.js (REST + GraphQL), browser.js, server.js
├── hooks/          # useCargar.js (despacha el thunk de carga y entrega "reintentar")
├── components/
│   ├── ui/         # Cargando, MensajeError, EstadoVacio, Boton, Insignia, Estadistica, EncabezadoPagina
│   ├── layout/     # Layout, Navbar
│   ├── usuarios/   # TarjetaUsuario, FiltrosUsuarios, TablaPrestamos
│   └── libros/     # FiltroGeneros, SeccionGenero, TarjetaLibro (con BarraCopias)
├── pages/          # Inicio, Usuarios, DetalleUsuario, Libros, NoEncontrado
└── utils/          # formato.js (fechas, plurales, búsqueda sin tildes)
tests/
├── setupTests.js   # jest-dom + ciclo de vida del servidor MSW
├── utils.jsx       # renderApp(): app completa con Redux + MemoryRouter
└── integracion/    # flujos completos: navegación, usuarios, libros
cypress/e2e/        # 01-navegacion, 02-usuarios, 03-prestamos-usuario, 04-libros-por-genero, 05-responsivo
```

---

## Pruebas

| Tipo                             | Resultado                                                          |
| -------------------------------- | ------------------------------------------------------------------ |
| **Jest + React Testing Library** | 76 pruebas en 9 archivos, todas aprobadas                          |
| Cobertura unitaria               | **100 % sentencias · 100 % funciones · 100 % líneas · 97 % ramas** |
| **Cypress** (end-to-end)         | 19 pruebas en 5 archivos, todas aprobadas                          |
| Cobertura E2E                    | **98 % sentencias · 99 % funciones · 99 % líneas**                 |
| ESLint + Prettier                | 0 errores, 0 advertencias                                          |

La cobertura se mide sobre el código de la app; la carpeta `src/mocks/` (backend simulado) y `src/main.jsx` quedan fuera. Si la cobertura unitaria baja del 90 % o la E2E del 50 %, la ejecución falla (`coverageThreshold` en `jest.config.cjs` y `.nycrc.json`).

| Cobertura unitaria                                           | Cobertura E2E                                     |
| ------------------------------------------------------------ | ------------------------------------------------- |
| ![Cobertura unitaria](docs/capturas/cobertura-unitarias.png) | ![Cobertura E2E](docs/capturas/cobertura-e2e.png) |

### Unitarias e integradas (Jest + RTL + MSW)

| Archivo                               | Qué valida                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/api/http.test.js`                | Mensajes por código HTTP (404, 500, 503, otros), fallo de red y errores GraphQL                                          |
| `src/api/biblioteca.test.js`          | Contrato REST y GraphQL: totales, préstamos con ISBN y fechas, máximo 10 por género, copias y usuarios                   |
| `src/store/store.test.js`             | Thunks y reducers de los tres slices, caché sin peticiones repetidas, búsqueda y filtros, errores 404                    |
| `src/store/estadoCarga.test.js`       | Funciones compartidas de carga y manejo de errores                                                                       |
| `src/components/componentes.test.jsx` | Componentes: tarjetas de libro y usuario, barra de copias, filtro de géneros, tabla de préstamos                         |
| `src/utils/formato.test.js`           | Formato de fechas, plurales, iniciales y búsqueda sin tildes                                                             |
| `tests/integracion/*.test.jsx`        | Flujos con interacción real (`user-event`): navegación, búsqueda, detalle, filtro por género, errores con reintento, 404 |

Los errores del servidor se simulan en cada prueba con `server.use(...)` y `{ once: true }`; así también se verifica que **Reintentar** recupere los datos.

### End-to-end (Cypress)

| Spec                         | Flujo del usuario                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `01-navegacion.cy.js`        | Resumen del inicio, menú principal, acceso por género y página 404                                           |
| `02-usuarios.cy.js`          | Lista de usuarios, búsqueda sin tildes, filtros y limpiar                                                    |
| `03-prestamos-usuario.cy.js` | Préstamos con título, autor, ISBN y fechas; filtros conservados (Redux); usuario sin préstamos o inexistente |
| `04-libros-por-genero.cy.js` | Máximo 10 libros por género, filtro en la URL, copias y usuarios, enlace al usuario, género inexistente      |
| `05-responsivo.cy.js`        | Teléfono: menú, préstamos como tarjetas, sin desplazamiento horizontal                                       |

Las pruebas E2E se ejecutan contra el **build de producción** (`vite preview`) con el backend mock activo. Para medir su cobertura, `npm run e2e:cobertura` instrumenta el build con Istanbul (`vite-plugin-istanbul`), Cypress guarda lo que recorre cada prueba (`@cypress/code-coverage`) y `nyc` arma el reporte en `coverage-e2e/`.

---

## Instalación y uso

Requisitos: **Node.js 20 o superior**.

```bash
git clone https://github.com/Ign14/biblioteca-ignacio-mino-pfy2202.git
cd biblioteca-ignacio-mino-pfy2202
npm ci                  # instala exactamente lo del package-lock
npm run dev             # desarrollo → http://localhost:5173
```

| Comando                 | Qué hace                                                                         |
| ----------------------- | -------------------------------------------------------------------------------- |
| `npm test`              | Pruebas unitarias e integradas                                                   |
| `npm run test:coverage` | Pruebas + reporte de cobertura (`coverage/lcov-report/index.html`)               |
| `npm run e2e`           | Build + servidor + Cypress en modo headless                                      |
| `npm run e2e:cobertura` | Igual que `e2e`, midiendo la cobertura (`coverage-e2e/index.html`)               |
| `npm run cy:open`       | Cypress interactivo (antes: `npm run build && npm run preview` en otra terminal) |
| `npm run lint`          | ESLint                                                                           |
| `npm run format:check`  | Prettier                                                                         |
| `npm run quality`       | Lint, formato, cobertura unitaria y E2E con cobertura, en secuencia              |
| `npm run build`         | Build de producción en `dist/`                                                   |
| `npm run deploy`        | Publica `dist/` en la rama `gh-pages`                                            |

> El backend mock corre en un Service Worker: abre el sitio desde `http://localhost` o desde GitHub Pages, no como archivo local.
