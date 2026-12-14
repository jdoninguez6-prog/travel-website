import 'dotenv/config'

const isProduction = process.env.NODE_ENV === 'production'

// Valores por defecto solo para desarrollo local: así la API arranca sin .env.
// En producción todas las variables son obligatorias.
const DEV_DEFAULTS: Record<string, string> = {
  JWT_SECRET: 'dev-secret-solo-para-desarrollo-local',
  MONGO_URL: 'mongodb://127.0.0.1:27017/wanderly',
  CLIENT_ORIGIN: 'http://localhost:3000',
}

function getEnv(name: string): string {
  const value = process.env[name]

  if (value) {
    return value
  }

  if (isProduction) {
    throw new Error(`Falta la variable de entorno ${name}`)
  }

  return DEV_DEFAULTS[name]
}

export const JWT_SECRET = getEnv('JWT_SECRET')
export const MONGO_URL = getEnv('MONGO_URL')
export const CLIENT_ORIGIN = getEnv('CLIENT_ORIGIN')
export const PORT = Number(process.env.PORT ?? 3001)
