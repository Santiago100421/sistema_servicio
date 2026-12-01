import { useState } from 'react'
import Modal from './Modal'
import { useData } from '../context/DataContext'

export default function ModalBaja({ onClose }) {
  const { profesores, crearBaja } = useData()
  const conAlumnos = profesores.filter((p) => p.alumnos.length > 0)
  const [profId, setProfId] = useState(conAlumnos[0]?.id ?? '')
  const [matricula, setMatricula] = useState('')
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')

  const prof = profesores.find((p) => p.id === Number(profId))
  const alumnos = prof?.alumnos ?? []

  const cambiarProfesor = (e) => {
    setProfId(e.target.value)
    setMatricula('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    // Si no tocó el select de alumno, toma el primero disponible
    const mat = matricula || alumnos.find((a) => !a.bajaPendiente)?.matricula
    try {
      await crearBaja({ profId, matricula: mat, motivo })
      alert('Solicitud de BAJA enviada.')
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal titulo="Solicitar Baja de Asesorado" icono="bi-person-dash" headerClass="bg-warning text-dark" cerrarBlanco={false} botonClass="btn-warning fw-bold" onClose={onClose} onSubmit={enviar} error={error} textoEnviar="Enviar Solicitud de Baja">
      <div className="mb-3">
        <label className="form-label fw-semibold">1. Selecciona al Profesor Asesor</label>
        <select value={profId} onChange={cambiarProfesor} className="form-select" required>
          {conAlumnos.map((p) => <option key={p.id} value={p.id}>{p.nombre} ({p.alumnos.length} alumnos)</option>)}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label fw-semibold">2. Selecciona al Alumno a dar de baja</label>
        <select value={matricula || alumnos.find((a) => !a.bajaPendiente)?.matricula || ''} onChange={(e) => setMatricula(e.target.value)} className="form-select" required>
          {alumnos.map((a) => (
            <option key={a.matricula} value={a.matricula} disabled={a.bajaPendiente}>
              {a.matricula} - {a.nombre}{a.bajaPendiente ? ' (Ya tiene baja en revisión)' : ''}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label fw-semibold">3. Motivo de la baja</label>
        <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} className="form-control" rows="3" placeholder="Ej. Examen de grado aprobado / Cambio de tema" required />
      </div>
    </Modal>
  )
}
