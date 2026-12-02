import { Router } from 'express'
import { pool } from '../db.js'
import { requiereAdmin } from '../middleware/auth.js'

const router = Router()

router.post('/asesores', requiereAdmin, async (req, res) => {
  const { nombre, correo, id_programa } = req.body
  if (!nombre?.trim()) return res.status(400).json({ error: 'El nombre es obligatorio.' })
  if (!correo?.trim()) return res.status(400).json({ error: 'El correo es obligatorio.' })
  if (!id_programa) return res.status(400).json({ error: 'Selecciona un programa.' })

  const prog = await pool.query('SELECT 1 FROM programa WHERE id_programa = $1', [id_programa])
  if (prog.rowCount === 0) return res.status(400).json({ error: 'El programa no existe.' })

  const existe = await pool.query('SELECT 1 FROM asesor WHERE lower(correo) = lower($1)', [correo.trim()])
  if (existe.rowCount) return res.status(400).json({ error: 'Ya existe un profesor con ese correo.' })

  await pool.query(
    'INSERT INTO asesor (nombre, correo, id_programa) VALUES ($1, $2, $3)',
    [nombre.trim(), correo.trim(), id_programa]
  )
  res.status(201).json({ ok: true })
})

router.delete('/asesores/:id', requiereAdmin, async (req, res) => {
  const id = Number(req.params.id)
  if (!id) return res.status(400).json({ error: 'Id inválido.' })

  const alumnos = await pool.query('SELECT 1 FROM alumno WHERE id_asesor = $1 LIMIT 1', [id])
  if (alumnos.rowCount) {
    return res.status(400).json({ error: 'Este profesor tiene alumnos en su historial. No se puede eliminar.' })
  }

  const solicitudes = await pool.query('SELECT 1 FROM solicitud WHERE id_asesor = $1 LIMIT 1', [id])
  if (solicitudes.rowCount) {
    return res.status(400).json({ error: 'Este profesor tiene solicitudes en su historial. No se puede eliminar.' })
  }

  const del = await pool.query('DELETE FROM asesor WHERE id_asesor = $1', [id])
  if (del.rowCount === 0) return res.status(404).json({ error: 'El profesor no existe.' })
  res.json({ ok: true })
})

export default router
