import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import type { Booking } from '../../types/booking'
import type { NotifyFunction } from '../../types/notification'
import type { RequestStatus } from '../../types/weather'
import { deleteBooking, getBookings } from '../../utils/api'
import { getErrorMessage } from '../../utils/request'
import { MESSAGES } from '../../utils/constants'
import Preloader from '../Preloader/Preloader'
import RequestError from '../RequestError/RequestError'
import TripCard from '../TripCard/TripCard'
import '../../styles/my-trips.css'

interface MyTripsProps {
  onNotify: NotifyFunction
}

function MyTrips({ onNotify }: MyTripsProps) {
  const currentUser = useContext(CurrentUserContext)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [status, setStatus] = useState<RequestStatus>('loading')
  const [attempt, setAttempt] = useState<number>(0)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    getBookings()
      .then((list) => {
        if (ignore) return
        setBookings(list)
        setStatus('success')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })

    return () => {
      ignore = true
    }
  }, [attempt])

  const handleRetry = () => {
    setStatus('loading')
    setAttempt((count) => count + 1)
  }

  const handleDelete = (bookingId: string) => {
    setDeletingId(bookingId)

    deleteBooking(bookingId)
      .then(() => {
        setBookings((list) => list.filter((booking) => booking._id !== bookingId))
        onNotify(MESSAGES.bookingDeleted)
      })
      .catch((error: unknown) => onNotify(getErrorMessage(error), 'error'))
      .finally(() => setDeletingId(null))
  }

  const countLabel = bookings.length === 1 ? '1 reserva' : `${bookings.length} reservas`

  return (
    <section className="trips" aria-labelledby="trips-title">
      <h1 id="trips-title" className="trips__title">
        Mis viajes
      </h1>
      <p className="trips__subtitle">
        Hola, {currentUser?.name}.{' '}
        {status === 'success' && bookings.length > 0
          ? `Tienes ${countLabel}.`
          : 'Aquí verás los viajes que reserves.'}
      </p>

      {status === 'loading' && <Preloader text="Cargando tus reservas..." />}

      {status === 'error' && <RequestError onRetry={handleRetry} />}

      {status === 'success' && bookings.length === 0 && (
        <div className="trips__empty">
          <p className="trips__empty-text">Todavía no has reservado ningún viaje.</p>
          <Link className="button button_type_light" to="/">
            Explorar destinos
          </Link>
        </div>
      )}

      {status === 'success' && bookings.length > 0 && (
        <ul className="trips__list">
          {bookings.map((booking) => (
            <TripCard
              key={booking._id}
              booking={booking}
              isDeleting={deletingId === booking._id}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default MyTrips
