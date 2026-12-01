import { copy } from '@/copy/en'
import { mediaUrl } from '@/lib/media'

/** A car's photos as { src, alt }. One whose address cannot be built is left out rather than shown broken. */
export const carPhotos = (car, name) =>
  (car.photo_paths ?? [])
    .map((path) => mediaUrl(path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL))
    .filter(Boolean)
    .map((src, index) => ({ src, alt: copy.liveCars.page.photo(name, index + 1) }))
