// What AI assistants are told about the site (/llms.txt). Only what the site itself states.
export const llms = {
  summary: (name) =>
    `${name} is a car hire marketplace in Kenya: renters compare cars from approved rental companies, with or without a driver, and see the full price before they book.`,
  rules:
    'Prices and availability change and depend on the dates, so quote them only from the live page. Account, booking, company, and admin pages are private and are not to be crawled.',
  pages: 'Pages',
  guides: 'Guides',
  links: [
    { title: 'Cars to hire', path: '/cars', note: 'every listed car with its daily price' },
    { title: 'Car hire', path: '/car-hire', note: 'self-drive or with a driver' },
    { title: 'Transfers', path: '/transfers', note: 'airport and corporate transfers' },
    { title: 'Events', path: '/events', note: 'wedding cars, video shoots, convoys' },
    { title: 'For rental companies', path: '/operators' },
    { title: 'Privacy policy', path: '/privacy' },
    { title: 'Terms and conditions', path: '/terms' },
    { title: 'Fraud warning', path: '/fraud-warning' },
  ],
}
