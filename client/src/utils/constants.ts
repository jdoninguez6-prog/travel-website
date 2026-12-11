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
