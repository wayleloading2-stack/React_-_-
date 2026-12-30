import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useQuery } from './requests'
import { useAccount } from './store'
import type { User } from './types'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import { Status, NotFound } from './components/Status'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Details from './pages/Details'
import Auth from './pages/Auth'
import Checkout from './pages/Checkout'
import Bookings from './pages/Bookings'
import About from './pages/About'

interface RestoreSessionProps {
  done: () => void
}

function RestoreSession({ done }: RestoreSessionProps) {
  const { state, reload } = useQuery<User>('/auth/me')
  const setUser = useAccount(store => store.setUser)

  useEffect(() => {
    if (state.status === 'data') {
      setUser(state.data)
      done()
    }
    if (state.status === 'error' && !localStorage.getItem('token')) done()
  }, [state, done, setUser])

  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  return <Status />
}

export default function App() {
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('token')))
  const location = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname, location.search])

  if (checking) return <RestoreSession done={() => setChecking(false)} />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/hotels" element={<Catalog />} />
        <Route path="/hotels/:id" element={<Details />} />
        <Route path="/favorites" element={<Catalog favorites />} />
        <Route path="/about" element={<About />} />
        <Route element={<PrivateRoute />}>
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/booking/:id" element={<Checkout />} />
        </Route>
        <Route path="/login" element={<Auth key="login" />} />
        <Route path="/register" element={<Auth key="register" registerMode />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
