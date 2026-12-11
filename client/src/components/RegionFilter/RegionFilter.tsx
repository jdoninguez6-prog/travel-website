import type { RegionFilterValue } from '../../types/destination'
import { REGION_FILTERS } from '../../utils/constants'

interface RegionFilterProps {
  activeRegion: RegionFilterValue
  onChange: (region: RegionFilterValue) => void
}

function RegionFilter({ activeRegion, onChange }: RegionFilterProps) {
  return (
    <ul className="filters" aria-label="Filtrar por región">
      {REGION_FILTERS.map((region) => (
        <li key={region}>
          <button
            className={`filters__button ${
              activeRegion === region ? 'filters__button_active' : ''
            }`}
            type="button"
            aria-pressed={activeRegion === region}
            onClick={() => onChange(region)}
          >
            {region}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default RegionFilter
