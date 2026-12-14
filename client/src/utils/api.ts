import type { Booking, MessageResponse, NewBooking } from '../types/booking'
import type { User } from '../types/user'
import { API_URL } from './constants'
import { checkResponse } from './request'
import { getToken } from './token'

// The token is read on every request, so a new login is picked up right away.
function getHeaders(): Record<string, string> {
  const token = getToken()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  return fetch(`${API_URL}${path}`, { ...options, headers: getHeaders() }).then((response) =>
    checkResponse<T>(response),
  )
}

export function getCurrentUser(): Promise<User> {
  return request<User>('/users/me')
}

export function getBookings(): Promise<Booking[]> {
  return request<Booking[]>('/bookings')
}

export function createBooking(booking: NewBooking): Promise<Booking> {
  return request<Booking>('/bookings', {
    method: 'POST',
    body: JSON.stringify(booking),
  })
}

export function deleteBooking(bookingId: string): Promise<MessageResponse> {
  return request<MessageResponse>(`/bookings/${bookingId}`, { method: 'DELETE' })
}
