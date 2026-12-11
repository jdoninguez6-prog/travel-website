import type { FormEvent } from 'react'
import searchIcon from '../../images/icons/search.svg'
import '../../styles/search-form.css'

interface SearchFormProps {
  value: string
  onChange: (value: string) => void
  onSearch: (query: string) => void
}

function SearchForm({ value, onChange, onSearch }: SearchFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form className="search-form" role="search" onSubmit={handleSubmit}>
      <img className="search-form__icon" src={searchIcon} alt="" width="20" height="20" />
      <label className="visually-hidden" htmlFor="destination-search">
        Buscar destino
      </label>
      <input
        id="destination-search"
        className="search-form__input"
        type="search"
        placeholder="¿A dónde quieres ir? Ej. Kioto"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
      <button className="button button_type_light" type="submit">
        Buscar
      </button>
    </form>
  )
}

export default SearchForm
