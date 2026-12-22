import { legalRoute } from '@/components/LegalPage'
import { copy } from '@/copy/en'

const route = legalRoute(copy.terms)

export const metadata = route.metadata
export default route.Page
