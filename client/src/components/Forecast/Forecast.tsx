import { useEffect, useState } from 'react'
import type { Destination } from '../../types/destination'
import type { DailyForecast, RequestStatus } from '../../types/weather'
import { getForecast } from '../../utils/weatherApi'
import { formatTemperature, getWeatherLook } from '../../utils/weatherCodes'
import { DAY_FORMATTER, EMPTY_RESULTS_MESSAGE, FORECAST_DAYS } from '../../utils/constants'
import Preloader from '../Preloader/Preloader'
import RequestError from '../RequestError/RequestError'
import '../../styles/forecast.css'

interface ForecastProps {
  destination: Destination
}

function Forecast({ destination }: ForecastProps) {
  const [days, setDays] = useState<DailyForecast[]>([])
  const [status, setStatus] = useState<RequestStatus>('loading')
  const [attempt, setAttempt] = useState<number>(0)

  useEffect(() => {
    let ignore = false

    getForecast(destination)
      .then((forecast) => {
        if (ignore) return
        setDays(forecast)
        setStatus('success')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })

    return () => {
      ignore = true
    }
  }, [destination, attempt])

  const handleRetry = () => {
    setStatus('loading')
    setAttempt((count) => count + 1)
  }

  return (
    <section className="forecast" aria-labelledby="forecast-title">
      <h2 id="forecast-title" className="forecast__title">
        Clima en {destination.landmark}
      </h2>
      <p className="forecast__subtitle">
        Pronóstico de los próximos {FORECAST_DAYS} días, en tiempo real.
      </p>

      {status === 'loading' && <Preloader text="Cargando el pronóstico..." size="small" />}

      {status === 'error' && <RequestError onRetry={handleRetry} />}

      {status === 'success' && days.length === 0 && (
        <p className="forecast__subtitle">{EMPTY_RESULTS_MESSAGE}</p>
      )}

      {status === 'success' && days.length > 0 && (
        <ul className="forecast__list">
          {days.map((day) => {
            const look = getWeatherLook(day.code)

            return (
              <li key={day.date} className="forecast__day">
                <p className="forecast__date">
                  {DAY_FORMATTER.format(new Date(`${day.date}T12:00:00`))}
                </p>
                <img src={look.icon} alt="" width="32" height="32" />
                <p className="forecast__label">{look.label}</p>
                <p className="forecast__temps">
                  {formatTemperature(day.max)}{' '}
                  <span className="forecast__min">{formatTemperature(day.min)}</span>
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default Forecast
