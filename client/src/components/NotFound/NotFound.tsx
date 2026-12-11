import { Link } from 'react-router-dom'
import '../../styles/not-found.css'

function NotFound() {
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="not-found__code">404</p>
      <h1 id="not-found-title" className="not-found__title">
        Este destino no existe
      </h1>
      <p className="not-found__text">
        La página que buscas no está en nuestro mapa. Vuelve al inicio para
        seguir explorando.
      </p>
      <Link className="button button_type_light" to="/">
        Volver al inicio
      </Link>
    </section>
  )
}

export default NotFound
