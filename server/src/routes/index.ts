import { Router } from 'express'
import { createUser, login } from '../controllers/users.js'
import auth from '../middleware/auth.js'
import { signinLimiter, signupLimiter } from '../middleware/limiters.js'
import usersRouter from './users.js'
import bookingsRouter from './bookings.js'

const router = Router()

// Open routes: they hand out the token.
router.post('/signup', signupLimiter, createUser)
router.post('/signin', signinLimiter, login)

// Protected resources: a valid token is required.
// Unknown addresses skip this and get a clear 404 in app.ts.
router.use('/users', auth, usersRouter)
router.use('/bookings', auth, bookingsRouter)

export default router
