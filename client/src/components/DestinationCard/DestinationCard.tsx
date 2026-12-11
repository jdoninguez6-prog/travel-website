import { Link } from 'react-router-dom'
import type { Destination } from '../../types/destination'
import type { CurrentWeather } from '../../types/weather'
import { formatTemperature, getWeatherLook } from '../../utils/weatherCodes'
import { getDestinationImage } from '../../utils/images'
import { PRICE_FORMATTER } from '../../utils/constants'
import arrowIcon from '../../images/icons/arrow-up-right.svg'
import '../../styles/card.css'
import '../../styles/notch.css'

interface DestinationCardProps {
  destination: Destination
  weather?: CurrentWeather
}

function DestinationCard({ destination, weather }: DestinationCardProps) {
  const look = weather ? getWeatherLook(weather.code) : null

  return (
    <article className="card">
      <img
        className="card__image"
        src={getDestinationImage(destination.slug)}
        alt={`${destination.landmark}, ${destination.name}`}
        loading="lazy"
      />
      <div className="card__shade" aria-hidden="true" />
      <span className="card__region">{destination.region}</span>
      {weather && look && (
        <span className="card__weather" title={look.label}>
          <img src={look.icon} alt="" width="18" height="18" />
          {formatTemperature(weather.temperature)}
          <span className="visually-hidden">, {look.label}</span>
        </span>
      )}

      <div className="card__info">
        <h3 className="card__title">{destination.name}</h3>
        <p className="card__landmark">{destination.landmark}</p>
        <p className="card__price">
          Desde{' '}
          <span className="card__price-value">
            {PRICE_FORMATTER.format(destination.priceFrom)}
          </span>
        </p>
      </div>

      <div className="notch">
        <Link
          className="notch__link"
          to={`/destinations/${destination.slug}`}
          aria-label={`Ver ${destination.name}`}
        >
          <img src={arrowIcon} alt="" width="24" height="24" />
        </Link>
      </div>
    </article>
  )
}

export default DestinationCard
