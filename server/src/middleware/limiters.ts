import { rateLimit } from 'express-rate-limit'
import { MESSAGES } from '../utils/constants.js'

export const signinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: MESSAGES.tooManySignins },
})

export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: MESSAGES.tooManySignups },
})
