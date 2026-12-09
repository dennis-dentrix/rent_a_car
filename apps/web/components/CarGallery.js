'use client'

import { useState } from 'react'
import Image from 'next/image'
import NoPhoto from '@/components/NoPhoto'
import PhotoViewer from '@/components/PhotoViewer'
import { copy } from '@/copy/en'
import { cx } from '@/lib/cx'
import { mediaUrl } from '@/lib/media'

const text = copy.liveCars.page

// A swipeable row on phones that snaps photo by photo; from tablet, a large cover with the rest beneath it.
const ROW =
  'relative -mx-gutter flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-gutter md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0'
const SLIDE =
  'relative aspect-[4/3] w-[88%] shrink-0 snap-center overflow-hidden rounded-panel bg-fill md:w-auto'

// The same space as a cover, saying there is no photo.
function Empty() {
  return (
    <div className="flex aspect-[16/10] shrink-0 items-center justify-center rounded-panel bg-fill">
      <NoPhoto />
    </div>
  )
}

const toPhotos = (paths, name) =>
  paths
    .map((path, index) => ({
      src: mediaUrl(path, process.env.NEXT_PUBLIC_MEDIA_BASE_URL),
      alt: text.photo(name, index + 1),
      path,
    }))
    .filter((photo) => photo.src)

function Slide({ photo, index, isOnly, onOpen }) {
  const isCover = index === 0
  return (
    <li
      className={cx(
        SLIDE,
        isCover && 'reveal-across md:col-span-3 md:aspect-[16/10]',
        isOnly && 'w-full',
      )}
    >
      <button
        type="button"
        aria-label={text.openPhoto(index + 1)}
        onClick={onOpen}
        className="absolute inset-0 cursor-zoom-in"
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority={isCover}
          sizes={isCover ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 768px) 20vw, 88vw'}
          className="object-cover"
        />
      </button>
    </li>
  )
}

/** Every photo of one car. The first is the cover. A photo opens full screen, where it can be zoomed. */
export default function CarGallery({ paths, name }) {
  const [openAt, setOpenAt] = useState(null)
  const photos = toPhotos(paths, name)
  if (!photos.length) return <Empty />
  return (
    <>
      <ul className={ROW}>
        {photos.map((photo, index) => (
          <Slide
            key={photo.src}
            photo={photo}
            index={index}
            isOnly={photos.length === 1}
            onOpen={() => setOpenAt(index)}
          />
        ))}
      </ul>
      <PhotoViewer
        photos={photos}
        startAt={openAt ?? 0}
        label={text.viewer.title(name)}
        isOpen={openAt !== null}
        onClose={() => setOpenAt(null)}
      />
    </>
  )
}
