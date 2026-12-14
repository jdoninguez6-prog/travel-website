import { Schema, model } from 'mongoose'
import { MAX_TRAVELERS } from '../utils/constants.js'

export const TRIP_STYLES = [
  'Viaje guiado',
  'Por mi cuenta',
  'Aventura',
  'Cultural',
  'Lujo',
  'En familia',
] as const

export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled'] as const

const bookingSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    destinationSlug: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    destinationName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    landmark: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    priceFrom: {
      type: Number,
      required: true,
      min: 0,
    },
    departureDate: {
      type: Date,
      required: true,
    },
    returnDate: {
      type: Date,
      required: true,
    },
    travelers: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_TRAVELERS,
    },
    tripStyle: {
      type: String,
      required: true,
      enum: TRIP_STYLES,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'pending',
    },
  },
  { timestamps: true },
)

export default model('Booking', bookingSchema)
