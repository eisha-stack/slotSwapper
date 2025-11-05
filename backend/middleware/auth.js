import jwt from 'jsonwebtoken'

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'No token provided' })
    const token = authHeader.slice(7)
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret-change-in-production')
    req.userId = decoded.userId
    next()
  } catch (e) {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}


