import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { LIMITE_ASESORADOS } from '../services/api'

const TITULOS = {
  '/': 'Apartado: Profesor',
  '/alumnos': 'Apartado: Alumno',
  '/altas-bajas': 'Apartado: Altas / Bajas',
  '/admin': 'Apartado: Administrador',
}

const claseNav = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '')

function Kpi({ color, icono, titulo, valor, nota }) {
  return (
    <div className="col-md-4">
      <div className="card stat-card p-3 bg-white">
        <div className="d-flex align-items-center">
          <div className={`bg-${color} text-white p-3 rounded-3 me-3`}><i className={`bi ${icono} fs-3`}></i></div>
          <div>
            <div className={`text-${color} fw-semibold`}>{titulo}</div>
            <h2 className="fw-bold mb-0">{valor}</h2>
            <small className="text-muted">{nota}</small>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const { profesores, solicitudes, esAdmin, logout, cargando, error } = useData()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const totalAlumnos = profesores.reduce((acc, p) => acc + p.alumnos.length, 0)
  const lugaresLibres = profesores.length * LIMITE_ASESORADOS - totalAlumnos

  const cerrarSesion = () => {
    logout()
    navigate('/admin')
  }

  return (
    <div className="container-fluid">
      <div className="row">
        {/* BARRA LATERAL */}
        <div className="col-md-2 sidebar p-3 d-flex flex-column justify-content-between">
          <div>
            <div className="text-center my-3">
              <i className="bi bi-mortarboard-fill fs-1 text-info"></i>
              <h5 className="fw-bold mt-2 mb-0">Posgrado</h5>
              <small className="text-light opacity-75">Gestión de Asesores</small>
            </div>
            <hr className="border-light opacity-25" />
            <ul className="nav flex-column mt-4">
              <li className="nav-item">
                <NavLink to="/" end className={claseNav}><i className="bi bi-person-badge me-2"></i> Profesor</NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/alumnos" className={claseNav}><i className="bi bi-mortarboard me-2"></i> Alumno</NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/altas-bajas" className={(s) => claseNav(s) + ' d-flex justify-content-between align-items-center'}>
                  <span><i className="bi bi-arrow-left-right me-2"></i> Altas / Bajas</span>
                  <span className="badge bg-danger rounded-pill">{solicitudes.length}</span>
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/admin" className={claseNav}><i className="bi bi-shield-lock me-2"></i> Administrador</NavLink>
              </li>
            </ul>
          </div>
          <div className="mb-3">
            <hr className="border-light opacity-25" />
            {esAdmin
              ? <a className="nav-link text-warning" role="button" onClick={cerrarSesion}><i className="bi bi-box-arrow-left me-2"></i> Cerrar sesión</a>
              : <small className="text-light opacity-50 d-block text-center">Sistema Posgrado</small>}
          </div>
        </div>

        {/* CONTENIDO */}
        <div className="col-md-10 p-4">
          <div className="d-flex justify-content-between align-items-center mb-3 bg-white p-3 rounded-3 shadow-sm">
            <span className="fw-bold fs-5 text-dark">{TITULOS[pathname] ?? ''}</span>
            {esAdmin
              ? <span className="badge bg-dark px-3 py-2"><i className="bi bi-shield-check me-1 text-info"></i> Sesión: Administrador</span>
              : <span className="badge bg-light text-dark border px-3 py-2"><i className="bi bi-eye me-1 text-primary"></i> Consulta Pública</span>}
          </div>

          <div className="row g-3 mb-4">
            <Kpi color="primary" icono="bi-people-fill" titulo="Profesores" valor={profesores.length} nota="Asesores activos" />
            <Kpi color="success" icono="bi-mortarboard-fill" titulo="Alumnos" valor={totalAlumnos} nota="Asesorados inscritos" />
            <Kpi color="info" icono="bi-check2-circle" titulo="Lugares Libres" valor={lugaresLibres} nota={`Cupo máximo: ${LIMITE_ASESORADOS} por asesor`} />
          </div>

          {error && <div className="alert alert-danger"><i className="bi bi-exclamation-triangle me-2"></i>{error}</div>}
          {cargando ? <p className="text-muted">Cargando…</p> : <Outlet />}
        </div>
      </div>
    </div>
  )
}
