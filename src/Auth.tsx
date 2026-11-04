import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'

import maleAvatar from './assets/male_avatar.png'
import femaleAvatar from './assets/female_avatar.png'

export type AvatarGender = 'male' | 'female'

export type User = {
  id: string
  username: string
  fullName: string
  email: string
  avatarGender: AvatarGender | null
  createdAt?: string
}

type AuthContextType = {
  user: User | null
  logout: () => Promise<void>
  openAuth: (mode?: 'login' | 'register') => void
  refreshUser: () => Promise<User | null>
  updateUser: (updatedUser: User) => void
}

type AuthResponse = {
  message?: string
  error?: string
  user?: User
}

const AuthContext = createContext<AuthContextType | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  const openAuth = useCallback(
    (mode: 'login' | 'register' = 'login') => {
      setAuthMode(mode)
      setAuthOpen(true)
    },
    [],
  )

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser)
  }, [])

  const refreshUser = useCallback(async () => {
    const response = await fetch('/api/auth/me', {
      credentials: 'same-origin',
    })

    if (!response.ok) {
      if (response.status === 401) {
        setUser(null)
      }

      throw new Error('Could not refresh your account information.')
    }

    const data: AuthResponse = await response.json()

    if (!data.user) {
      throw new Error('The server did not return user information.')
    }

    const refreshedUser: User = {
      ...data.user,
      fullName: data.user.fullName ?? '',
      email: data.user.email ?? '',
      avatarGender: data.user.avatarGender ?? null,
    }

    setUser(refreshedUser)
    return refreshedUser
  }, [])

  const logout = useCallback(async () => {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    })

    if (!response.ok) {
      throw new Error('Logout failed. Please try again.')
    }

    setUser(null)
  }, [])

  useEffect(() => {
    let active = true

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'same-origin',
        })

        if (!active) return

        if (response.ok) {
          const data: AuthResponse = await response.json()

          if (data.user) {
            setUser({
              ...data.user,
              fullName: data.user.fullName ?? '',
              email: data.user.email ?? '',
              avatarGender: data.user.avatarGender ?? null,
            })
          } else {
            setUser(null)
          }
        } else {
          setUser(null)
        }
      } catch {
        if (active) setUser(null)
      }
    }

    checkSession()

    return () => {
      active = false
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        logout,
        openAuth,
        refreshUser,
        updateUser,
      }}
    >
      {children}

      {authOpen && (
        <AuthScreen
          initialMode={authMode}
          onAuthenticated={(authenticatedUser) => {
            setUser(authenticatedUser)
            setAuthOpen(false)
          }}
          onClose={() => setAuthOpen(false)}
        />
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}

type AuthScreenProps = {
  initialMode: 'login' | 'register'
  onAuthenticated: (user: User) => void
  onClose: () => void
}

function AuthScreen({
  initialMode,
  onAuthenticated,
  onClose,
}: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState(
    initialMode === 'register',
  )

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [avatarGender, setAvatarGender] = useState<AvatarGender | null>(null)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedAvatar =
    avatarGender === 'male'
      ? maleAvatar
      : avatarGender === 'female'
        ? femaleAvatar
        : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (isRegistering && !avatarGender) {
      setMessage('Please select Male or Female for your profile avatar.')
      return
    }

    setIsSubmitting(true)

    try {
      const endpoint = isRegistering
        ? '/api/auth/register'
        : '/api/auth/login'

      const requestBody = isRegistering
        ? {
            username: username.trim(),
            password,
            avatarGender,
          }
        : {
            username: username.trim(),
            password,
          }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify(requestBody),
      })

      const data: AuthResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed.')
      }

      if (!data.user) {
        throw new Error('The server did not return user information.')
      }

      onAuthenticated({
        ...data.user,
        fullName: data.user.fullName ?? '',
        email: data.user.email ?? '',
        avatarGender: data.user.avatarGender ?? null,
      })
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function switchMode() {
    setIsRegistering((current) => !current)
    setUsername('')
    setPassword('')
    setAvatarGender(null)
    setMessage('')
  }

  return (
    <main className="auth-screen">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close login"
        style={{
          position: 'absolute',
          top: 24,
          right: 28,
          zIndex: 2,
          border: 0,
          background: 'transparent',
          color: 'white',
          fontSize: 32,
          cursor: 'pointer',
        }}
      >
        ×
      </button>

      <div className="auth-card">
        <div className="auth-avatar">
          {selectedAvatar ? (
            <img src={selectedAvatar} alt={`${avatarGender} profile preview`} />
          ) : (
            <div
              aria-label="Wanderly default avatar"
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.85)',
                color: '#287f9c',
                fontSize: 58,
                fontWeight: 700,
              }}
            >
              W
            </div>
          )}
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegistering && (
            <div
              style={{
                width: '100%',
                marginBottom: 22,
                color: 'white',
                textAlign: 'center',
              }}
            >
              <p
                style={{
                  margin: '0 0 14px',
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                Choose your profile avatar
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 18,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setAvatarGender('male')
                    setMessage('')
                  }}
                  aria-pressed={avatarGender === 'male'}
                  style={{
                    width: 112,
                    padding: 10,
                    border:
                      avatarGender === 'male'
                        ? '3px solid #ffffff'
                        : '2px solid rgba(255,255,255,0.45)',
                    borderRadius: 16,
                    background:
                      avatarGender === 'male'
                        ? 'rgba(255,255,255,0.25)'
                        : 'rgba(255,255,255,0.10)',
                    color: 'white',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={maleAvatar}
                    alt="Male avatar"
                    style={{
                      display: 'block',
                      width: 72,
                      height: 72,
                      margin: '0 auto 8px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                  <span style={{ fontWeight: 700 }}>Male</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAvatarGender('female')
                    setMessage('')
                  }}
                  aria-pressed={avatarGender === 'female'}
                  style={{
                    width: 112,
                    padding: 10,
                    border:
                      avatarGender === 'female'
                        ? '3px solid #ffffff'
                        : '2px solid rgba(255,255,255,0.45)',
                    borderRadius: 16,
                    background:
                      avatarGender === 'female'
                        ? 'rgba(255,255,255,0.25)'
                        : 'rgba(255,255,255,0.10)',
                    color: 'white',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={femaleAvatar}
                    alt="Female avatar"
                    style={{
                      display: 'block',
                      width: 72,
                      height: 72,
                      margin: '0 auto 8px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                  <span style={{ fontWeight: 700 }}>Female</span>
                </button>
              </div>
            </div>
          )}

          <input
            className="auth-username"
            type="text"
            placeholder="Username"
            aria-label="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength={3}
            maxLength={30}
            autoComplete="username"
            required
          />

          <input
            className="auth-password"
            type="password"
            placeholder="Password"
            aria-label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            autoComplete={
              isRegistering ? 'new-password' : 'current-password'
            }
            required
          />

          {message && (
            <p className="auth-message" role="alert">
              {message}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Please wait...'
              : isRegistering
                ? 'Create Account'
                : 'Login'}
          </button>
        </form>

        {!isRegistering && (
          <button
            className="auth-forgot"
            type="button"
            onClick={() =>
              setMessage(
                'Password recovery is not configured yet. Please contact support.',
              )
            }
          >
            Forgot Password?
          </button>
        )}

        <button
          className="auth-switch"
          type="button"
          onClick={switchMode}
          disabled={isSubmitting}
        >
          {isRegistering
            ? 'Already have an account? Login'
            : 'Create an account'}
        </button>
      </div>
    </main>
  )
}