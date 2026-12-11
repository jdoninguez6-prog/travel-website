export interface CurrentWeather {
  temperature: number
  code: number
}

export type CurrentWeatherBySlug = Record<string, CurrentWeather>

export interface DailyForecast {
  date: string
  code: number
  max: number
  min: number
}

export type RequestStatus = 'loading' | 'success' | 'error'

export interface OpenMeteoCurrentResponse {
  current: {
    temperature_2m: number
    weather_code: number
  }
}

export interface OpenMeteoDailyResponse {
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
  }
}
