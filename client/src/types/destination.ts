export type Region =
  | 'Norteamérica'
  | 'Sudamérica'
  | 'Europa'
  | 'Asia'
  | 'África'
  | 'Oceanía'

export type RegionFilterValue = Region | 'Todos'

export interface Destination {
  slug: string
  name: string
  landmark: string
  region: Region
  description: string
  highlights: string[]
  priceFrom: number
  trips: number
  latitude: number
  longitude: number
}
