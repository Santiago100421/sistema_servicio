import { useState } from 'react'
import { useData } from '../context/DataContext'
import { LIMITE_ASESORADOS } from '../services/api'
import ModalProfesor from '../components/ModalProfesor'
import { BadgeTipo, DetalleSolicitud } from '../components/SolicitudInfo'

function LoginAdmin() {
  const { login } = useData()
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const entrar = async (e) => {
    e.preventDefault()
    try {
      await login(usuario, password)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="row justify-content-center my-4">
      <div className="col-md-5">
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div className="text-center mb-3">
            <div className="bg-dark text-white d-inline-block p-3 rounded-circle mb-2"><i className="bi bi-shield-lock-fill fs-3"></i></div>
            <h4 className="fw-bold mb-1">Acceso Administrador</h4>
            <p className="text-muted small">Ingresa tus credenciales para aprobar solicitudes y gestionar profesores.</p>
          </div>
          <form onSubmit={entrar}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Usuario</label>
              <input className="form-control" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" required />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">Contraseña</label>
              <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </div>
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <button type="submit" className="btn btn-dark w-100 py-2 fw-bold"><i className="bi bi-box-arrow-in-right me-2"></i> Iniciar Sesión</button>
          </form>
        </div>
      </div>
    </div>
  )
}

function PanelAdmin() {
  const { profesores, solicitudes, resolver, eliminarProfesor } = useData()
  const [modalProfesor, setModalProfesor] = useState(false)

  const intentar = (accion) => async () => {
    try {
      await accion()
    } catch (err) {
      alert(err.message)
    }
  }

  const borrarProfesor = (p) => {
    if (confirm(`¿Eliminar a ${p.nombre} del catálogo?`)) intentar(() => eliminarProfesor(p.id))()
  }

  return (
    <>
      <div className="card border-0 shadow-sm rounded-3 p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0"><i className="bi bi-inbox-fill text-danger me-2"></i>Solicitudes Pendientes de Aprobación</h5>
          <span className="badge bg-primary">Control Administrativo</span>
        </div>
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead className="table-light"><tr><th>Tipo</th><th>Profesor Asesor</th><th>Alumno y Detalles</th><th>Acción Administrativa</th></tr></thead>
            <tbody>
              {solicitudes.map((s) => (
                <tr key={s.id}>
                  <td><BadgeTipo tipo={s.tipo} /></td>
                  <td>{s.profNombre}</td>
                  <td><DetalleSolicitud s={s} /></td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-success" onClick={intentar(() => resolver(s.id, true))}><i className="bi bi-check-lg me-1"></i> Aceptar</button>
                      <button className="btn btn-sm btn-danger" onClick={intentar(() => resolver(s.id, false))}><i className="bi bi-x-lg me-1"></i> Rechazar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {solicitudes.length === 0 && <tr><td colSpan="4" className="text-center text-muted">No hay solicitudes por revisar.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-3 p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0"><i className="bi bi-person-lines-fill text-dark me-2"></i>Gestión de Profesores Asesores</h5>
          <button className="btn btn-dark btn-sm" onClick={() => setModalProfesor(true)}><i className="bi bi-person-plus-fill me-1"></i> Dar de Alta Profesor</button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light"><tr><th>Nombre</th><th>Departamento</th><th>Correo</th><th>Cupo Actual</th><th>Acciones</th></tr></thead>
            <tbody>
              {profesores.map((p) => (
                <tr key={p.id}>
                  <td className="fw-semibold">{p.nombre}</td>
                  <td>{p.departamento}</td>
                  <td>{p.correo}</td>
                  <td><span className="badge bg-secondary">{p.alumnos.length} / {LIMITE_ASESORADOS}</span></td>
                  <td><button className="btn btn-sm btn-outline-danger" onClick={() => borrarProfesor(p)}><i className="bi bi-trash me-1"></i> Eliminar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalProfesor && <ModalProfesor onClose={() => setModalProfesor(false)} />}
    </>
  )
}

export default function Admin() {
  const { esAdmin } = useData()
  return esAdmin ? <PanelAdmin /> : <LoginAdmin />
}
