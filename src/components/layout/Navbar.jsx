import { Link, NavLink } from 'react-router-dom'

const ENLACES = [
  { to: '/', texto: 'Inicio', end: true },
  { to: '/usuarios', texto: 'Usuarios' },
  { to: '/libros', texto: 'Libros' },
]

/** Logotipo: tres lomos de libro. */
export function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#f7f1e6" />
      <rect x="7" y="8" width="4" height="16" rx="1" fill="#1b3a30" />
      <rect x="12.5" y="10" width="4" height="14" rx="1" fill="#c8643a" />
      <rect x="18" y="8.5" width="4" height="15.5" rx="1" fill="#3d7a62" transform="rotate(12 20 16)" />
    </svg>
  )
}

export default function Navbar() {
  const clase = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? 'bg-white/15 text-white' : 'text-bosque-100 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-30 bg-bosque-800/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" aria-label="Lecturas para Todos, inicio" className="flex items-center gap-2.5">
          <Logo />
          <span className="hidden font-display text-lg font-semibold text-white sm:inline">
            Lecturas para Todos
          </span>
        </Link>
        <nav aria-label="Principal">
          <ul className="flex items-center gap-1">
            {ENLACES.map((e) => (
              <li key={e.to}>
                <NavLink to={e.to} end={e.end} className={clase}>
                  {e.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
