import type { CurrentWeatherBySlug } from '../types/weather'
import { WEATHER_CACHE_KEY, WEATHER_CACHE_MAX_AGE_MS } from './constants'

interface WeatherCache {
  savedAt: number
  data: CurrentWeatherBySlug
}

// Returns saved weather if it is recent enough, otherwise null.
export function readWeatherCache(): CurrentWeatherBySlug | null {
  try {
    const saved = localStorage.getItem(WEATHER_CACHE_KEY)
    if (!saved) return null

    const cache = JSON.parse(saved) as WeatherCache
    const isFresh = Date.now() - cache.savedAt < WEATHER_CACHE_MAX_AGE_MS

    return isFresh ? cache.data : null
  } catch {
    return null
  }
}

export function writeWeatherCache(data: CurrentWeatherBySlug): void {
  try {
    const cache: WeatherCache = { savedAt: Date.now(), data }
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Storage can be full or blocked; the app still works without it.
  }
}
