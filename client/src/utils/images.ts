const DESTINATION_IMAGES = import.meta.glob<string>(
  '../images/destinations/*.jpg',
  { eager: true, import: 'default' },
)

export function getDestinationImage(slug: string): string {
  return DESTINATION_IMAGES[`../images/destinations/${slug}.jpg`] ?? ''
}
