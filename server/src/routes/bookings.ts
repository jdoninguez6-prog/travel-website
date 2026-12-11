import { Router } from 'express'
import { createBooking, deleteBooking, getBookings } from '../controllers/bookings.js'

const router = Router()

router.get('/', getBookings)
router.post('/', createBooking)
router.delete('/:bookingId', deleteBooking)

export default router
