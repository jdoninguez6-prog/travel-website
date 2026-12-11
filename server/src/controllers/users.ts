import type { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/user.js'
import { JWT_SECRET, MIN_PASSWORD_LENGTH, TOKEN_EXPIRES_IN } from '../config/env.js'
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../errors/http-errors.js'

interface UserFields {
  _id: { toString(): string }
  email: string
  name: string
}

// Only the fields the client needs. The password hash never leaves the server.
const toUserResponse = (user: UserFields) => ({
  _id: user._id.toString(),
  email: user.email,
  name: user.name,
})

const readText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

// POST /signup
export async function createUser(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const email = readText(body.email)
  const name = readText(body.name)
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !password || !name) {
    throw new BadRequestError('El correo, la contraseña y el nombre son obligatorios')
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new BadRequestError(
      `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
    )
  }

  if (name.length < 2 || name.length > 30) {
    throw new BadRequestError('El nombre debe tener entre 2 y 30 caracteres')
  }

  const existingUser = await User.exists({ email: email.toLowerCase() })

  if (existingUser) {
    throw new ConflictError('Ya existe una cuenta con este correo')
  }

  const hash = await bcrypt.hash(password, 10)
  const user = await User.create({ email, password: hash, name })

  res.status(201).json(toUserResponse(user))
}

// POST /signin
export async function login(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const email = readText(body.email)
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !password) {
    throw new BadRequestError('El correo y la contraseña son obligatorios')
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  const matches = user ? await bcrypt.compare(password, user.password) : false

  // Same answer for an unknown email and a wrong password.
  if (!user || !matches) {
    throw new UnauthorizedError('Correo o contraseña incorrectos')
  }

  const token = jwt.sign({ _id: user._id.toString() }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRES_IN,
  })

  res.json({ token, user: toUserResponse(user) })
}

// GET /users/me
export async function getCurrentUser(req: Request, res: Response) {
  const user = await User.findById(req.user?._id)

  if (!user) {
    throw new NotFoundError('Usuario no encontrado')
  }

  res.json(toUserResponse(user))
}
