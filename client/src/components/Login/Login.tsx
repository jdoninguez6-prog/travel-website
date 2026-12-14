import { useContext, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import type { AuthLocationState, SigninData } from '../../types/user'
import { SIGNUP_PATH } from '../../utils/constants'
import { getErrorMessage } from '../../utils/request'
import '../../styles/form.css'
import '../../styles/auth.css'

interface LoginProps {
  onSignin: (data: SigninData) => Promise<void>
}

function Login({ onSignin }: LoginProps) {
  const currentUser = useContext(CurrentUserContext)
  const location = useLocation()
  const state = (location.state ?? {}) as AuthLocationState
  const [email, setEmail] = useState<string>(state.email ?? '')
  const [password, setPassword] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  // Once logged in, go back to the page that asked for the login (or home).
  if (currentUser) {
    return <Navigate to={state.from ?? '/'} replace />
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    onSignin({ email, password }).catch((requestError: unknown) => {
      setError(getErrorMessage(requestError))
      setIsSubmitting(false)
    })
  }

  return (
    <section className="auth" aria-labelledby="signin-title">
      <h1 id="signin-title" className="auth__title">
        Iniciar sesión
      </h1>
      <p className="auth__subtitle">Entra para reservar viajes y ver tus reservas.</p>

      <form className="auth__form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Correo electrónico</span>
          <input
            className="field__input"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="field">
          <span className="field__label">Contraseña</span>
          <input
            className="field__input"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        {error && (
          <p className="form-message form-message_type_error" role="alert">
            {error}
          </p>
        )}

        <button
          className="button button_type_accent auth__submit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Entrando...' : 'Iniciar sesión'}
        </button>
      </form>

      <p className="auth__switch">
        ¿Todavía no tienes cuenta?{' '}
        <Link className="auth__link" to={SIGNUP_PATH} state={{ from: state.from }}>
          Regístrate
        </Link>
      </p>
    </section>
  )
}

export default Login
