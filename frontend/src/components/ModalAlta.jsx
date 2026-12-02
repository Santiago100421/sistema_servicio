import { useState } from 'react'
import Modal from './Modal'
import { useData } from '../context/DataContext'
import { LIMITE_ASESORADOS } from '../services/api'

export default function ModalAlta({ onClose }) {
  const { profesores, programas, crearAlta } = useData()
  const subprogramas = programas.flatMap((p) =>
    p.subprogramas.map((sp) => ({ id: sp.id, nombre: sp.nombre, programa: p.nombre }))
  )
  const primerDisponible = profesores.find((p) => p.alumnos.length < LIMITE_ASESORADOS)
  const [form, setForm] = useState({
    profId: primerDisponible?.id ?? '',
    boleta: '',
    nombre: '',
    correo: '',
    id_subprograma: subprogramas[0]?.id ?? '',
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
        <label className="form-label fw-semibold">Asesor</label>
        <select name="profId" value={form.profId} onChange={cambiar} className="form-select" required>
          {profesores.map((p) => {
            const libres = LIMITE_ASESORADOS - p.alumnos.length
            return <option key={p.id} value={p.id} disabled={libres <= 0}>{p.nombre} ({libres} lugares libres)</option>
          })}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label fw-semibold">Subprograma</label>
        <select name="id_subprograma" value={form.id_subprograma} onChange={cambiar} className="form-select" required>
          {subprogramas.map((sp) => (
            <option key={sp.id} value={sp.id}>{sp.nombre} ({sp.programa})</option>
          ))}
        </select>
      </div>
      <div className="mb-3"><label className="form-label">Boleta</label><input name="boleta" value={form.boleta} onChange={cambiar} className="form-control" placeholder="Ej. 2021630123" required /></div>
      <div className="mb-3"><label className="form-label">Nombre del estudiante</label><input name="nombre" value={form.nombre} onChange={cambiar} className="form-control" required /></div>
      <div className="mb-3"><label className="form-label">Correo</label><input type="email" name="correo" value={form.correo} onChange={cambiar} className="form-control" required /></div>
    </Modal>
  )
}
