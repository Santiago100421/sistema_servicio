export function BadgeTipo({ tipo }) {
  return <span className={`badge ${tipo === 'ALTA' ? 'bg-success' : 'bg-danger'}`}>{tipo}</span>
}

export function DetalleSolicitud({ s }) {
  return s.tipo === 'ALTA' ? (
    <>
      <strong>{s.matricula}</strong> - {s.nombre} ({s.programa})
      <br /><small className="text-muted">Tesis: {s.tesis}</small>
    </>
  ) : (
    <>
      <strong>{s.matricula}</strong> - {s.nombre}
      <br /><small className="text-muted">Motivo: {s.motivo}</small>
    </>
  )
}
