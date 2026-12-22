import CtaBand from '@/components/CtaBand'
import Faq from '@/components/Faq'
import GuidesSection from '@/components/GuidesSection'
import JsonLd from '@/components/JsonLd'
import ReasonsToHire from '@/components/ReasonsToHire'
import SearchHero, { SEARCH_ID } from '@/components/SearchHero'
import SeoIntro from '@/components/SeoIntro'
import StickySearchCta from '@/components/StickySearchCta'
import TrustPoints from '@/components/TrustPoints'
import { copy } from '@/copy/en'
import { getSearchOptions } from '@/lib/catalogue'
import { pageMetadata } from '@/lib/seo'
import { faqJsonLd } from '@/lib/structured-data'

export const metadata = pageMetadata({ ...copy.home.meta, path: '/' })

// The home page lists no cars until real companies have listed theirs; the guides carry it meanwhile.
export default async function HomePage() {
  const search = await getSearchOptions()
  return (
    <div className="flex flex-col gap-16 md:gap-20">
      <SearchHero hero={{}} search={search} />
      <ReasonsToHire />
      <GuidesSection />
      <TrustPoints />
      <Faq />
      <SeoIntro />
      <CtaBand />
      <StickySearchCta targetId={SEARCH_ID} />
      <JsonLd data={faqJsonLd(copy.home.faq.items)} />
    </div>
  )
}
