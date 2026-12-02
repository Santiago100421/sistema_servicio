// ============================================================
// Cliente de la API real (Express + PostgreSQL).
// La URL se puede cambiar con VITE_API_URL en producción.
// ============================================================

export const LIMITE_ASESORADOS = 5

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const TOKEN_KEY = 'admin_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const haySesion = () => Boolean(getToken())

async function pedir(ruta, opciones = {}) {
  const headers = { ...(opciones.headers || {}) }
  if (opciones.body) headers['Content-Type'] = 'application/json'

  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API}${ruta}`, { ...opciones, headers })
  } catch {
    throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?')
  }

  const datos = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(datos.error || 'Error del servidor')
  return datos
}

// ---------- Lecturas ----------
export const getProfesores = () => pedir('/asesores')
export const getSolicitudes = () => pedir('/solicitudes')
export const getProgramas = () => pedir('/programas')

// ---------- Sesión de administrador ----------
export async function login(correo, password) {
  const datos = await pedir('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, password }),
  })
  localStorage.setItem(TOKEN_KEY, datos.token)
  return true
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
}

// ---------- Solicitudes públicas ----------
export async function crearSolicitudAlta(datos) {
  await pedir('/solicitudes/alta', { method: 'POST', body: JSON.stringify(datos) })
}

export async function crearSolicitudBaja(datos) {
  await pedir('/solicitudes/baja', { method: 'POST', body: JSON.stringify(datos) })
}

// ---------- Acciones de administrador ----------
export async function resolverSolicitud(id, aceptar) {
  await pedir(`/solicitudes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ aceptar }),
  })
}

export async function agregarProfesor(datos) {
  await pedir('/asesores', { method: 'POST', body: JSON.stringify(datos) })
}

export async function eliminarProfesor(id) {
  await pedir(`/asesores/${id}`, { method: 'DELETE' })
}
