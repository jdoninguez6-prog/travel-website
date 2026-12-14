import { Link } from 'react-router-dom'
import type { Booking } from '../../types/booking'
import { getDestinationImage } from '../../utils/images'
import {
  BOOKING_STATUS_LABELS,
  PRICE_FORMATTER,
  TRIP_DATE_FORMATTER,
} from '../../utils/constants'

interface TripCardProps {
  booking: Booking
  isDeleting: boolean
  onDelete: (bookingId: string) => void
}

function TripCard({ booking, isDeleting, onDelete }: TripCardProps) {
  const departure = TRIP_DATE_FORMATTER.format(new Date(booking.departureDate))
  const comeback = TRIP_DATE_FORMATTER.format(new Date(booking.returnDate))
  const travelersLabel = booking.travelers === 1 ? '1 viajero' : `${booking.travelers} viajeros`

  return (
    <li className="trip">
      <img
        className="trip__image"
        src={getDestinationImage(booking.destinationSlug)}
        alt={`${booking.landmark}, ${booking.destinationName}`}
        loading="lazy"
      />

      <div className="trip__body">
        <div className="trip__header">
          <div>
            <h2 className="trip__title">
              <Link className="trip__title-link" to={`/destinations/${booking.destinationSlug}`}>
                {booking.destinationName}
              </Link>
            </h2>
            {booking.landmark && <p className="trip__landmark">{booking.landmark}</p>}
          </div>
          <span className={`trip__status trip__status_type_${booking.status}`}>
            {BOOKING_STATUS_LABELS[booking.status]}
          </span>
        </div>

        <dl className="trip__details">
          <div>
            <dt className="trip__label">Fechas</dt>
            <dd className="trip__value">
              {departure} – {comeback}
            </dd>
          </div>
          <div>
            <dt className="trip__label">Viajeros</dt>
            <dd className="trip__value">{travelersLabel}</dd>
          </div>
          <div>
            <dt className="trip__label">Estilo</dt>
            <dd className="trip__value">{booking.tripStyle}</dd>
          </div>
          <div>
            <dt className="trip__label">Total estimado</dt>
            <dd className="trip__value">
              {PRICE_FORMATTER.format(booking.priceFrom * booking.travelers)}
            </dd>
          </div>
        </dl>

        <button
          className="button button_type_outline trip__delete"
          type="button"
          disabled={isDeleting}
          onClick={() => onDelete(booking._id)}
        >
          {isDeleting ? 'Eliminando...' : 'Eliminar reserva'}
        </button>
      </div>
    </li>
  )
}

export default TripCard
