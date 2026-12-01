import { useState } from 'react'
import { useData } from '../context/DataContext'

export default function Alumnos() {
  const { profesores } = useData()
  const [filtro, setFiltro] = useState('')
  const f = filtro.toLowerCase()

  const filas = profesores.flatMap((p) => p.alumnos.map((al) => ({ ...al, profesor: p.nombre })))
    .filter((al) => al.nombre.toLowerCase().includes(f))

  return (
    <div className="card border-0 shadow-sm rounded-3 p-4">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h5 className="fw-bold mb-0"><i className="bi bi-mortarboard-fill me-2 text-success"></i>Padrón General de Alumnos Asesorados</h5>
        <div className="input-group" style={{ maxWidth: 350 }}>
          <input type="text" className="form-control" placeholder="Buscar por nombre..." value={filtro} onChange={(e) => setFiltro(e.target.value)} />
          <button className="btn btn-success" type="button"><i className="bi bi-search"></i></button>
        </div>
      </div>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr><th>Nombre del Alumno</th><th>Asesor</th></tr>
          </thead>
          <tbody>
            {filas.map((al) => (
              <tr key={al.boleta}>
                <td>{al.nombre}</td>
                <td><span className="badge bg-primary-subtle text-primary">{al.profesor}</span></td>
              </tr>
            ))}
            {filas.length === 0 && <tr><td colSpan="2" className="text-center text-muted">No se encontraron alumnos.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
