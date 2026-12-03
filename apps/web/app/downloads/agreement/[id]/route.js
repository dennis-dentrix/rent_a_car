import { NextResponse } from 'next/server'
import { apiFile } from '@/lib/api'
import { getTokens } from '@/lib/auth/session'

// An agreement handed from the API to the signed-in person, who the API checks. `?of=company` asks for the company's
// copy, and `?save=1` saves the file instead of opening it. Never kept by a cache: it is about one person.
const PATHS = {
  renter: (id) => `/bookings/${id}/agreement/pdf`,
  company: (id) => `/operator/bookings/${id}/agreement/pdf`,
}
const EXTENSIONS = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' }

export async function GET(request, { params }) {
  const { id } = await params
  const query = request.nextUrl.searchParams
  const tokens = await getTokens()
  if (!tokens) return NextResponse.redirect(new URL('/auth', request.url))
  const path = PATHS[query.get('of') === 'company' ? 'company' : 'renter']
  const file = await apiFile(path(encodeURIComponent(id)), tokens.accessToken)
  if (!file) return new NextResponse(null, { status: 404 })
  const type = file.headers.get('content-type')?.split(';')[0]
  const how = query.has('save') ? 'attachment' : 'inline'
  return new NextResponse(file.body, {
    headers: {
      'Content-Type': type,
      'Content-Disposition': `${how}; filename="rental-agreement.${EXTENSIONS[type] ?? 'pdf'}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
