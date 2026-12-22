import { Heart } from '@/components/icons'
import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import { copy } from '@/copy/en'

const text = copy.liveCars

export default function NoSavedCars() {
  return (
    <EmptyState
      icon={Heart}
      titleAs="h1"
      title={text.savedEmpty}
      message={text.savedEmptyText}
      action={<Button href="/cars">{text.allCars}</Button>}
    />
  )
}
