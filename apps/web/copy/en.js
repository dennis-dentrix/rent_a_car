// All visible text lives here as message keys (English first). Components receive text as props or
// read it from this file; no sentence is written inside a component.
import { alerts } from './alerts.js'
import { menu } from './menu.js'
import { errors } from './errors.js'
import { admin } from './admin.js'
import { adminFleet } from './admin-fleet.js'
import { adminCompanies } from './admin-companies.js'
import { adminSetup } from './admin-setup.js'
import { uploads } from './uploads.js'
import { location } from './location.js'
import { reviews } from './reviews.js'
import { llms } from './llms.js'
import { cancellation } from './cancellation.js'
import { auth } from './auth.js'
import { consoleUi } from './console-ui.js'
import { waiting } from './waiting.js'
import { operatorConsole } from './operator-console.js'
import { policies } from './policies.js'
import { carFacts } from './car-facts.js'
import { classPage } from './class-page.js'
import { journey } from './journey.js'
import { liveCars } from './live-cars.js'
import { editor } from './editor.js'
import { booking } from './booking.js'
import { agreementFile, hire } from './hire.js'
import { home } from './home.js'
import { calendar, today } from './today.js'
import { messages } from './messages.js'
import { trip } from './trip.js'
import { inspections } from './inspections.js'
import { blogCopy } from './blog/index.js'
import { operators } from './operators.js'
import { pictureReport } from './picture-reports.js'
import { privacy } from './privacy.js'
import { terms } from './terms.js'
import { fraudWarning } from './fraud-warning.js'
import { servicePages } from './service-pages.js'
import { settings } from './settings.js'
import { services } from './services.js'
import { companies } from './companies.js'

