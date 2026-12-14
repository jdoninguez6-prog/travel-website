import { useContext } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import type { NotifyFunction } from '../../types/notification'
import type { AuthLocationState } from '../../types/user'
import { findDestination } from '../../utils/destinations'
import { getDestinationImage } from '../../utils/images'
import { PRICE_FORMATTER, SIGNIN_PATH } from '../../utils/constants'
import NotFound from '../NotFound/NotFound'
import Forecast from '../Forecast/Forecast'
import BookingForm from '../BookingForm/BookingForm'
import arrowLeftIcon from '../../images/icons/arrow-left.svg'
import '../../styles/destination-page.css'
import '../../styles/booking.css'

interface DestinationPageProps {
  onNotify: NotifyFunction
}

function DestinationPage({ onNotify }: DestinationPageProps) {
  const { slug = '' } = useParams<{ slug: string }>()
  const currentUser = useContext(CurrentUserContext)
  const location = useLocation()
  const destination = findDestination(slug)

  if (!destination) {
    return <NotFound />
  }

  return (
    <article className="destination-page">
      <Link className="back-link" to="/">
        <img src={arrowLeftIcon} alt="" width="20" height="20" />
        Volver a destinos
      </Link>

      <div className="destination-page__layout">
        <img
          className="destination-page__photo"
          src={getDestinationImage(destination.slug)}
          alt={`${destination.landmark}, ${destination.name}`}
        />

        <div>
          <p className="destination-page__region">{destination.region}</p>
          <h1 className="destination-page__title">{destination.name}</h1>
          <p className="destination-page__landmark">{destination.landmark}</p>
          <p className="destination-page__description">{destination.description}</p>

          <h2 className="destination-page__subtitle">Lo que no te puedes perder</h2>
          <ul className="destination-page__highlights">
            {destination.highlights.map((highlight) => (
              <li key={highlight} className="destination-page__highlight">
                {highlight}
              </li>
            ))}
          </ul>

          <dl className="destination-page__stats">
            <div className="destination-page__stat destination-page__stat_theme_accent">
              <dt className="destination-page__stat-label">Viajes desde</dt>
              <dd className="destination-page__stat-value">
                {PRICE_FORMATTER.format(destination.priceFrom)}
              </dd>
            </div>
            <div className="destination-page__stat">
              <dt className="destination-page__stat-label">Viajes disponibles</dt>
              <dd className="destination-page__stat-value">{destination.trips}</dd>
            </div>
          </dl>

          {currentUser ? (
            <BookingForm key={destination.slug} destination={destination} onNotify={onNotify} />
          ) : (
            <div className="booking booking_type_guest">
              <p className="booking__text">Inicia sesión para reservar este viaje.</p>
              <Link
                className="button button_type_light"
                to={SIGNIN_PATH}
                state={{ from: location.pathname } satisfies AuthLocationState}
              >
                Iniciar sesión
              </Link>
            </div>
          )}
        </div>
      </div>

      <Forecast key={destination.slug} destination={destination} />
    </article>
  )
}

export default DestinationPage
