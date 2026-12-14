import type { NextFunction, Request, Response } from 'express'
import mongoose from 'mongoose'
import { HttpError } from '../errors/http-errors.js'
import { MESSAGES } from '../utils/constants.js'

function hasCode(error: unknown, code: number) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code
}

function hasType(error: unknown, type: string) {
  return typeof error === 'object' && error !== null && 'type' in error && error.type === type
}

// Central error handler: every error in the app ends here.
export default function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    next(error)
    return
  }

  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ message: error.message })
    return
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ message: MESSAGES.invalidData })
    return
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: MESSAGES.invalidId })
    return
  }

  if (hasType(error, 'entity.parse.failed')) {
    res.status(400).json({ message: MESSAGES.invalidJson })
    return
  }

  if (hasCode(error, 11000)) {
    res.status(409).json({ message: MESSAGES.emailTaken })
    return
  }

  console.error(error)
  res.status(500).json({ message: MESSAGES.serverError })
}
