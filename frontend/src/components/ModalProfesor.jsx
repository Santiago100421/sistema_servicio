import { useState } from 'react'
import Modal from './Modal'
import { useData } from '../context/DataContext'

export default function ModalProfesor({ onClose }) {
  const { programas, agregarProfesor } = useData()
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    id_programa: programas[0]?.id ?? '',
  })
  const [error, setError] = useState('')

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    try {
      await agregarProfesor(form)
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal titulo="Dar de Alta Profesor Asesor" icono="bi-person-plus-fill" headerClass="bg-dark text-white" onClose={onClose} onSubmit={enviar} error={error} textoEnviar="Guardar Profesor">
      <div className="mb-2"><label>Nombre Completo</label><input name="nombre" value={form.nombre} onChange={cambiar} className="form-control" required /></div>
      <div className="mb-2"><label>Correo</label><input type="email" name="correo" value={form.correo} onChange={cambiar} className="form-control" required /></div>
      <div className="mb-2">
        <label>Programa</label>
        <select name="id_programa" value={form.id_programa} onChange={cambiar} className="form-select" required>
          {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>
    </Modal>
  )
}
