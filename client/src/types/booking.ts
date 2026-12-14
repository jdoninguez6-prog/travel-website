export type TripStyle =
  | 'Viaje guiado'
  | 'Por mi cuenta'
  | 'Aventura'
  | 'Cultural'
  | 'Lujo'
  | 'En familia'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface NewBooking {
  destinationSlug: string
  destinationName: string
  landmark: string
  priceFrom: number
  departureDate: string
  returnDate: string
  travelers: number
  tripStyle: TripStyle
}

export interface Booking extends NewBooking {
  _id: string
  owner: string
  status: BookingStatus
  createdAt: string
}

export interface MessageResponse {
  message: string
}
