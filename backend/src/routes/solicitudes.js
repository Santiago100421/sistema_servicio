import { Router } from 'express'
import { pool } from '../db.js'
import { requiereAdmin } from '../middleware/auth.js'

const router = Router()
const LIMITE = 5
const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RE_BOLETA = /^[0-9A-Za-z]{5,20}$/

async function contarAlumnos(client, idAsesor) {
  const { rows } = await client.query(
    'SELECT COUNT(*)::int AS n FROM alumno WHERE id_asesor = $1',
    [idAsesor]
  )
  return rows[0].n
}

// Solicitud de ALTA (pública)
router.post('/solicitudes/alta', async (req, res) => {
  const profId = Number(req.body.profId)
  const idSub = Number(req.body.id_subprograma)
  const matricula = String(req.body.boleta ?? '').trim()
  const nombre = String(req.body.nombre ?? '').trim()
  const correo = String(req.body.correo ?? '').trim()

  if (!Number.isInteger(profId) || !matricula || !nombre || !correo) {
    return res.status(400).json({ error: 'Completa todos los datos del alumno.' })
  }
  if (!RE_BOLETA.test(matricula)) return res.status(400).json({ error: 'La boleta no es válida.' })
  if (nombre.length > 150) return res.status(400).json({ error: 'El nombre es demasiado largo.' })
  if (correo.length > 150 || !RE_CORREO.test(correo)) {
    return res.status(400).json({ error: 'El correo no es válido.' })
  }
  if (!Number.isInteger(idSub)) return res.status(400).json({ error: 'Selecciona un subprograma.' })

  const asesor = await pool.query('SELECT 1 FROM asesor WHERE id_asesor = $1', [profId])
  if (asesor.rowCount === 0) return res.status(400).json({ error: 'Selecciona un profesor válido.' })

  if ((await contarAlumnos(pool, profId)) >= LIMITE) {
    return res.status(400).json({ error: `Este profesor ya alcanzó el límite de ${LIMITE} alumnos.` })
  }

  const yaActivo = await pool.query('SELECT 1 FROM alumno WHERE matricula = $1 LIMIT 1', [matricula])
  if (yaActivo.rowCount) return res.status(400).json({ error: 'Esa boleta ya tiene un asesor activo.' })

  const pendiente = await pool.query(
    "SELECT 1 FROM solicitud WHERE matricula = $1 AND tipo = 'ALTA' AND estatus = 'PENDIENTE' LIMIT 1",
    [matricula]
  )
  if (pendiente.rowCount) {
    return res.status(400).json({ error: 'Esa boleta ya tiene una solicitud de alta pendiente.' })
  }

  const sp = await pool.query('SELECT 1 FROM subprograma WHERE id_subprograma = $1', [idSub])
  if (sp.rowCount === 0) return res.status(400).json({ error: 'El subprograma no existe.' })

  try {
    await pool.query(
      `INSERT INTO solicitud (tipo, id_asesor, matricula, nombre_alumno, correo_alumno, id_subprograma)
       VALUES ('ALTA', $1, $2, $3, $4, $5)`,
      [profId, matricula, nombre, correo, idSub]
    )
  } catch (e) {
    if (e.code === '23505') {
      return res.status(409).json({ error: 'Esa boleta ya tiene una solicitud de alta pendiente.' })
    }
    throw e
  }
  res.status(201).json({ ok: true })
})

