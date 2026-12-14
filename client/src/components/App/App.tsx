import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Header from '../Header/Header'
import Main from '../Main/Main'
import DestinationPage from '../DestinationPage/DestinationPage'
import About from '../About/About'
import Login from '../Login/Login'
import Register from '../Register/Register'
import MyTrips from '../MyTrips/MyTrips'
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute'
import Notification from '../Notification/Notification'
import NotFound from '../NotFound/NotFound'
import Footer from '../Footer/Footer'
import ScrollToTop from '../ScrollToTop/ScrollToTop'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import type { AppNotification, NotificationType } from '../../types/notification'
import type { SigninData, SignupData, User } from '../../types/user'
import { getCurrentUser } from '../../utils/api'
import { signin, signup } from '../../utils/auth'
import { ApiError } from '../../utils/request'
import { getToken, removeToken, setToken } from '../../utils/token'
import { MESSAGES, MY_TRIPS_PATH, SIGNIN_PATH, SIGNUP_PATH } from '../../utils/constants'

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  // While a saved token is being checked we don't know yet if the visitor is logged in.
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(() => Boolean(getToken()))
  const [notification, setNotification] = useState<AppNotification | null>(null)
  const navigate = useNavigate()

  const notify = useCallback((text: string, type: NotificationType = 'success') => {
    setNotification({ id: Date.now(), text, type })
  }, [])

  const closeNotification = useCallback(() => setNotification(null), [])

  // Restore the session from the saved token when the app starts.
  useEffect(() => {
    if (!getToken()) return

    let ignore = false

    getCurrentUser()
      .then((user) => {
        if (!ignore) setCurrentUser(user)
      })
      .catch((error: unknown) => {
        // The server rejected the token (expired, invalid or user gone): forget it.
        if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
          removeToken()
        }
      })
      .finally(() => {
        if (!ignore) setIsCheckingAuth(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  const handleSignup = (data: SignupData) =>
    signup(data).then(() => {
      notify(MESSAGES.signupSuccess)
    })

  const handleSignin = (data: SigninData) =>
    signin(data).then(({ token, user }) => {
      setToken(token)
      setCurrentUser(user)
      notify(MESSAGES.welcome(user.name))
    })

  const handleLogout = () => {
    removeToken()
    setCurrentUser(null)
    navigate('/')
    notify(MESSAGES.logout)
  }

  return (
    <CurrentUserContext.Provider value={currentUser}>
      <div className="page">
        <ScrollToTop />
        <Header onLogout={handleLogout} />
        <main className="page__main">
          <Routes>
            <Route path="/" element={<Main />} />
            <Route
              path="/destinations/:slug"
              element={<DestinationPage onNotify={notify} />}
            />
            <Route path="/about" element={<About />} />
            <Route path={SIGNIN_PATH} element={<Login onSignin={handleSignin} />} />
            <Route path={SIGNUP_PATH} element={<Register onSignup={handleSignup} />} />
            <Route
              path={MY_TRIPS_PATH}
              element={
                <ProtectedRoute isCheckingAuth={isCheckingAuth}>
                  <MyTrips onNotify={notify} />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <Notification notification={notification} onClose={closeNotification} />
      </div>
    </CurrentUserContext.Provider>
  )
}

export default App
