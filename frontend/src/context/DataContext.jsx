import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from '../services/api'

const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

export function DataProvider({ children }) {
  const [profesores, setProfesores] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [esAdmin, setEsAdmin] = useState(false)
  const [cargando, setCargando] = useState(true)

  const recargar = useCallback(async () => {
    const [p, s] = await Promise.all([api.getProfesores(), api.getSolicitudes()])
    setProfesores(p)
    setSolicitudes(s)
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
    esAdmin,
    cargando,
    login: async (usuario, password) => setEsAdmin(await api.login(usuario, password)),
    logout: () => setEsAdmin(false),
    crearAlta: conRecarga(api.crearSolicitudAlta),
    crearBaja: conRecarga(api.crearSolicitudBaja),
    resolver: conRecarga(api.resolverSolicitud),
    agregarProfesor: conRecarga(api.agregarProfesor),
    eliminarProfesor: conRecarga(api.eliminarProfesor),
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
