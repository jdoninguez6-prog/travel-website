export const TOKEN_EXPIRES_IN = '7d'
export const MIN_PASSWORD_LENGTH = 8
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 30
export const MAX_TRAVELERS = 9
export const BCRYPT_SALT_ROUNDS = 10
export const MONGO_MAX_POOL_SIZE = 10

export const MESSAGES = {
  serverError: 'Ha ocurrido un error en el servidor',
  notFound: 'Recurso solicitado no encontrado',
  invalidData: 'Datos no válidos',
  invalidId: 'Identificador no válido',
  invalidJson: 'El cuerpo de la petición no es un JSON válido',

  authRequired: 'Se requiere autorización',
  invalidToken: 'Token no válido o expirado',
  signupFieldsRequired: 'El correo, la contraseña y el nombre son obligatorios',
  signinFieldsRequired: 'El correo y la contraseña son obligatorios',
  passwordTooShort: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  nameLength: `El nombre debe tener entre ${NAME_MIN_LENGTH} y ${NAME_MAX_LENGTH} caracteres`,
  emailTaken: 'Ya existe una cuenta con este correo',
  wrongCredentials: 'Correo o contraseña incorrectos',
  userNotFound: 'Usuario no encontrado',
  tooManySignins: 'Demasiados intentos de inicio de sesión. Inténtalo más tarde.',
  tooManySignups: 'Demasiados registros desde esta dirección. Inténtalo más tarde.',

  destinationRequired: 'El destino es obligatorio',
  invalidPrice: 'El precio no es válido',
  datesRequired: 'Las fechas de salida y regreso son obligatorias',
  departureInPast: 'La fecha de salida no puede estar en el pasado',
  returnBeforeDeparture: 'La fecha de regreso debe ser posterior a la de salida',
  invalidTravelers: `El número de viajeros debe ser entre 1 y ${MAX_TRAVELERS}`,
  invalidTripStyle: 'El estilo de viaje no es válido',
  bookingNotFound: 'Reserva no encontrada',
  bookingNotOwned: 'Esta reserva no te pertenece',
  bookingDeleted: 'Reserva eliminada',
} as const