// Solicitud de BAJA o EGRESO (pública)
router.post('/solicitudes/baja', async (req, res) => {
  const profId = Number(req.body.profId)
  const matricula = String(req.body.boleta ?? '').trim()
  const motivo = String(req.body.motivo ?? '').trim()
  const tipoSalida = req.body.tipoSalida ?? 'BAJA'

  if (!Number.isInteger(profId) || !matricula) {
    return res.status(400).json({ error: 'Selecciona un alumno.' })
  }
  if (!['BAJA', 'EGRESO'].includes(tipoSalida)) {
    return res.status(400).json({ error: 'Tipo de salida no válido.' })
  }
  if (!motivo) return res.status(400).json({ error: 'Escribe el motivo de la baja.' })
  if (motivo.length > 500) return res.status(400).json({ error: 'El motivo es demasiado largo.' })

  const { rows } = await pool.query(
    'SELECT id_alumno, nombre, correo FROM alumno WHERE matricula = $1 AND id_asesor = $2',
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

  try {
    await pool.query(
      `INSERT INTO solicitud (tipo, id_asesor, matricula, nombre_alumno, correo_alumno,
                              id_alumno, motivo, tipo_salida)
       VALUES ('BAJA', $1, $2, $3, $4, $5, $6, $7)`,
      [profId, matricula, alumno.nombre, alumno.correo, alumno.id_alumno, motivo, tipoSalida]
    )
  } catch (e) {
    if (e.code === '23505') {
      return res.status(409).json({ error: 'Ese alumno ya tiene una baja en revisión.' })
    }
    throw e
  }
  res.status(201).json({ ok: true })
})

// Aprobar / rechazar (solo administrador)
router.patch('/solicitudes/:id', requiereAdmin, async (req, res) => {
  const id = Number(req.params.id)
  const aceptar = req.body.aceptar === true
  const comentario = req.body.comentario?.trim() || null
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Id inválido.' })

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
    let idBaja = sol.id_baja
    let estatus = aceptar ? 'APROBADA' : 'RECHAZADA'
    let comentarioFinal = comentario

    if (aceptar && sol.tipo === 'ALTA') {
      if ((await contarAlumnos(client, sol.id_asesor)) >= LIMITE) {
        await client.query('ROLLBACK')
        return res.status(409).json({ error: `El profesor ya alcanzó su límite de ${LIMITE} alumnos.` })
      }

      const existente = await client.query('SELECT 1 FROM alumno WHERE matricula = $1', [sol.matricula])
      if (existente.rowCount) {
        await client.query('ROLLBACK')
        return res.status(409).json({ error: 'Esa boleta ya tiene un asesor activo.' })
      }

      const ins = await client.query(
        `INSERT INTO alumno (matricula, nombre, correo, id_subprograma, id_asesor)
         VALUES ($1, $2, $3, $4, $5) RETURNING id_alumno`,
        [sol.matricula, sol.nombre_alumno, sol.correo_alumno, sol.id_subprograma, sol.id_asesor]
      )
      idAlumno = ins.rows[0].id_alumno
    }

    if (aceptar && sol.tipo === 'BAJA') {
      const { rows: alRows } = sol.id_alumno
        ? await client.query(
            `SELECT matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor,
                    semestre_actual, fecha_ingreso
               FROM alumno WHERE id_alumno = $1`,
            [sol.id_alumno]
          )
        : { rows: [] }
      const al = alRows[0]

      if (!al) {
        // El alumno ya salió por otro lado (p. ej. egreso automático por semestres)
        estatus = 'RECHAZADA'
        comentarioFinal = 'El alumno ya no está activo (egresó o ya fue dado de baja).'
        idAlumno = null
      } else if (sol.tipo_salida === 'EGRESO') {
        const eg = await client.query(
          `INSERT INTO alumno_egresado
             (matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor,
              semestres_cursados, fecha_ingreso, fecha_egreso)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_DATE)
           ON CONFLICT (matricula) DO UPDATE SET
             nombre = EXCLUDED.nombre, correo = EXCLUDED.correo,
             id_subprograma = EXCLUDED.id_subprograma, id_asesor = EXCLUDED.id_asesor,
             id_coasesor = EXCLUDED.id_coasesor,
             semestres_cursados = EXCLUDED.semestres_cursados,
             fecha_ingreso = EXCLUDED.fecha_ingreso, fecha_egreso = CURRENT_DATE
           RETURNING id_egresado`,
          [al.matricula, al.nombre, al.correo, al.id_subprograma, al.id_asesor,
           al.id_coasesor, al.semestre_actual, al.fecha_ingreso]
        )
        idEgresado = eg.rows[0].id_egresado
        await client.query('DELETE FROM alumno WHERE id_alumno = $1', [sol.id_alumno])
        idAlumno = null
      } else {
        const b = await client.query(
          `INSERT INTO alumno_baja
             (matricula, nombre, correo, id_subprograma, id_asesor, id_coasesor,
              fecha_ingreso, motivo)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id_baja`,
          [al.matricula, al.nombre, al.correo, al.id_subprograma, al.id_asesor,
           al.id_coasesor, al.fecha_ingreso, sol.motivo]
        )
        idBaja = b.rows[0].id_baja
        await client.query('DELETE FROM alumno WHERE id_alumno = $1', [sol.id_alumno])
        idAlumno = null
      }
    }

    await client.query(
      `UPDATE solicitud
          SET estatus = $1, resuelta_en = now(), id_admin = $2, comentario_admin = $3,
              id_alumno = $4, id_egresado = $5, id_baja = $6
        WHERE id_solicitud = $7`,
      [estatus, req.admin.id, comentarioFinal, idAlumno, idEgresado, idBaja, id]
    )

    await client.query('COMMIT')
    res.json({ ok: true, estatus })
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {})
    if (e.code === 'P0001') {
      return res.status(409).json({ error: `El profesor ya alcanzó su límite de ${LIMITE} alumnos.` })
    }
    if (e.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un registro con esos datos (boleta o correo).' })
    }
    throw e
  } finally {
    client.release()
  }
})

export default router