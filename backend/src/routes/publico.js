import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

// Asesores con sus alumnos activos
router.get('/asesores', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT a.id_asesor AS id, a.nombre, p.nombre AS programa,
      COALESCE(json_agg(json_build_object(
        'boleta', al.matricula,
        'nombre', al.nombre,
        'bajaPendiente', EXISTS (
          SELECT 1 FROM solicitud s
          WHERE s.id_alumno = al.id_alumno AND s.tipo = 'BAJA' AND s.estatus = 'PENDIENTE')
      ) ORDER BY al.nombre) FILTER (WHERE al.id_alumno IS NOT NULL), '[]'::json) AS alumnos
    FROM asesor a
    LEFT JOIN programa p ON p.id_programa = a.id_programa
    LEFT JOIN alumno al ON al.id_asesor = a.id_asesor AND al.activo
    GROUP BY a.id_asesor, p.nombre
    ORDER BY a.nombre`)
  res.json(rows)
})

// Solicitudes pendientes (vista pública y del admin)
router.get('/solicitudes', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT s.id_solicitud AS id, s.tipo, s.id_asesor AS "profId", a.nombre AS "profNombre",
           s.matricula AS boleta, COALESCE(s.nombre_alumno, al.nombre) AS nombre,
           s.correo_alumno AS correo, s.motivo
    FROM solicitud s
    JOIN asesor a ON a.id_asesor = s.id_asesor
    LEFT JOIN alumno al ON al.id_alumno = s.id_alumno
    WHERE s.estatus = 'PENDIENTE'
    ORDER BY s.creada_en`)
  res.json(rows)
})

// Programas con sus subprogramas (alta de profesor y de alumno)
router.get('/programas', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT p.id_programa AS id, p.nombre,
      COALESCE(json_agg(json_build_object('id', sp.id_subprograma, 'nombre', sp.nombre)
        ORDER BY sp.nombre) FILTER (WHERE sp.id_subprograma IS NOT NULL), '[]'::json) AS subprogramas
    FROM programa p
    LEFT JOIN subprograma sp ON sp.id_programa = p.id_programa
    GROUP BY p.id_programa, p.nombre
    ORDER BY p.nombre`)
  res.json(rows)
})

// Lista plana de subprogramas
router.get('/subprogramas', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT sp.id_subprograma AS id, sp.nombre, p.nombre AS programa
    FROM subprograma sp JOIN programa p ON p.id_programa = sp.id_programa
    ORDER BY p.nombre, sp.nombre`)
  res.json(rows)
})

export default router
