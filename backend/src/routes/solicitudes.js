import { Router } from 'express'
import { pool } from '../db.js'
import { requiereAdmin } from '../middleware/auth.js'

const router = Router()
const LIMITE = 5

async function contarActivos(client, idAsesor) {
  const { rows } = await client.query(
    'SELECT COUNT(*)::int AS n FROM alumno WHERE id_asesor = $1 AND activo',
    [idAsesor]
  )
  return rows[0].n
}

// Solicitud de ALTA (pública)
router.post('/solicitudes/alta', async (req, res) => {
  const { profId, boleta, nombre, correo, id_subprograma } = req.body
  const matricula = String(boleta ?? '').trim()
  if (!profId || !matricula || !nombre?.trim() || !correo?.trim()) {
    return res.status(400).json({ error: 'Completa todos los datos del alumno.' })
  }
  if (!id_subprograma) {
    return res.status(400).json({ error: 'Selecciona un subprograma.' })
  }

  const asesor = await pool.query('SELECT 1 FROM asesor WHERE id_asesor = $1', [profId])
  if (asesor.rowCount === 0) return res.status(400).json({ error: 'Selecciona un profesor válido.' })

  const activos = await pool.query(
    'SELECT COUNT(*)::int AS n FROM alumno WHERE id_asesor = $1 AND activo',
    [profId]
  )
  if (activos.rows[0].n >= LIMITE) {
    return res.status(400).json({ error: `Este profesor ya alcanzó el límite de ${LIMITE} alumnos.` })
  }

  const yaActivo = await pool.query(
    'SELECT 1 FROM alumno WHERE matricula = $1 AND activo LIMIT 1',
    [matricula]
  )
  if (yaActivo.rowCount) return res.status(400).json({ error: 'Esa boleta ya tiene un asesor activo.' })

  const pendiente = await pool.query(
    "SELECT 1 FROM solicitud WHERE matricula = $1 AND tipo = 'ALTA' AND estatus = 'PENDIENTE' LIMIT 1",
    [matricula]
  )
  if (pendiente.rowCount) {
    return res.status(400).json({ error: 'Esa boleta ya tiene una solicitud de alta pendiente.' })
  }

  const sp = await pool.query('SELECT 1 FROM subprograma WHERE id_subprograma = $1', [id_subprograma])
  if (sp.rowCount === 0) return res.status(400).json({ error: 'El subprograma no existe.' })

  await pool.query(
    `INSERT INTO solicitud (tipo, id_asesor, matricula, nombre_alumno, correo_alumno, id_subprograma)
     VALUES ('ALTA', $1, $2, $3, $4, $5)`,
    [profId, matricula, nombre.trim(), correo.trim(), id_subprograma]
  )
  res.status(201).json({ ok: true })
})

// Solicitud de BAJA (pública)
router.post('/solicitudes/baja', async (req, res) => {
  const { profId, boleta, motivo } = req.body
  const matricula = String(boleta ?? '').trim()
  if (!profId || !matricula) return res.status(400).json({ error: 'Selecciona un alumno.' })
  if (!motivo?.trim()) return res.status(400).json({ error: 'Escribe el motivo de la baja.' })

  const { rows } = await pool.query(
    'SELECT id_alumno, nombre, correo FROM alumno WHERE matricula = $1 AND id_asesor = $2 AND activo',
    [matricula, profId]
  )
  const alumno = rows[0]
  if (!alumno) return res.status(400).json({ error: 'Selecciona un alumno válido.' })

  const pendiente = await pool.query(
    "SELECT 1 FROM solicitud WHERE id_alumno = $1 AND tipo = 'BAJA' AND estatus = 'PENDIENTE' LIMIT 1",
    [alumno.id_alumno]
  )
  if (pendiente.rowCount) {
    return res.status(400).json({ error: 'Ese alumno ya tiene una baja en revisión.' })
  }

  await pool.query(
    `INSERT INTO solicitud (tipo, id_asesor, matricula, nombre_alumno, correo_alumno, id_alumno, motivo)
     VALUES ('BAJA', $1, $2, $3, $4, $5, $6)`,
    [profId, matricula, alumno.nombre, alumno.correo, alumno.id_alumno, motivo.trim()]
  )
  res.status(201).json({ ok: true })
})

