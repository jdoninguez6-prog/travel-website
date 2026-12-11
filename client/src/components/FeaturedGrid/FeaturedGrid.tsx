import { Link } from 'react-router-dom'
import type { Destination } from '../../types/destination'
import { getDestinationImage } from '../../utils/images'
import { PRICE_FORMATTER } from '../../utils/constants'
import arrowIcon from '../../images/icons/arrow-up-right.svg'
import '../../styles/featured.css'
import '../../styles/notch.css'

interface FeaturedGridProps {
  featured: Destination
  second: Destination
}

function FeaturedGrid({ featured, second }: FeaturedGridProps) {
  return (
    <section className="featured" aria-label="Destinos destacados">
      <article className="featured__tile featured__tile_size_big">
        <img
          className="featured__photo"
          src={getDestinationImage(featured.slug)}
          alt={`${featured.landmark}, ${featured.name}`}
        />
        <div className="featured__shade" aria-hidden="true" />
        <span className="featured__badge">Destino destacado</span>
        <div className="featured__place">
          <h2 className="featured__place-name">
            {featured.landmark}, {featured.name}
          </h2>
          <p className="featured__place-detail">{featured.highlights.join(' · ')}</p>
        </div>
        <div className="notch">
          <Link
            className="notch__link"
            to={`/destinations/${featured.slug}`}
            aria-label={`Ver ${featured.name}`}
          >
            <img src={arrowIcon} alt="" width="24" height="24" />
          </Link>
        </div>
      </article>

      <article className="featured__tile featured__tile_theme_light">
        <h2 className="featured__heading">Los favoritos de esta semana</h2>
        <p className="featured__text">Elegidos por viajeros como tú</p>
      </article>

      <article className="featured__tile featured__tile_size_tall">
        <img
          className="featured__photo"
          src={getDestinationImage(second.slug)}
          alt={`${second.landmark}, ${second.name}`}
        />
        <div className="featured__shade" aria-hidden="true" />
        <span className="featured__badge">Nuevo</span>
        <div className="featured__place">
          <h2 className="featured__place-name">{second.landmark}</h2>
          <p className="featured__place-detail">{second.name}</p>
        </div>
      </article>

      <article className="featured__tile featured__tile_theme_deep">
        <p className="featured__label">Clima en {featured.landmark}</p>
        <p className="featured__number">18°</p>
        <p className="featured__label">Soleado</p>
      </article>

      <article className="featured__tile featured__tile_theme_accent">
        <p className="featured__label">Viajes desde</p>
        <p className="featured__number">{PRICE_FORMATTER.format(featured.priceFrom)}</p>
        <p className="featured__label">por persona</p>
      </article>

      <article className="featured__tile featured__tile_size_wide featured__tile_theme_white">
        <div>
          <p className="featured__label">¿Listo para salir?</p>
          <h2 className="featured__heading">Planea tu viaje a {featured.name} en minutos</h2>
        </div>
        <div>
          <Link className="button button_type_dark" to={`/destinations/${featured.slug}`}>
            Ver detalles
          </Link>
        </div>
      </article>
    </section>
  )
}

export default FeaturedGrid
