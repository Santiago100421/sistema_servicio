import { useState } from 'react'
import { useData } from '../context/DataContext'
import { LIMITE_ASESORADOS } from '../services/api'

export default function Profesores() {
  const { profesores } = useData()
  const [filtro, setFiltro] = useState('')
  const [seleccionadoId, setSeleccionadoId] = useState(null)

  const filtrados = profesores.filter((p) => p.nombre.toLowerCase().includes(filtro.toLowerCase()))
  const prof = profesores.find((p) => p.id === seleccionadoId) ?? profesores[0]
  const libres = prof ? LIMITE_ASESORADOS - prof.alumnos.length : 0

  return (
    <div className="row g-4">
      {/* Directorio */}
      <div className="col-md-6">
        <div className="card border-0 shadow-sm rounded-3 p-3 mb-3">
          <h5 className="fw-bold mb-3"><i className="bi bi-search me-2 text-primary"></i>Directorio de Profesores</h5>
          <div className="input-group mb-3">
            <input type="text" className="form-control" placeholder="Buscar profesor por nombre..." value={filtro} onChange={(e) => setFiltro(e.target.value)} />
            <button className="btn btn-primary" type="button">Buscar</button>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr><th>Profesor</th><th>Asesorados</th><th>Disponibilidad</th><th>Acción</th></tr>
              </thead>
              <tbody>
                {filtrados.map((p) => {
                  const disp = LIMITE_ASESORADOS - p.alumnos.length
                  return (
                    <tr key={p.id} className={p.id === prof?.id ? 'table-active' : ''}>
                      <td className="fw-medium">{p.nombre}</td>
                      <td>{p.alumnos.length} / {LIMITE_ASESORADOS}</td>
                      <td>
                        {disp > 0
                          ? <span className="badge bg-success-subtle text-success rounded-pill px-3">{disp} lugares</span>
                          : <span className="badge bg-danger-subtle text-danger rounded-pill px-3">Sin lugares</span>}
                      </td>
                      <td><button className="btn btn-sm btn-outline-primary rounded-pill" onClick={() => setSeleccionadoId(p.id)}><i className="bi bi-eye"></i> Ver</button></td>
                    </tr>
                  )
                })}
                {filtrados.length === 0 && <tr><td colSpan="4" className="text-center text-muted">Sin resultados</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {prof && (
          <div className={`alert ${libres > 0 ? 'alert-primary' : 'alert-danger'} d-flex align-items-center shadow-sm rounded-3`}>
            {libres > 0 ? (
              <>
                <i className="bi bi-info-circle-fill fs-3 me-3"></i>
                <div><h6 className="fw-bold mb-1">Aviso de Disponibilidad</h6>El profesor <strong>{prof.nombre}</strong> tiene <strong>{libres} lugares disponibles</strong>.</div>
              </>
            ) : (
              <>
                <i className="bi bi-exclamation-triangle-fill fs-3 me-3"></i>
                <div><h6 className="fw-bold mb-1">Cupo Lleno ({LIMITE_ASESORADOS}/{LIMITE_ASESORADOS})</h6>El profesor <strong>{prof.nombre}</strong> ya no tiene lugares disponibles.</div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Detalle */}
      <div className="col-md-6">
        {prof && (
          <div className="card border-0 shadow-sm rounded-3">
            <div className="detail-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0"><i className="bi bi-person-badge me-2"></i>Detalle del Profesor</h5>
              <span className="badge bg-light text-dark">{prof.alumnos.length} / {LIMITE_ASESORADOS} Asesorados</span>
            </div>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">{prof.nombre}</h4>
                <span className="badge bg-success px-3 py-2 rounded-pill">Activo</span>
              </div>

              <div className={`alert ${libres > 0 ? 'alert-info' : 'alert-danger'} py-2`}>
                {libres > 0
                  ? <><i className="bi bi-check-circle-fill me-2"></i> Disponible: <strong>{libres} lugares</strong> (máximo {LIMITE_ASESORADOS})</>
                  : <><i className="bi bi-x-circle-fill me-2"></i> <strong>Sin lugares disponibles</strong></>}
              </div>

              <h6 className="fw-bold mt-4 mb-3"><i className="bi bi-people me-2 text-primary"></i>Alumnos Asesorados</h6>
              <div className="table-responsive">
                <table className="table table-bordered align-middle">
                  <thead className="table-light"><tr><th>No.</th><th>Matrícula</th><th>Nombre</th><th>Programa</th></tr></thead>
                  <tbody>
                    {prof.alumnos.map((al, i) => (
                      <tr key={al.matricula}>
                        <td>{i + 1}</td>
                        <td>{al.matricula}</td>
                        <td>{al.nombre} {al.bajaPendiente && <span className="badge bg-warning text-dark ms-1">Baja en trámite</span>}</td>
                        <td>{al.programa}</td>
                      </tr>
                    ))}
                    {prof.alumnos.length === 0 && <tr><td colSpan="4" className="text-center text-muted">Sin alumnos asignados.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
