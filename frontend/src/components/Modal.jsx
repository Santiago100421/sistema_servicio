import { useEffect } from 'react'

// Modal de Bootstrap controlado con React (sin JS de Bootstrap).
// El contenido va dentro de un <form>, así que onSubmit se maneja aquí.
export default function Modal({ titulo, icono, headerClass = 'bg-primary text-white', cerrarBlanco = true, onClose, onSubmit, error, textoEnviar, botonClass = 'btn-primary', children }) {
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [onClose])

  return (
    <div className="modal d-block modal-fondo" tabIndex="-1" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog">
        <form className="modal-content" onSubmit={onSubmit}>
          <div className={`modal-header ${headerClass}`}>
            <h5 className="modal-title"><i className={`bi ${icono} me-2`}></i>{titulo}</h5>
            <button type="button" className={`btn-close ${cerrarBlanco ? 'btn-close-white' : ''}`} onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {children}
            {error && <div className="alert alert-danger py-2 mb-0 mt-2">{error}</div>}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className={`btn ${botonClass}`}>{textoEnviar}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
