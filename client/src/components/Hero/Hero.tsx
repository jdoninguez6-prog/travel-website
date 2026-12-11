import SearchForm from '../SearchForm/SearchForm'
import '../../styles/hero.css'

interface HeroProps {
  searchValue: string
  onSearchChange: (value: string) => void
  onSearch: (query: string) => void
  onExplore: () => void
}

function Hero({ searchValue, onSearchChange, onSearch, onExplore }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__arc" aria-hidden="true" />
      <div className="hero__line hero__line_position_top" aria-hidden="true" />
      <div className="hero__line hero__line_position_bottom" aria-hidden="true" />

      <h1 id="hero-title" className="hero__title">
        Descubre tu
        <br />
        próximo viaje
      </h1>
      <p className="hero__subtitle">
        Busca destinos de todo el mundo, compara precios y planea tu aventura en
        un solo lugar.
      </p>

      <SearchForm value={searchValue} onChange={onSearchChange} onSearch={onSearch} />

      <div className="hero__actions">
        <button className="button button_type_accent" type="button" onClick={onExplore}>
          Explorar destinos
        </button>
      </div>
    </section>
  )
}

export default Hero
