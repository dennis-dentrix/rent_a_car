// Company pages. Each statement is something the page shows: no claims about a company beyond that the platform
// approved it and what it lists.
import { brand } from '@fika/shared/brand'
import { liveCars } from './live-cars.js'

const carCount = (count) => (count === 1 ? '1 car' : `${count} cars`)

export const companies = {
  path: '/rental-companies',
  crumb: 'Rental companies',
  meta: {
    title: 'Car rental companies in Kenya',
    description: `The rental companies ${brand.name} has approved, and how many cars each one lists. Open a company to see its cars and their daily prices.`,
  },
  title: 'Rental companies',
  subtitle: `Each company here is approved by ${brand.name} and lists at least one car.`,
  soon: {
    ...liveCars.moreSoon,
    title: 'Rental companies are joining',
    message:
      'None has listed a car yet. List yours if you rent cars out, or tell us what you need and we reply by email.',
    list: 'List your cars',
  },
  loadFailed: {
    errorTitle: 'We could not load the companies',
    errorText: 'Check your connection and try again.',
    retry: 'Try again',
  },
  cars: carCount,
  open: (name) => `See the cars of ${name}`,
  view: 'View profile',
  more: (count) => `+${count} more`,
  page: {
    title: (name) => `${name}: car hire in Kenya`,
    description: (name, count) =>
      `See the ${carCount(count)} ${name} lists on ${brand.name}, with the daily price. Choose your dates to see the total before you book.`,
    summary: (name, count) =>
      `${name} is a rental company approved by ${brand.name}. It lists ${carCount(count)}.`,
    aboutTitle: (name) => `About ${name}`,
    servicesTitle: 'What it offers',
    logoAlt: (name) => `${name} logo`,
    carsTitle: 'Cars',
    placeTitle: 'Where the company is',
    all: 'All cars',
    errorTitle: 'We could not load this company',
    errorText: 'Check your connection and try again.',
    retry: 'Try again',
  },
}
