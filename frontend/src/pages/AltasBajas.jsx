import { useState } from 'react'
import { useData } from '../context/DataContext'
import ModalAlta from '../components/ModalAlta'
import ModalBaja from '../components/ModalBaja'
import { BadgeTipo, DetalleSolicitud } from '../components/SolicitudInfo'

export default function AltasBajas() {
  const { solicitudes } = useData()
  const [modal, setModal] = useState(null) // 'alta' | 'baja' | null
  const cerrar = () => setModal(null)

  return (
    <>
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-3 p-4">
            <h5 className="fw-bold mb-3"><i className="bi bi-arrow-left-right text-primary me-2"></i>Trámites de Asesorados</h5>
            <p className="text-muted small">Selecciona el movimiento que deseas solicitar para un alumno:</p>
            <button className="btn btn-primary w-100 mb-3 py-2" onClick={() => setModal('alta')}>
              <i className="bi bi-person-plus-fill me-2"></i> Solicitar Alta de Alumno
            </button>
            <button className="btn btn-warning w-100 py-2 fw-semibold" onClick={() => setModal('baja')}>
              <i className="bi bi-person-dash-fill me-2"></i> Solicitar Baja de Alumno
            </button>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card border-0 shadow-sm rounded-3 p-4">
            <h5 className="fw-bold mb-3"><i className="bi bi-clock-history text-warning me-2"></i>Solicitudes de Alta y Baja Registradas</h5>
            <div className="table-responsive">
              <table className="table table-bordered align-middle">
                <thead className="table-light">
                  <tr><th>Movimiento</th><th>Profesor Asesor</th><th>Datos del Alumno / Motivo</th><th>Estatus</th></tr>
                </thead>
                <tbody>
                  {solicitudes.map((s) => (
                    <tr key={s.id}>
                      <td><BadgeTipo tipo={s.tipo} /></td>
                      <td>{s.profNombre}</td>
                      <td><DetalleSolicitud s={s} /></td>
                      <td><span className="badge bg-warning text-dark"><i className="bi bi-hourglass-split me-1"></i> Pendiente de aprobación</span></td>
                    </tr>
                  ))}
                  {solicitudes.length === 0 && <tr><td colSpan="4" className="text-center text-muted">No hay solicitudes pendientes.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {modal === 'alta' && <ModalAlta onClose={cerrar} />}
      {modal === 'baja' && <ModalBaja onClose={cerrar} />}
    </>
  )
}