// Aprobar / rechazar (solo administrador)
router.patch('/solicitudes/:id', requiereAdmin, async (req, res) => {
  const id = Number(req.params.id)
  const aceptar = Boolean(req.body.aceptar)
  const comentario = req.body.comentario?.trim() || null
  if (!id) return res.status(400).json({ error: 'Id inválido.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const { rows } = await client.query(
      "SELECT * FROM solicitud WHERE id_solicitud = $1 AND estatus = 'PENDIENTE' FOR UPDATE",
      [id]
    )
    const sol = rows[0]
    if (!sol) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'La solicitud ya no existe o ya fue resuelta.' })
    }

    let idAlumno = sol.id_alumno
    let idEgresado = sol.id_egresado

    if (aceptar && sol.tipo === 'ALTA') {
      const activos = await contarActivos(client, sol.id_asesor)
      if (activos >= LIMITE) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: `El profesor ya alcanzó su límite de ${LIMITE} alumnos.` })
      }

      const existente = await client.query(
        'SELECT id_alumno, activo FROM alumno WHERE matricula = $1',
        [sol.matricula]
      )
      if (existente.rows[0]?.activo) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'Esa boleta ya tiene un asesor activo.' })
      }

      if (existente.rows[0]) {
        idAlumno = existente.rows[0].id_alumno
        await client.query(
          `UPDATE alumno
              SET activo = true, fecha_baja = NULL, id_asesor = $1, id_subprograma = $2,
                  nombre = $3, correo = $4, fecha_ingreso = CURRENT_DATE
            WHERE id_alumno = $5`,
          [sol.id_asesor, sol.id_subprograma, sol.nombre_alumno, sol.correo_alumno, idAlumno]
        )
      } else {
        const ins = await client.query(
          `INSERT INTO alumno (matricula, nombre, correo, id_subprograma, id_asesor)
           VALUES ($1, $2, $3, $4, $5) RETURNING id_alumno`,
          [sol.matricula, sol.nombre_alumno, sol.correo_alumno, sol.id_subprograma, sol.id_asesor]
        )
        idAlumno = ins.rows[0].id_alumno
      }
    }

    if (aceptar && sol.tipo === 'BAJA') {
      if (!sol.id_alumno) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'La solicitud de baja no tiene alumno asociado.' })
      }

      const { rows: alRows } = await client.query(
        `SELECT matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor,
                semestre_actual, fecha_ingreso
           FROM alumno WHERE id_alumno = $1`,
        [sol.id_alumno]
      )
      const al = alRows[0]
      if (!al) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'El alumno de la solicitud ya no existe.' })
      }

      const eg = await client.query(
        `INSERT INTO alumno_egresado
           (matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor,
            semestres_cursados, fecha_ingreso, fecha_egreso)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_DATE)
         ON CONFLICT (matricula) DO UPDATE SET
           nombre = EXCLUDED.nombre,
           correo = EXCLUDED.correo,
           id_subprograma = EXCLUDED.id_subprograma,
           id_asesor = EXCLUDED.id_asesor,
           id_coasesor = EXCLUDED.id_coasesor,
           semestres_cursados = EXCLUDED.semestres_cursados,
           fecha_ingreso = EXCLUDED.fecha_ingreso,
           fecha_egreso = CURRENT_DATE
         RETURNING id_egresado`,
        [
          al.matricula,
          al.nombre,
          al.correo,
          al.id_subprograma,
          al.id_asesor,
          al.id_coasesor,
          al.semestre_actual,
          al.fecha_ingreso,
        ]
      )
      idEgresado = eg.rows[0].id_egresado

      await client.query('DELETE FROM alumno WHERE id_alumno = $1', [sol.id_alumno])
      idAlumno = null
    }

    const estatus = aceptar ? 'APROBADA' : 'RECHAZADA'
    await client.query(
      `UPDATE solicitud
          SET estatus = $1, resuelta_en = now(), id_admin = $2, comentario_admin = $3,
              id_alumno = $4, id_egresado = $5
        WHERE id_solicitud = $6`,
      [estatus, req.admin.id, comentario, idAlumno, idEgresado, id]
    )

    await client.query('COMMIT')
    res.json({ ok: true, estatus })
  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }
})

export default router
