import { useState } from 'react'
import { useData } from '../context/DataContext'

export default function Alumnos() {
  const { profesores } = useData()
  const [filtro, setFiltro] = useState('')
  const f = filtro.toLowerCase()

  const filas = profesores.flatMap((p) => p.alumnos.map((al) => ({ ...al, profesor: p.nombre })))
    .filter((al) => al.nombre.toLowerCase().includes(f) || al.matricula.toLowerCase().includes(f))

  return (
    <div className="card border-0 shadow-sm rounded-3 p-4">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h5 className="fw-bold mb-0"><i className="bi bi-mortarboard-fill me-2 text-success"></i>Padrón General de Alumnos Asesorados</h5>
        <div className="input-group" style={{ maxWidth: 350 }}>
          <input type="text" className="form-control" placeholder="Buscar por matrícula o nombre..." value={filtro} onChange={(e) => setFiltro(e.target.value)} />
          <button className="btn btn-success" type="button"><i className="bi bi-search"></i></button>
        </div>
      </div>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr><th>Matrícula</th><th>Nombre del Alumno</th><th>Programa</th><th>Proyecto / Tesis</th><th>Profesor Asesor</th></tr>
          </thead>
          <tbody>
            {filas.map((al) => (
              <tr key={al.matricula}>
                <td className="fw-bold">{al.matricula}</td>
                <td>{al.nombre}</td>
                <td>{al.programa}</td>
                <td>{al.tesis}</td>
                <td><span className="badge bg-primary-subtle text-primary">{al.profesor}</span></td>
              </tr>
            ))}
            {filas.length === 0 && <tr><td colSpan="5" className="text-center text-muted">No se encontraron alumnos.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
