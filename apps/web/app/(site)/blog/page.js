import Button from '@/components/Button'
import GuideCards from '@/components/GuideCards'
import IndexPage from '@/components/IndexPage'
import { copy } from '@/copy/en'
import { getPosts } from '@/lib/blog'
import { pageMetadata } from '@/lib/seo'
import { Newspaper } from '@/components/icons'
import EmptyState from '@/components/EmptyState'

const text = copy.blog

export const metadata = pageMetadata({ ...text.meta, path: text.path })

export default async function BlogPage() {
  const posts = (await getPosts()).data ?? []
  return (
    <IndexPage text={text}>
      {posts.length > 0 ? (
        <GuideCards posts={posts} titleAs="h2" />
      ) : (
        <EmptyState variant="card" icon={Newspaper} title={text.empty} />
      )}
      <Button href="/cars" className="self-start">
        {copy.liveCars.home.seeAll}
      </Button>
    </IndexPage>
  )
}
