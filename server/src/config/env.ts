import 'dotenv/config'

function required(name: string): string {
  const value = process.env[name]

  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}`)
  }

  return value
}

export const JWT_SECRET = required('JWT_SECRET')
export const MONGO_URL = required('MONGO_URL')
export const CLIENT_ORIGIN = required('CLIENT_ORIGIN')
export const PORT = Number(process.env.PORT ?? 3001)

export const TOKEN_EXPIRES_IN = '7d'
export const MIN_PASSWORD_LENGTH = 8
export const SERVER_ERROR_MESSAGE = 'Ha ocurrido un error en el servidor'
