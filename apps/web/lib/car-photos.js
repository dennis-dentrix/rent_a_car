import { copy } from '@/copy/en'
import { mediaUrl } from '@/lib/media'

/** A car's photos as { src, alt, path }. One whose address cannot be built is left out rather than shown broken. */
export const carPhotos = (car, name) =>
  (car.photo_paths ?? [])
    .map((path) => ({ path, src: mediaUrl(path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL) }))
    .filter((photo) => photo.src)
    .map((photo, index) => ({ ...photo, alt: copy.liveCars.page.photo(name, index + 1) }))
