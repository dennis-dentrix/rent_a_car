import { CarFront } from '@/components/icons'
import Button from '@/components/Button'
import Hero from '@/components/Hero'
import HeroSearch from '@/components/HeroSearch'
import { copy } from '@/copy/en'

export const SEARCH_ID = 'search'

/** The navy hero with the search card overlapping its lower edge: the top of the home and every service page. */
export default function SearchHero({ hero, search, initialGroup, initialService }) {
  return (
    <div>
      <Hero {...hero} />
      <div id={SEARCH_ID} className="relative -mt-16 scroll-mt-24 px-2 md:-mt-20 md:px-10">
        <HeroSearch search={search} initialGroup={initialGroup} initialService={initialService} />
      </div>
      <div className="mt-3 flex justify-center">
        <Button href="/cars" variant="tonal">
          <CarFront size={20} aria-hidden="true" />
          {copy.liveCars.home.seeAll}
        </Button>
      </div>
    </div>
  )
}
