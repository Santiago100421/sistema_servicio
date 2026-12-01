export function BadgeTipo({ tipo }) {
  return <span className={`badge ${tipo === 'ALTA' ? 'bg-success' : 'bg-danger'}`}>{tipo}</span>
}

// admin=true muestra también el correo (solo para validar; no se muestra en la vista pública)
export function DetalleSolicitud({ s, admin = false }) {
  return (
    <>
      <strong>{s.boleta}</strong> - {s.nombre}
      {s.tipo === 'ALTA' && admin && <><br /><small className="text-muted">{s.correo}</small></>}
      {s.tipo === 'BAJA' && <><br /><small className="text-muted">Motivo: {s.motivo}</small></>}
    </>
  )
}
