import { useEffect, useState } from 'react'
import type { CurrentWeatherBySlug, RequestStatus } from '../types/weather'
import { DESTINATIONS } from '../utils/destinations'
import { getCurrentWeather } from '../utils/weatherApi'
import { readWeatherCache, writeWeatherCache } from '../utils/weatherCache'

interface CurrentWeatherState {
  status: RequestStatus
  weather: CurrentWeatherBySlug
}

function getInitialState(): CurrentWeatherState {
  const cached = readWeatherCache()
  return cached ? { status: 'success', weather: cached } : { status: 'loading', weather: {} }
}

export function useCurrentWeather() {
  const [state, setState] = useState<CurrentWeatherState>(getInitialState)
  const [attempt, setAttempt] = useState<number>(0)

  useEffect(() => {
    if (attempt === 0 && readWeatherCache()) return

    let ignore = false

    getCurrentWeather(DESTINATIONS)
      .then((weather) => {
        if (ignore) return
        writeWeatherCache(weather)
        setState({ status: 'success', weather })
      })
      .catch(() => {
        if (!ignore) setState({ status: 'error', weather: {} })
      })

    return () => {
      ignore = true
    }
  }, [attempt])

  const retry = () => {
    setState({ status: 'loading', weather: {} })
    setAttempt((count) => count + 1)
  }

  return { ...state, retry }
}
