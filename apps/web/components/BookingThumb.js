import CarPhoto from '@/components/CarPhoto'
import NoPhoto from '@/components/NoPhoto'
import { cx } from '@/lib/cx'
import { mediaUrl } from '@/lib/media'

/** The booked car's first photo, filling the shape `className` gives it. */
export default function BookingThumb({
  booking,
  sizes = '(min-width: 768px) 288px, 100vw',
  className,
}) {
  const src = mediaUrl(booking.car?.photo_paths?.[0], process.env.NEXT_PUBLIC_MEDIA_BASE_URL)
  return (
    <div
      className={cx('relative flex items-center justify-center overflow-hidden bg-fill', className)}
    >
      {src ? <CarPhoto src={src} alt="" sizes={sizes} /> : <NoPhoto />}
    </div>
  )
}
