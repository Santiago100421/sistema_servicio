// ============================================================
// API MOCK: datos en memoria (se pierden al recargar la página).
// Cuando exista el backend + PostgreSQL, se reemplaza el cuerpo de
// cada función por un fetch() a la API. Los componentes no cambian.
// ============================================================

export const LIMITE_ASESORADOS = 5

let profesores = [
  {
    id: 1, nombre: 'Juan Pérez García', departamento: 'Ingeniería', correo: 'juan.perez@universidad.edu', telefono: '555-123-4567',
    alumnos: [
      { matricula: 'A00123', nombre: 'Ana Torres Ruiz', programa: 'Ing. en Sistemas', tesis: 'Redes Neuronales en IoT', bajaPendiente: false },
      { matricula: 'A00145', nombre: 'Luis Herrera Díaz', programa: 'Ing. en Sistemas', tesis: 'Seguridad en la Nube', bajaPendiente: false },
      { matricula: 'A00167', nombre: 'Mariana Sánchez', programa: 'Ing. en Sistemas', tesis: 'Optimización de Datos', bajaPendiente: false },
    ],
  },
  {
    id: 2, nombre: 'María López Torres', departamento: 'Ciencias', correo: 'maria.lopez@universidad.edu', telefono: '555-987-6543',
    alumnos: [
      { matricula: 'A00201', nombre: 'Sofía Ramírez', programa: 'Maestría en Ciencias', tesis: 'Análisis Genómico', bajaPendiente: false },
      { matricula: 'A00202', nombre: 'Diego Mendoza', programa: 'Maestría en Ciencias', tesis: 'Modelado Matemático', bajaPendiente: false },
      { matricula: 'A00203', nombre: 'Valeria Cruz', programa: 'Maestría en Ciencias', tesis: 'Simulación Cuántica', bajaPendiente: false },
      { matricula: 'A00204', nombre: 'Jorge Ortiz', programa: 'Maestría en Ciencias', tesis: 'Bioinformática', bajaPendiente: false },
      { matricula: 'A00205', nombre: 'Elena Vargas', programa: 'Maestría en Ciencias', tesis: 'Materiales Avanzados', bajaPendiente: false },
    ],
  },
  {
    id: 3, nombre: 'Carlos Ruiz Mendoza', departamento: 'Electrónica', correo: 'carlos.ruiz@universidad.edu', telefono: '555-456-7890',
    alumnos: [
      { matricula: 'A00301', nombre: 'Pedro Morales', programa: 'Maestría en Electrónica', tesis: 'Control Difuso', bajaPendiente: false },
    ],
  },
]

let solicitudes = [
  { id: 101, tipo: 'ALTA', profId: 1, profNombre: 'Juan Pérez García', matricula: 'A00189', nombre: 'Roberto Gómez', programa: 'Ing. en Sistemas', tesis: 'Visión Artificial', motivo: '' },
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
export async function crearSolicitudAlta({ profId, matricula, nombre, programa, tesis }) {
  const prof = buscarProf(profId)
  if (!prof) throw new Error('Selecciona un profesor.')
  if (prof.alumnos.length >= LIMITE_ASESORADOS) throw new Error(`Este profesor ya alcanzó el límite de ${LIMITE_ASESORADOS} alumnos.`)

  const mat = matricula.trim().toUpperCase()
  const yaAsesorado = profesores.some((p) => p.alumnos.some((a) => a.matricula === mat))
  if (yaAsesorado) throw new Error('Esa matrícula ya tiene un asesor activo.')
  const yaPendiente = solicitudes.some((s) => s.tipo === 'ALTA' && s.matricula === mat)
  if (yaPendiente) throw new Error('Esa matrícula ya tiene una solicitud de alta pendiente.')

  solicitudes.push({
    id: siguienteId++, tipo: 'ALTA', profId: prof.id, profNombre: prof.nombre,
    matricula: mat, nombre: nombre.trim(), programa: programa.trim(), tesis: tesis.trim(), motivo: '',
  })
}

export async function crearSolicitudBaja({ profId, matricula, motivo }) {
  const prof = buscarProf(profId)
  const alumno = prof?.alumnos.find((a) => a.matricula === matricula)
  if (!alumno) throw new Error('Selecciona un alumno.')
  if (alumno.bajaPendiente) throw new Error('Ese alumno ya tiene una baja en revisión.')

  alumno.bajaPendiente = true
  solicitudes.push({
    id: siguienteId++, tipo: 'BAJA', profId: prof.id, profNombre: prof.nombre,
    matricula: alumno.matricula, nombre: alumno.nombre, motivo: motivo.trim(),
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
      prof.alumnos.push({ matricula: sol.matricula, nombre: sol.nombre, programa: sol.programa, tesis: sol.tesis, bajaPendiente: false })
    } else {
      prof.alumnos = prof.alumnos.filter((a) => a.matricula !== sol.matricula)
    }
  } else if (!aceptar && prof && sol.tipo === 'BAJA') {
    const al = prof.alumnos.find((a) => a.matricula === sol.matricula)
    if (al) al.bajaPendiente = false
  }
  solicitudes.splice(idx, 1)
}

export async function agregarProfesor({ nombre, departamento, correo, telefono }) {
  profesores.push({ id: siguienteId++, nombre: nombre.trim(), departamento: departamento.trim(), correo: correo.trim(), telefono: telefono.trim(), alumnos: [] })
}

export async function eliminarProfesor(id) {
  const prof = buscarProf(id)
  if (!prof) return
  if (prof.alumnos.length > 0) throw new Error('Este profesor tiene alumnos asignados. Primero tramita sus bajas.')
  if (solicitudes.some((s) => s.profId === prof.id)) throw new Error('Este profesor tiene solicitudes pendientes. Resuélvelas primero.')
  profesores = profesores.filter((p) => p.id !== prof.id)
}
