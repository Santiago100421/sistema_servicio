import jwt from 'jsonwebtoken'

export function requiereAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Se requiere iniciar sesión como administrador.' })
  }
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Sesión inválida o expirada.' })
  }
}
