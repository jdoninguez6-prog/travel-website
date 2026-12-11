import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { CLIENT_ORIGIN, MONGO_URL, PORT } from './config/env.js'
import { createUser, login } from './controllers/users.js'
import auth from './middleware/auth.js'
import errorHandler from './middleware/error-handler.js'
import { signinLimiter, signupLimiter } from './middleware/limiters.js'
import { NotFoundError } from './errors/http-errors.js'
import usersRouter from './routes/users.js'
import bookingsRouter from './routes/bookings.js'

const app = express()

// The hosting platform sits in front of the app as a proxy.
app.set('trust proxy', 1)

app.use(
  cors({
    origin: CLIENT_ORIGIN.split(',').map((origin) => origin.trim()),
  }),
)
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Open routes: they hand out the token.
app.post('/signup', signupLimiter, createUser)
app.post('/signin', signinLimiter, login)

// Everything below needs a valid token.
app.use(auth)
app.use('/users', usersRouter)
app.use('/bookings', bookingsRouter)

app.use(() => {
  throw new NotFoundError('Recurso solicitado no encontrado')
})

app.use(errorHandler)

mongoose
  .connect(MONGO_URL, { maxPoolSize: 10 })
  .then(() => console.log('Conectado a MongoDB'))
  .catch((error: unknown) => console.error('Error al conectar a MongoDB:', error))

// On Vercel the platform starts the app, so we only listen locally.
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`))
}

export default app
