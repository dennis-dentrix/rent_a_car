// Company pages. Each statement is something the page shows: no claims about a company beyond that Carvo approved it
// and what it lists.
const carCount = (count) => (count === 1 ? '1 car' : `${count} cars`)

export const companies = {
  path: '/rental-companies',
  crumb: 'Rental companies',
  meta: {
    title: 'Car rental companies in Kenya',
    description:
      'The rental companies Carvo has approved, and how many cars each one lists. Open a company to see its cars and their daily prices.',
  },
  title: 'Rental companies',
  subtitle: 'Each company here is approved by Carvo and lists at least one car.',
  empty: 'No company has listed a car yet.',
  cars: carCount,
  open: (name) => `See the cars of ${name}`,
  page: {
    title: (name) => `${name}: car hire in Kenya`,
    description: (name, count) =>
      `See the ${carCount(count)} ${name} lists on Carvo, with the daily price. Choose your dates to see the total before you book.`,
    summary: (name, count) =>
      `${name} is a rental company approved by Carvo. It lists ${carCount(count)}.`,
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
