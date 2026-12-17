import { Link } from 'react-router-dom'

export default function NoEncontrado() {
  return (
    <section className="mx-auto max-w-lg py-16 text-center">
      <p className="font-display text-7xl font-semibold text-terracota-500">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">Esta página no está en el catálogo</h1>
      <p className="mt-2 text-tinta-500">
        Puede que el enlace esté mal escrito o que la página ya no exista.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-xl bg-bosque-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-bosque-800"
      >
        Volver al inicio
      </Link>
    </section>
  )
}
