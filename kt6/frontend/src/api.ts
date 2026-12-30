import axios from 'axios'
import type { Booking, BookingForm, Login, Message, Registration, Session, User } from './types'
import { useAccount } from './store'

export const api = axios.create({ baseURL: '/api', timeout: 10000 })

export function clearSession() {
  localStorage.removeItem('token')
  useAccount.getState().setUser(null)
}

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})

api.interceptors.response.use(
  response => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.headers.Authorization) {
      clearSession()
    }
    return Promise.reject(error)
  }
)

export function errorText(error: unknown) {
  if (axios.isAxiosError<{ detail: unknown }>(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (error.response?.status === 422) return 'Проверьте значения полей'
    if (error.response?.status === 404) return 'Страница не найдена'
  }
  return 'Не удалось связаться с сервером. Повторите попытку.'
}

export const register = (form: Registration) => api.post<User>('/auth/register', form)
export const login = (form: Login) => api.post<Session>('/auth/login', form)
export const logout = () => api.post<Message>('/auth/logout')
export const book = (form: BookingForm) => api.post<Booking>('/bookings', form)
export const cancelBooking = (id: number) => api.delete<Message>('/bookings/' + id)
