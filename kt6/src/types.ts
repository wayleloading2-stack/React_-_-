export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'user'
}

export interface Login {
  email: string
  password: string
}

export interface Registration extends Login {
  name: string
}

export interface Session {
  token: string
  user: User
}

export interface Hotel {
  id: number
  title: string
  city: string
  kind: string
  price: number
  capacity: number
  description: string
  images: string[]
}

export interface BookingForm {
  hotelId: number
  checkIn: string
  checkOut: string
  guests: number
}

export interface Booking extends BookingForm {
  id: number
  total: number
  hotel: Hotel
}

export interface Message {
  message: string
}

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error', error: string }
  | { status: 'data', data: T }
