import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

router.post('/login', async (req, res) => {
  const { correo, password } = req.body
  if (!correo || !password) {
    return res.status(400).json({ error: 'Ingresa correo y contraseña.' })
  }

  const { rows } = await pool.query(
    'SELECT id_admin, correo, password_hash FROM administrador WHERE lower(correo) = lower($1)',
    [correo]
  )
  const admin = rows[0]
  if (!admin) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
  }

  const coincide = await bcrypt.compare(password, admin.password_hash)
  if (!coincide) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
  }

  const token = jwt.sign(
    { id: admin.id_admin, correo: admin.correo },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  )
  res.json({ token, admin: { id: admin.id_admin, correo: admin.correo } })
})

export default router
