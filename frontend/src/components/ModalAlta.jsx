import { useState } from 'react'
import Modal from './Modal'
import { useData } from '../context/DataContext'
import { LIMITE_ASESORADOS } from '../services/api'

export default function ModalAlta({ onClose }) {
  const { profesores, crearAlta } = useData()
  const primerDisponible = profesores.find((p) => p.alumnos.length < LIMITE_ASESORADOS)
  const [form, setForm] = useState({
    profId: primerDisponible?.id ?? '', matricula: '', nombre: '', programa: '', tesis: '',
  })
  const [error, setError] = useState('')

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    try {
      await crearAlta(form)
      alert('Solicitud de ALTA enviada.')
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal titulo="Solicitar Alta de Alumno" icono="bi-person-plus" onClose={onClose} onSubmit={enviar} error={error} textoEnviar="Enviar Solicitud de Alta">
      <div className="mb-3">
        <label className="form-label fw-semibold">Profesor Asesor</label>
        <select name="profId" value={form.profId} onChange={cambiar} className="form-select" required>
          {profesores.map((p) => {
            const libres = LIMITE_ASESORADOS - p.alumnos.length
            return <option key={p.id} value={p.id} disabled={libres <= 0}>{p.nombre} ({libres} lugares libres)</option>
          })}
        </select>
      </div>
      <div className="mb-3"><label className="form-label">Matrícula</label><input name="matricula" value={form.matricula} onChange={cambiar} className="form-control" placeholder="Ej. A00199" required /></div>
      <div className="mb-3"><label className="form-label">Nombre Completo del Alumno</label><input name="nombre" value={form.nombre} onChange={cambiar} className="form-control" required /></div>
      <div className="mb-3"><label className="form-label">Programa de Posgrado</label><input name="programa" value={form.programa} onChange={cambiar} className="form-control" placeholder="Ej. Maestría en Ciencias" required /></div>
      <div className="mb-3"><label className="form-label">Título de Tesis / Proyecto</label><input name="tesis" value={form.tesis} onChange={cambiar} className="form-control" required /></div>
    </Modal>
  )
}
