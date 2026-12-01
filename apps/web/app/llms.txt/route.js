import { getPosts } from '@/lib/blog'
import { llmsText } from '@/lib/llms'

// Rebuilt at most every five minutes, like the sitemap, so a new guide appears without a deployment.
export const revalidate = 300

export async function GET() {
  const posts = (await getPosts()).data ?? []
  return new Response(llmsText(posts), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
