import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config/env.js'
import { UnauthorizedError } from '../errors/http-errors.js'
import { MESSAGES } from '../utils/constants.js'

export default function auth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    next(new UnauthorizedError(MESSAGES.authRequired))
    return
  }

  const token = header.slice('Bearer '.length)

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { _id: string }
    req.user = { _id: payload._id }
    next()
  } catch {
    next(new UnauthorizedError(MESSAGES.invalidToken))
  }
}
