import { copy } from '@/copy/en'
import { SITE_NAME, absoluteUrl } from '@/lib/site'

const text = copy.llms
const link = ({ title, path, note }) =>
  `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ''}`
const section = (title, entries) =>
  entries.length ? [`## ${title}`, ...entries.map(link), ''] : []

/** The text of /llms.txt (llmstxt.org): what the site is, and its public pages. `posts` are the published guides. */
export const llmsText = (posts) =>
  [
    `# ${SITE_NAME}`,
    '',
    `> ${text.summary(SITE_NAME)}`,
    '',
    text.rules,
    '',
    ...section(text.pages, text.links),
    ...section(
      text.guides,
      posts.map(({ title, slug, description }) => ({
        title,
        path: `/blog/${slug}`,
        note: description,
      })),
    ),
  ].join('\n')
