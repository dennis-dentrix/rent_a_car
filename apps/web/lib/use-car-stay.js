import { useState, useTransition } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { withParams } from '@/lib/query'
import { emptySearch } from '@/lib/search-url'
import { stayFromNow } from '@/lib/stay-range'

// The stay in the page's address, moved up to the present if its pickup has passed.
const stayFrom = ({ start, end, startTime, endTime }) => {
  const { stay } = emptySearch()
  const asked = {
    start: start ?? null,
    end: end ?? null,
    startTime: startTime ?? stay.startTime,
    endTime: endTime ?? stay.endTime,
  }
  return stayFromNow(asked, new Date())
}

/**
 * The dates and driver chosen on a page about one car. Every choice goes into the page's address, and the server
 * answers with the price for it, so the page is edited where it stands.
 */
export function useCarStay(query) {
  const router = useRouter()
  const path = usePathname()
  const [isPricing, startPricing] = useTransition()
  const [stay, setStay] = useState(() => stayFrom(query))
  const price = (next, service = query.service) => {
    const dates = next.start ? { ...next, end: next.end ?? next.start } : {}
    // Everything else in the address (the search's filters, the chosen car) stays; old dates make way for the new.
    const { start, end, startTime, endTime, ...kept } = query
    const choices = { ...kept, ...dates, service }
    startPricing(() => router.replace(withParams(path, choices), { scroll: false }))
  }
  return { stay, setStay, price, isPricing }
}
