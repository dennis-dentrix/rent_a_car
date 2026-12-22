import Image from 'next/image'
import Avatar from '@/components/Avatar'
import { copy } from '@/copy/en'
import { avatarUrl } from '@/lib/avatar'

/** A company's logo in a rounded square, or its initials when it has not added one. `size` is in pixels. */
export default function CompanyLogo({ name, path, size = 56 }) {
  const src = avatarUrl(path)
  if (!src) return <Avatar name={name} size={size} />
  return (
    <Image
      src={src}
      alt={copy.companies.page.logoAlt(name)}
      width={size}
      height={size}
      className="shrink-0 rounded-card border border-separator bg-white object-contain p-1"
      style={{ width: size, height: size }}
    />
  )
}
