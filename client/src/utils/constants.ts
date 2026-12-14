import type { BookingStatus, TripStyle } from '../types/booking'
import type { RegionFilterValue } from '../types/destination'

export const SITE_NAME = 'Wanderly'
export const AUTHOR_NAME = 'Jesús Domínguez'
export const AUTHOR_GITHUB_URL = 'https://github.com/jdoninguez6-prog'

export const PAGE_SIZE = 9

export const FEATURED_SLUG = 'japan'
export const SECOND_FEATURED_SLUG = 'peru'

export const REGION_FILTERS: RegionFilterValue[] = [
  'Todos',
  'Norteamérica',
  'Sudamérica',
  'Europa',
  'Asia',
  'África',
  'Oceanía',
]

export const PRICE_FORMATTER = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const NAV_LINKS = [
  { path: '/', label: 'Explorar' },
  { path: '/about', label: 'Sobre el autor' },
]

export const MY_TRIPS_PATH = '/my-trips'
export const SIGNIN_PATH = '/signin'
export const SIGNUP_PATH = '/signup'

export const TECHNOLOGIES = ['React', 'TypeScript', 'Vite', 'React Router', 'CSS Grid y Flexbox']

export const WEATHER_API_URL: string =
  import.meta.env.VITE_WEATHER_API_URL ?? 'https://api.open-meteo.com/v1/forecast'

export const WEATHER_CACHE_KEY = 'wanderly-current-weather'
export const WEATHER_CACHE_MAX_AGE_MS = 30 * 60 * 1000
export const FORECAST_DAYS = 7

export const REQUEST_ERROR_MESSAGE =
  'Algo salió mal con la solicitud. Puede ser un problema de conexión o del servidor. Inténtalo de nuevo más tarde.'
export const EMPTY_RESULTS_MESSAGE = 'No se encontró nada'

export const DAY_FORMATTER = new Intl.DateTimeFormat('es-MX', {
  weekday: 'short',
  day: 'numeric',
})

// Wanderly API (server folder). Without .env it falls back to the local server.
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

export const TOKEN_STORAGE_KEY = 'wanderly-token'
export const MIN_PASSWORD_LENGTH = 8
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 30
export const MAX_TRAVELERS = 9
export const NOTIFICATION_DURATION_MS = 4000

export const TRIP_STYLES: TripStyle[] = [
  'Viaje guiado',
  'Por mi cuenta',
  'Aventura',
  'Cultural',
  'Lujo',
  'En familia',
]

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
}

// Booking dates are stored as UTC midnight, so they are shown in UTC too.
export const TRIP_DATE_FORMATTER = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export const MESSAGES = {
  signupSuccess: '¡Cuenta creada! Ya puedes iniciar sesión.',
  logout: 'Has cerrado sesión. ¡Vuelve pronto!',
  bookingCreated: 'Reserva creada. La encontrarás en "Mis viajes".',
  bookingDeleted: 'Reserva eliminada.',
  returnBeforeDeparture: 'La fecha de regreso debe ser posterior a la de salida.',
  welcome: (name: string) => `¡Hola, ${name}! Has iniciado sesión.`,
}
