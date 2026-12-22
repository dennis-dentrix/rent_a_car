import { createClient } from '@supabase/supabase-js'
import { fetchWithinBudget } from '@fika/shared'

// Supabase Auth, called from the web server only. Nothing is kept in the browser: the tokens are in cookies
// and every client here is made for one request and thrown away.
// The proxy asks before every page, so a sign-in service that is down must cost a page seconds, not half a minute.
const BUDGET_MS = 6000
const clientOptions = () => ({
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: fetchWithinBudget(BUDGET_MS) },
})

export const anonAuthClient = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    clientOptions(),
  )

/**
 * A client acting as the signed-in person, for steps that need their session (listing or verifying a second
 * factor). Returns null when the tokens are no longer good.
 */
export async function signedInClient({ accessToken, refreshToken }) {
  const client = anonAuthClient()
  const { error } = await client.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  })
  return error ? null : client
}

/** The session the client now holds. A step that verifies a factor ends with a stronger one than it began with. */
export async function currentSession(client) {
  return (await client.auth.getSession()).data.session
}
