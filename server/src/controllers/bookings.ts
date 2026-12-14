import type { Request, Response } from 'express'
import Booking, { TRIP_STYLES } from '../models/booking.js'
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/http-errors.js'
import { MAX_TRAVELERS, MESSAGES } from '../utils/constants.js'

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
    throw new BadRequestError(MESSAGES.destinationRequired)
  }

  if (!Number.isFinite(priceFrom) || priceFrom < 0) {
    throw new BadRequestError(MESSAGES.invalidPrice)
  }

  if (!departureDate || !returnDate) {
    throw new BadRequestError(MESSAGES.datesRequired)
  }

  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  if (departureDate < today) {
    throw new BadRequestError(MESSAGES.departureInPast)
  }

  if (returnDate <= departureDate) {
    throw new BadRequestError(MESSAGES.returnBeforeDeparture)
  }

  if (!Number.isInteger(travelers) || travelers < 1 || travelers > MAX_TRAVELERS) {
    throw new BadRequestError(MESSAGES.invalidTravelers)
  }

  if (!isTripStyle(tripStyle)) {
    throw new BadRequestError(MESSAGES.invalidTripStyle)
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
    throw new NotFoundError(MESSAGES.bookingNotFound)
  }

  if (booking.owner.toString() !== req.user?._id) {
    throw new ForbiddenError(MESSAGES.bookingNotOwned)
  }

  await booking.deleteOne()
  res.json({ message: MESSAGES.bookingDeleted })
}
