import { legalRoute } from '@/components/LegalPage'
import { copy } from '@/copy/en'

const route = legalRoute(copy.fraudWarning)

export const metadata = route.metadata
export default route.Page
