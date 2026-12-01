// ============================================================
// API MOCK: datos en memoria (se pierden al recargar la página).
// Cuando exista el backend + PostgreSQL, se reemplaza el cuerpo de
// cada función por un fetch() a la API. Los componentes no cambian.
// ============================================================

export const LIMITE_ASESORADOS = 5

let profesores = [
  {
    id: 1, nombre: 'Juan Pérez García', programa: 'Ing. en Sistemas',
    alumnos: [
      { boleta: '2021630123', nombre: 'Ana Torres Ruiz', correo: 'ana.torres@alumno.ipn.mx', bajaPendiente: false },
      { boleta: '2021630145', nombre: 'Luis Herrera Díaz', correo: 'luis.herrera@alumno.ipn.mx', bajaPendiente: false },
      { boleta: '2021630167', nombre: 'Mariana Sánchez', correo: 'mariana.sanchez@alumno.ipn.mx', bajaPendiente: false },
    ],
  },
  {
    id: 2, nombre: 'María López Torres', programa: 'Maestría en Ciencias',
    alumnos: [
      { boleta: '2022630201', nombre: 'Sofía Ramírez', correo: 'sofia.ramirez@alumno.ipn.mx', bajaPendiente: false },
      { boleta: '2022630202', nombre: 'Diego Mendoza', correo: 'diego.mendoza@alumno.ipn.mx', bajaPendiente: false },
      { boleta: '2022630203', nombre: 'Valeria Cruz', correo: 'valeria.cruz@alumno.ipn.mx', bajaPendiente: false },
      { boleta: '2022630204', nombre: 'Jorge Ortiz', correo: 'jorge.ortiz@alumno.ipn.mx', bajaPendiente: false },
      { boleta: '2022630205', nombre: 'Elena Vargas', correo: 'elena.vargas@alumno.ipn.mx', bajaPendiente: false },
    ],
  },
  {
    id: 3, nombre: 'Carlos Ruiz Mendoza', programa: 'Maestría en Electrónica',
    alumnos: [
      { boleta: '2023630301', nombre: 'Pedro Morales', correo: 'pedro.morales@alumno.ipn.mx', bajaPendiente: false },
    ],
  },
]

let solicitudes = [
  { id: 101, tipo: 'ALTA', profId: 1, profNombre: 'Juan Pérez García', boleta: '2021630189', nombre: 'Roberto Gómez', correo: 'roberto.gomez@alumno.ipn.mx', motivo: '' },
]

let siguienteId = 1000
const copia = (v) => Promise.resolve(structuredClone(v))
const buscarProf = (id) => profesores.find((p) => p.id === Number(id))

// ---------- Lecturas ----------
export const getProfesores = () => copia(profesores)
export const getSolicitudes = () => copia(solicitudes)

// ---------- Sesión de administrador (MOCK: usuario admin / contraseña 123456) ----------
export async function login(usuario, password) {
  if (usuario === 'admin' && password === '123456') return true
  throw new Error('Usuario o contraseña incorrectos.')
}

// ---------- Solicitudes públicas ----------
export async function crearSolicitudAlta({ profId, boleta, nombre, correo }) {
  const prof = buscarProf(profId)
  if (!prof) throw new Error('Selecciona un profesor.')
  if (prof.alumnos.length >= LIMITE_ASESORADOS) throw new Error(`Este profesor ya alcanzó el límite de ${LIMITE_ASESORADOS} alumnos.`)

  const bol = boleta.trim()
  const yaAsesorado = profesores.some((p) => p.alumnos.some((a) => a.boleta === bol))
  if (yaAsesorado) throw new Error('Esa boleta ya tiene un asesor activo.')
  const yaPendiente = solicitudes.some((s) => s.tipo === 'ALTA' && s.boleta === bol)
  if (yaPendiente) throw new Error('Esa boleta ya tiene una solicitud de alta pendiente.')

  solicitudes.push({
    id: siguienteId++, tipo: 'ALTA', profId: prof.id, profNombre: prof.nombre,
    boleta: bol, nombre: nombre.trim(), correo: correo.trim(), motivo: '',
  })
}

export async function crearSolicitudBaja({ profId, boleta, motivo }) {
  const prof = buscarProf(profId)
  const alumno = prof?.alumnos.find((a) => a.boleta === boleta)
  if (!alumno) throw new Error('Selecciona un alumno.')
  if (alumno.bajaPendiente) throw new Error('Ese alumno ya tiene una baja en revisión.')

  alumno.bajaPendiente = true
  solicitudes.push({
    id: siguienteId++, tipo: 'BAJA', profId: prof.id, profNombre: prof.nombre,
    boleta: alumno.boleta, nombre: alumno.nombre, correo: alumno.correo, motivo: motivo.trim(),
  })
}

// ---------- Acciones de administrador ----------
export async function resolverSolicitud(id, aceptar) {
  const idx = solicitudes.findIndex((s) => s.id === id)
  if (idx === -1) throw new Error('La solicitud ya no existe.')
  const sol = solicitudes[idx]
  const prof = buscarProf(sol.profId)

  if (aceptar && prof) {
    if (sol.tipo === 'ALTA') {
      if (prof.alumnos.length >= LIMITE_ASESORADOS) throw new Error(`El profesor ya alcanzó su límite de ${LIMITE_ASESORADOS} alumnos.`)
      prof.alumnos.push({ boleta: sol.boleta, nombre: sol.nombre, correo: sol.correo, bajaPendiente: false })
    } else {
      prof.alumnos = prof.alumnos.filter((a) => a.boleta !== sol.boleta)
    }
  } else if (!aceptar && prof && sol.tipo === 'BAJA') {
    const al = prof.alumnos.find((a) => a.boleta === sol.boleta)
    if (al) al.bajaPendiente = false
  }
  solicitudes.splice(idx, 1)
}

export async function agregarProfesor({ nombre, programa }) {
  profesores.push({ id: siguienteId++, nombre: nombre.trim(), programa: programa.trim(), alumnos: [] })
}

export async function eliminarProfesor(id) {
  const prof = buscarProf(id)
  if (!prof) return
  if (prof.alumnos.length > 0) throw new Error('Este profesor tiene alumnos asignados. Primero tramita sus bajas.')
  if (solicitudes.some((s) => s.profId === prof.id)) throw new Error('Este profesor tiene solicitudes pendientes. Resuélvelas primero.')
  profesores = profesores.filter((p) => p.id !== prof.id)
}
