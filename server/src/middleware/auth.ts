import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config/env.js'
import { UnauthorizedError } from '../errors/http-errors.js'

export default function auth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    next(new UnauthorizedError('Se requiere autorización'))
    return
  }

  const token = header.slice('Bearer '.length)

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { _id: string }
    req.user = { _id: payload._id }
    next()
  } catch {
    next(new UnauthorizedError('Token no válido o expirado'))
  }
}
