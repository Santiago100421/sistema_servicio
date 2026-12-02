import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from '../services/api'

const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

export function DataProvider({ children }) {
  const [profesores, setProfesores] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [programas, setProgramas] = useState([])
  const [esAdmin, setEsAdmin] = useState(() => api.haySesion())
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(async () => {
    try {
      const [p, s, prog] = await Promise.all([
        api.getProfesores(),
        api.getSolicitudes(),
        api.getProgramas(),
      ])
      setProfesores(p)
      setSolicitudes(s)
      setProgramas(prog)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    recargar().finally(() => setCargando(false))
  }, [recargar])

  // Ejecuta una acción de la API y refresca los datos
  const conRecarga = (fn) => async (...args) => {
    await fn(...args)
    await recargar()
  }

  const value = {
    profesores,
    solicitudes,
    programas,
    esAdmin,
    cargando,
    error,
    login: async (correo, password) => setEsAdmin(await api.login(correo, password)),
    logout: () => {
      api.logout()
      setEsAdmin(false)
    },
    crearAlta: conRecarga(api.crearSolicitudAlta),
    crearBaja: conRecarga(api.crearSolicitudBaja),
    resolver: conRecarga(api.resolverSolicitud),
    agregarProfesor: conRecarga(api.agregarProfesor),
    eliminarProfesor: conRecarga(api.eliminarProfesor),
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
