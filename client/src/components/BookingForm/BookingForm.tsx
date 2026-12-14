import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { TripStyle } from '../../types/booking'
import type { Destination } from '../../types/destination'
import type { NotifyFunction } from '../../types/notification'
import { createBooking } from '../../utils/api'
import { addDays, toInputDate } from '../../utils/dates'
import { getErrorMessage } from '../../utils/request'
import {
  MAX_TRAVELERS,
  MESSAGES,
  MY_TRIPS_PATH,
  PRICE_FORMATTER,
  TRIP_STYLES,
} from '../../utils/constants'
import '../../styles/form.css'
import '../../styles/booking.css'

interface BookingFormProps {
  destination: Destination
  onNotify: NotifyFunction
}

function BookingForm({ destination, onNotify }: BookingFormProps) {
  const today = toInputDate(new Date())
  const [departureDate, setDepartureDate] = useState<string>('')
  const [returnDate, setReturnDate] = useState<string>('')
  const [travelers, setTravelers] = useState<number>(1)
  const [tripStyle, setTripStyle] = useState<TripStyle>(TRIP_STYLES[0])
  const [error, setError] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [isBooked, setIsBooked] = useState<boolean>(false)

  const minReturnDate = addDays(departureDate || today, 1)

  const resetForm = () => {
    setDepartureDate('')
    setReturnDate('')
    setTravelers(1)
    setTripStyle(TRIP_STYLES[0])
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsBooked(false)

    if (returnDate <= departureDate) {
      setError(MESSAGES.returnBeforeDeparture)
      return
    }

    setIsSubmitting(true)

    createBooking({
      destinationSlug: destination.slug,
      destinationName: destination.name,
      landmark: destination.landmark,
      priceFrom: destination.priceFrom,
      departureDate,
      returnDate,
      travelers,
      tripStyle,
    })
      .then(() => {
        resetForm()
        setIsBooked(true)
        onNotify(MESSAGES.bookingCreated)
      })
      .catch((requestError: unknown) => {
        const message = getErrorMessage(requestError)
        setError(message)
        onNotify(message, 'error')
      })
      .finally(() => setIsSubmitting(false))
  }

  return (
    <section className="booking" aria-labelledby="booking-title">
      <h2 id="booking-title" className="booking__title">
        Reserva tu viaje a {destination.name}
      </h2>
      <p className="booking__text">Elige las fechas y te guardamos el lugar.</p>

      <form className="booking__form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Salida</span>
          <input
            className="field__input"
            type="date"
            name="departureDate"
            required
            min={today}
            value={departureDate}
            onChange={(event) => setDepartureDate(event.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Regreso</span>
          <input
            className="field__input"
            type="date"
            name="returnDate"
            required
            min={minReturnDate}
            value={returnDate}
            onChange={(event) => setReturnDate(event.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Viajeros</span>
          <input
            className="field__input"
            type="number"
            name="travelers"
            required
            min={1}
            max={MAX_TRAVELERS}
            value={travelers}
            onChange={(event) => setTravelers(Number(event.target.value))}
          />
        </label>

        <label className="field">
          <span className="field__label">Estilo de viaje</span>
          <select
            className="field__input"
            name="tripStyle"
            value={tripStyle}
            onChange={(event) => setTripStyle(event.target.value as TripStyle)}
          >
            {TRIP_STYLES.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </label>

        <p className="booking__total booking__wide">
          Total estimado:{' '}
          <span className="booking__total-value">
            {PRICE_FORMATTER.format(destination.priceFrom * (travelers || 1))}
          </span>
        </p>

        {error && (
          <p className="form-message form-message_type_error booking__wide" role="alert">
            {error}
          </p>
        )}

        {isBooked && (
          <p className="form-message form-message_type_success booking__wide" role="status">
            ¡Listo! Tu reserva está en{' '}
            <Link className="form-message__link" to={MY_TRIPS_PATH}>
              Mis viajes
            </Link>
            .
          </p>
        )}

        <button
          className="button button_type_accent booking__wide"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Reservando...' : 'Reservar viaje'}
        </button>
      </form>
    </section>
  )
}

export default BookingForm
