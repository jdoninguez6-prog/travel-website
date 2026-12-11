import { useMemo, useRef, useState } from 'react'
import type { RegionFilterValue } from '../../types/destination'
import { DESTINATIONS, findDestination } from '../../utils/destinations'
import { FEATURED_SLUG, PAGE_SIZE, SECOND_FEATURED_SLUG } from '../../utils/constants'
import Hero from '../Hero/Hero'
import FeaturedGrid from '../FeaturedGrid/FeaturedGrid'
import Destinations from '../Destinations/Destinations'
import { useCurrentWeather } from '../../hooks/useCurrentWeather'

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

function Main() {
  const [searchInput, setSearchInput] = useState<string>('')
  const [query, setQuery] = useState<string>('')
  const [region, setRegion] = useState<RegionFilterValue>('Todos')
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE)
  const destinationsRef = useRef<HTMLElement>(null)
  const { status: weatherStatus, weather, retry } = useCurrentWeather()

  const featured = findDestination(FEATURED_SLUG) ?? DESTINATIONS[0]
  const second = findDestination(SECOND_FEATURED_SLUG) ?? DESTINATIONS[1]

  const filteredDestinations = useMemo(() => {
    const search = normalize(query)

    return DESTINATIONS.filter((destination) => {
      const matchesRegion = region === 'Todos' || destination.region === region
      const matchesSearch =
        search === '' ||
        [destination.name, destination.landmark, ...destination.highlights].some((value) =>
          normalize(value).includes(search),
        )

      return matchesRegion && matchesSearch
    })
  }, [query, region])

  const scrollToDestinations = () => {
    destinationsRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery)
    setVisibleCount(PAGE_SIZE)
    scrollToDestinations()
  }

  const handleRegionChange = (newRegion: RegionFilterValue) => {
    setRegion(newRegion)
    setVisibleCount(PAGE_SIZE)
  }

  const handleClearFilters = () => {
    setSearchInput('')
    setQuery('')
    setRegion('Todos')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <>
      <Hero
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearch={handleSearch}
        onExplore={scrollToDestinations}
      />
      <FeaturedGrid
        featured={featured}
        second={second}
        weather={weather[featured.slug]}
        weatherStatus={weatherStatus}
      />
      <Destinations
        ref={destinationsRef}
        destinations={filteredDestinations.slice(0, visibleCount)}
        totalCount={filteredDestinations.length}
        activeRegion={region}
        query={query}
        weather={weather}
        weatherStatus={weatherStatus}
        onRetry={retry}
        onRegionChange={handleRegionChange}
        onClearFilters={handleClearFilters}
        onLoadMore={() => setVisibleCount((count) => count + PAGE_SIZE)}
      />
    </>
  )
}

export default Main
