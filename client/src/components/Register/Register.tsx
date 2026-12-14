import { useContext, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import type { AuthLocationState, SignupData } from '../../types/user'
import {
  MIN_PASSWORD_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  SIGNIN_PATH,
} from '../../utils/constants'
import { getErrorMessage } from '../../utils/request'
import '../../styles/form.css'
import '../../styles/auth.css'

interface RegisterProps {
  onSignup: (data: SignupData) => Promise<void>
}

function Register({ onSignup }: RegisterProps) {
  const currentUser = useContext(CurrentUserContext)
  const location = useLocation()
  const navigate = useNavigate()
  const state = (location.state ?? {}) as AuthLocationState
  const [name, setName] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  if (currentUser) {
    return <Navigate to="/" replace />
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    onSignup({ name: name.trim(), email, password })
      .then(() => {
        // Registered: offer the login with the email already filled in.
        const nextState: AuthLocationState = { email, from: state.from }
        navigate(SIGNIN_PATH, { state: nextState })
      })
      .catch((requestError: unknown) => {
        setError(getErrorMessage(requestError))
        setIsSubmitting(false)
      })
  }

  return (
    <section className="auth" aria-labelledby="signup-title">
      <h1 id="signup-title" className="auth__title">
        Crear cuenta
      </h1>
      <p className="auth__subtitle">Regístrate para guardar y gestionar tus reservas.</p>

      <form className="auth__form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Nombre</span>
          <input
            className="field__input"
            type="text"
            name="name"
            autoComplete="given-name"
            required
            minLength={NAME_MIN_LENGTH}
            maxLength={NAME_MAX_LENGTH}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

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
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <span className="field__hint">Mínimo {MIN_PASSWORD_LENGTH} caracteres.</span>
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
          {isSubmitting ? 'Creando cuenta...' : 'Registrarse'}
        </button>
      </form>

      <p className="auth__switch">
        ¿Ya tienes cuenta?{' '}
        <Link className="auth__link" to={SIGNIN_PATH} state={{ from: state.from }}>
          Inicia sesión
        </Link>
      </p>
    </section>
  )
}

export default Register
