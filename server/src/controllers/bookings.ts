import type { Request, Response } from 'express'
import Booking, { TRIP_STYLES } from '../models/booking.js'
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/http-errors.js'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

type TripStyle = (typeof TRIP_STYLES)[number]

const isTripStyle = (value: string): value is TripStyle =>
  (TRIP_STYLES as readonly string[]).includes(value)

const readText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

function readDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return null

  const date = new Date(`${value}T00:00:00.000Z`)
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)

  return isRealDate ? date : null
}

// GET /bookings: only my bookings, newest first.
export async function getBookings(req: Request, res: Response) {
  const bookings = await Booking.find({ owner: req.user?._id }).sort({ createdAt: -1 })
  res.json(bookings)
}

// POST /bookings
export async function createBooking(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const destinationSlug = readText(body.destinationSlug)
  const destinationName = readText(body.destinationName)
  const landmark = readText(body.landmark)
  const priceFrom = Number(body.priceFrom)
  const travelers = Number(body.travelers)
  const tripStyle = readText(body.tripStyle)
  const departureDate = readDate(body.departureDate)
  const returnDate = readDate(body.returnDate)

  if (!destinationSlug || !destinationName) {
    throw new BadRequestError('El destino es obligatorio')
  }

  if (!Number.isFinite(priceFrom) || priceFrom < 0) {
    throw new BadRequestError('El precio no es válido')
  }

  if (!departureDate || !returnDate) {
    throw new BadRequestError('Las fechas de salida y regreso son obligatorias')
  }

  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  if (departureDate < today) {
    throw new BadRequestError('La fecha de salida no puede estar en el pasado')
  }

  if (returnDate <= departureDate) {
    throw new BadRequestError('La fecha de regreso debe ser posterior a la de salida')
  }

  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 9) {
    throw new BadRequestError('El número de viajeros debe ser entre 1 y 9')
  }

  if (!isTripStyle(tripStyle)) {
    throw new BadRequestError('El estilo de viaje no es válido')
  }

  const booking = await Booking.create({
    owner: req.user?._id,
    destinationSlug,
    destinationName,
    landmark,
    priceFrom,
    departureDate,
    returnDate,
    travelers,
    tripStyle,
  })

  res.status(201).json(booking)
}

// DELETE /bookings/:bookingId
// First 404 (does it exist?), then 403 (is it yours?).
export async function deleteBooking(req: Request, res: Response) {
  const booking = await Booking.findById(req.params.bookingId)

  if (!booking) {
    throw new NotFoundError('Reserva no encontrada')
  }

  if (booking.owner.toString() !== req.user?._id) {
    throw new ForbiddenError('Esta reserva no te pertenece')
  }

  await booking.deleteOne()
  res.json({ message: 'Reserva eliminada' })
}