export const copy = {
  alerts,
  menu,
  errors,
  inspections,
  carFacts,
  journey,
  liveCars,
  consoleUi,
  waiting,
  admin,
  adminSetup,
  uploads,
  location,
  reviews,
  llms,
  cancellation,
  adminFleet,
  adminCompanies,
  operatorConsole,
  policies,
  auth,
  settings,
  editor,
  booking,
  agreementFile,
  hire,
  calendar,
  today,
  home,
  messages,
  trip,
  blog: blogCopy,
  operators,
  companies,
  privacy,
  terms,
  fraudWarning,
  pictureReport,
  classPage,
  services,
  servicePages,
  nav: {
    cars: 'Cars',
    airport: 'Airport transfers',
    chauffeur: 'Chauffeur',
    how: 'How it works',
    skip: 'Skip to the page',
    saved: 'Saved',
    account: 'Account',
    help: 'Help',
    home: 'Home',
    signIn: 'Sign in',
    bookings: 'Bookings',
    dashboard: 'Dashboard',
    main: 'Main',
  },
  console: {
    dashboard: 'Today',
    bookings: 'Bookings',
    fleet: 'Fleet',
  },
  footer: {
    hire: 'Hire a car',
    help: 'Help and company',
    legal: 'Legal and safety',
    descriptor: 'Cars from approved rental companies in Kenya.',
    nav: 'Footer',
    cars: 'All cars',
    message: 'Message us',
    operators: 'For rental companies',
    guides: 'Guides',
    companies: 'Rental companies',
    privacy: 'Privacy policy',
    terms: 'Terms and conditions',
    fraud: 'Fraud warning',
    maker: (company) => `A product of ${company}`,
  },
  status: {
    quoted: 'Quoted',
    pending_payment: 'Awaiting payment',
    requested: 'Requested',
    declined: 'Declined',
    confirmed: 'Confirmed',
    ready: 'Ready for pickup',
    active: 'On hire',
    returned: 'Returned',
    closed: 'Closed',
    cancelled: 'Cancelled',
    expired: 'Expired',
  },
  ask: {
    title: 'Ask a question',
    intro: 'Send us a message from here and we will reply to your email.',
    name: 'Your name',
    email: 'Email',
    message: 'Your message',
    nameError: 'Enter your name.',
    emailError: 'Enter a valid email address.',
    messageError: 'Write your question.',
    send: 'Send message',
    sending: 'Sending',
    sentTitle: 'Message sent',
    sentText: 'Thank you. We have your question and will reply to your email.',
    close: 'Done',
    errorTitle: 'We could not send your message',
    errorText: 'Check your connection and try again.',
  },
  headerSearch: {
    placeholder: 'Search cars or places',
    open: 'Search',
    title: 'Search',
    results: 'Suggestions',
    kinds: { service: 'Service', car: 'Car type', place: 'Place' },
    searchFor: (text) => `Search for "${text}"`,
  },
  consent: {
    label: 'Cookie notice',
    body: 'We use cookies to keep you signed in, remember your preferences, and understand how the site is used.',
    privacy: { before: 'See our ', link: 'privacy policy', after: '.' },
    accept: 'Accept',
    turnOff: 'Turn off analytics',
    turnOn: 'Turn on analytics',
  },
  currency: {
    label: 'Currency',
    names: { KES: 'Kenyan shilling (KES)', USD: 'US dollar (USD)' },
    unavailable: 'Coming soon',
  },
  places: {
    suggestions: 'Suggested places',
    useTyped: (text) => `Use "${text}"`,
    typedHint: 'Not listed? We will use what you typed.',
  },
  theme: {
    open: 'Appearance',
    modes: { light: 'Light', dark: 'Dark', system: 'System' },
  },
  price: {
    charged: (amount, date) => `Charged ${amount} · rate of ${date}`,
  },
  a11y: {
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    chooseDates: 'Choose dates',
    remove: (label) => `Remove ${label}`,
  },
  actions: {
    getQuote: 'Get quote',
    cancel: 'Cancel',
    saving: 'Saving',
  },
  search: {
    tabsLabel: 'What do you need?',
    service: 'Service',
    pickup: 'Pick up location',
    pickupPlaceholder: 'Add location',
    destination: 'Destination',
    destinationPlaceholder: 'Add destination',
    airport: 'Airport or airstrip',
    chooseAirport: 'Choose an airport or airstrip',
    carType: 'Car type',
    carTypeTitle: 'Which car type would suit you?',
    clear: 'Clear',
    anyCarType: 'Any',
    eventPlace: 'Event location',
    eventPlacePlaceholder: 'Where is it?',
    dates: 'Dates and times',
    addDates: 'Add dates',
    datesTitle: 'When do you need the car?',
    datesRequired: 'Choose your dates to see what is free.',
    dateTime: 'Date and time',
    dayTitle: 'When is it?',
    addDate: 'Add date',
    time: 'Time',
    dateRequired: 'Choose a date.',
    presets: { weekend: 'This weekend', week: 'Next 7 days', month: 'Next 30 days' },
    pickupTime: 'Pick-up time',
    returnTime: 'Return time',
    passengers: 'Passengers',
    passengerCount: (count) => `${count} ${count === 1 ? 'passenger' : 'passengers'}`,
    carsNeeded: 'Cars needed',
    carCount: (count) => `${count} ${count === 1 ? 'car' : 'cars'}`,
    days: (count) => `${count} ${count === 1 ? 'day' : 'days'}`,
    summary: (days, from, to) => `${days} · ${from} to ${to}`,
    done: 'Use these dates',
    apply: 'Done',
    submit: 'Search',
    submitDays: (days) => `Find cars for ${days} ${days === 1 ? 'day' : 'days'}`,
  },
  cars: {
    exampleImage: 'Example image',
    meta: {
      title: 'Car hire prices in Kenya by car type',
      description:
        'Car hire prices in Kenya from approved rental companies, with each car’s daily price. Add your dates to see which are free and the total before you book.',
    },
    crumbs: { home: 'Home' },
    title: 'Cars',
    subtitle: 'Add dates to see which are free, with the total.',
    forQuery: (text) => `Results for "${text}"`,
    seats: (count) => `${count} seats`,
    from: 'From',
    perDay: 'per day',
    available: (count) => `${count} available`,
    notAvailable: 'Not available for these dates',
    emptyTitle: 'No cars match',
    emptyText: 'Try different dates or remove a filter.',
    clear: 'Clear filters',
    errorTitle: 'We could not load the cars',
    errorText: 'Check your connection and try again.',
    retry: 'Try again',
  },
}
