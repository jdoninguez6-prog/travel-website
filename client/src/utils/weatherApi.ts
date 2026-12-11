import type { Destination } from '../types/destination'
import type {
  CurrentWeatherBySlug,
  DailyForecast,
  OpenMeteoCurrentResponse,
  OpenMeteoDailyResponse,
} from '../types/weather'
import { FORECAST_DAYS, WEATHER_API_URL } from './constants'

function checkResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return response.json() as Promise<T>
  }

  return Promise.reject(new Error(`Error ${response.status}`))
}

// One request returns the current weather for every destination.
export function getCurrentWeather(
  destinations: Destination[],
): Promise<CurrentWeatherBySlug> {
  const latitudes = destinations.map((destination) => destination.latitude).join(',')
  const longitudes = destinations.map((destination) => destination.longitude).join(',')
  const url = `${WEATHER_API_URL}?latitude=${latitudes}&longitude=${longitudes}&current=temperature_2m,weather_code&timezone=auto`

  return fetch(url)
    .then((response) =>
      checkResponse<OpenMeteoCurrentResponse | OpenMeteoCurrentResponse[]>(response),
    )
    .then((data) => {
      const locations = Array.isArray(data) ? data : [data]
      const weather: CurrentWeatherBySlug = {}

      destinations.forEach((destination, index) => {
        const location = locations[index]

        if (location) {
          weather[destination.slug] = {
            temperature: location.current.temperature_2m,
            code: location.current.weather_code,
          }
        }
      })

      return weather
    })
}

export function getForecast(destination: Destination): Promise<DailyForecast[]> {
  const url = `${WEATHER_API_URL}?latitude=${destination.latitude}&longitude=${destination.longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=${FORECAST_DAYS}&timezone=auto`

  return fetch(url)
    .then((response) => checkResponse<OpenMeteoDailyResponse>(response))
    .then(({ daily }) =>
      daily.time.map((date, index) => ({
        date,
        code: daily.weather_code[index] ?? 0,
        max: daily.temperature_2m_max[index] ?? 0,
        min: daily.temperature_2m_min[index] ?? 0,
      })),
    )
}
