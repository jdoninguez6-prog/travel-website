import { useContext, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import type { AuthLocationState } from '../../types/user'
import { SIGNIN_PATH } from '../../utils/constants'
import Preloader from '../Preloader/Preloader'

interface ProtectedRouteProps {
  isCheckingAuth: boolean
  children: ReactNode
}

function ProtectedRoute({ isCheckingAuth, children }: ProtectedRouteProps) {
  const currentUser = useContext(CurrentUserContext)
  const location = useLocation()

  if (isCheckingAuth) {
    return <Preloader text="Comprobando tu sesión..." />
  }

  if (!currentUser) {
    const state: AuthLocationState = { from: location.pathname }
    return <Navigate to={SIGNIN_PATH} replace state={state} />
  }

  return children
}

export default ProtectedRoute
