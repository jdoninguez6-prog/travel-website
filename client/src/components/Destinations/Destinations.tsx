import type { Ref } from 'react'
import type { Destination, RegionFilterValue } from '../../types/destination'
import type { CurrentWeatherBySlug, RequestStatus } from '../../types/weather'
import { EMPTY_RESULTS_MESSAGE } from '../../utils/constants'
import RegionFilter from '../RegionFilter/RegionFilter'
import DestinationCard from '../DestinationCard/DestinationCard'
import Preloader from '../Preloader/Preloader'
import RequestError from '../RequestError/RequestError'
import '../../styles/destinations.css'

interface DestinationsProps {
  ref?: Ref<HTMLElement>
  destinations: Destination[]
  totalCount: number
  activeRegion: RegionFilterValue
  query: string
  weather: CurrentWeatherBySlug
  weatherStatus: RequestStatus
  onRetry: () => void
  onRegionChange: (region: RegionFilterValue) => void
  onClearFilters: () => void
  onLoadMore: () => void
}

function Destinations({
  ref,
  destinations,
  totalCount,
  activeRegion,
  query,
  weather,
  weatherStatus,
  onRetry,
  onRegionChange,
  onClearFilters,
  onLoadMore,
}: DestinationsProps) {
  const hasFilters = query !== '' || activeRegion !== 'Todos'
  const hasMore = weatherStatus === 'success' && destinations.length < totalCount

  return (
    <section ref={ref} className="destinations" aria-labelledby="destinations-title">
      <div className="destinations__header">
        <div>
          <h2 id="destinations-title" className="destinations__title">
            Destinos populares
          </h2>
          <p className="destinations__count">
            {query ? `Resultados para "${query}": ` : ''}
            {totalCount} {totalCount === 1 ? 'destino' : 'destinos'}
          </p>
        </div>
        {hasFilters && (
          <button className="button button_type_outline" type="button" onClick={onClearFilters}>
            Limpiar filtros
          </button>
        )}
      </div>

      <RegionFilter activeRegion={activeRegion} onChange={onRegionChange} />

      {weatherStatus === 'loading' && <Preloader text="Cargando el clima de cada destino..." />}

      {weatherStatus === 'error' && <RequestError onRetry={onRetry} />}

      {weatherStatus === 'success' && totalCount === 0 && (
        <div className="destinations__empty">
          <h3 className="destinations__empty-title">{EMPTY_RESULTS_MESSAGE}</h3>
          <p className="destinations__empty-text">
            Prueba con otra búsqueda o elige otra región.
          </p>
          <button className="button button_type_light" type="button" onClick={onClearFilters}>
            Ver todos los destinos
          </button>
        </div>
      )}

      {weatherStatus === 'success' && totalCount > 0 && (
        <ul className="destinations__list">
          {destinations.map((destination) => (
            <li key={destination.slug}>
              <DestinationCard destination={destination} weather={weather[destination.slug]} />
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <div className="destinations__more">
          <button className="button button_type_outline" type="button" onClick={onLoadMore}>
            Mostrar más
          </button>
        </div>
      )}
    </section>
  )
}

export default Destinations
