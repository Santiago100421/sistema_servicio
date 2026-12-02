import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import publico from './routes/publico.js'
import auth from './routes/auth.js'
import asesores from './routes/asesores.js'
import solicitudes from './routes/solicitudes.js'

const app = express()
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.get('/api/salud', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT COUNT(*) FROM asesor')
    res.json({ ok: true, asesores: Number(rows[0].count) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

app.use('/api', publico)
app.use('/api/auth', auth)
app.use('/api', asesores)
app.use('/api', solicitudes)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.message || 'Error del servidor' })
})

app.listen(process.env.PORT, () => console.log(`API en http://localhost:${process.env.PORT}`))
