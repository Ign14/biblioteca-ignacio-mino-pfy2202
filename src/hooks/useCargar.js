import { useCallback, useEffect } from 'react'
import { useDispatch } from 'react-redux'

/**
 * Despacha un thunk de carga al montar el componente (y cuando cambia `argumento`).
 * Si los datos ya están en el store, el thunk no hace la petición (ver `debeCargar`).
 * Devuelve `reintentar`, que vuelve a despachar el thunk tras un error.
 */
export function useCargar(thunk, argumento) {
  const dispatch = useDispatch()
  const cargar = useCallback(() => dispatch(thunk(argumento)), [dispatch, thunk, argumento])
  useEffect(() => {
    cargar()
  }, [cargar])
  return cargar
}
