import { brand } from '@fika/shared/brand'

export const blogCopy = {
  path: '/blog',
  crumb: 'Guides',
  meta: {
    title: 'Car hire guides for Kenya',
    description:
      'Plain guides to car hire and car rental in Kenya: self-drive or chauffeur, the documents you need, what decides the price, and how to choose a car.',
  },
  eyebrow: 'Guides',
  title: 'Car hire guides for Kenya',
  subtitle: 'Documents, prices, drivers and choosing a car.',
  notFound: 'Guide not found',
  errorTitle: 'We could not load this guide',
  errorText: 'Check your connection and try again.',
  retry: 'Try again',
  empty: 'No guides yet.',
  readMinutes: (minutes) => `${minutes} min read`,
  published: 'Published',
  updated: 'Updated',
  contents: 'In this guide',
  moreTitle: 'More guides',
  ctaTitle: 'Ready to hire a car?',
  ctaText: 'See the total for your dates before you book.',
  ctaAction: 'Find a car',
  homeTitle: 'Before you hire',
  homeAll: 'All guides',
  by: brand.name,
}
