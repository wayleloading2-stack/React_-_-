import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAccount } from '../store'

export default function PrivateRoute() {
  const user = useAccount(state => state.user)
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }
  return <Outlet />
}
