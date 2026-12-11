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
