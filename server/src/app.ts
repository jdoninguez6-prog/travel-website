import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { CLIENT_ORIGIN, MONGO_URL, PORT } from './config/env.js'
import errorHandler from './middleware/error-handler.js'
import { NotFoundError } from './errors/http-errors.js'
import router from './routes/index.js'
import { MESSAGES, MONGO_MAX_POOL_SIZE } from './utils/constants.js'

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

app.use(router)

app.use(() => {
  throw new NotFoundError(MESSAGES.notFound)
})

app.use(errorHandler)

mongoose
  .connect(MONGO_URL, { maxPoolSize: MONGO_MAX_POOL_SIZE })
  .then(() => console.log('Conectado a MongoDB'))
  .catch((error: unknown) => console.error('Error al conectar a MongoDB:', error))

// On Vercel the platform starts the app, so we only listen locally.
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`))
}

export default app
