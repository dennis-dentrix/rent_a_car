// Home page text. Every statement here follows a ruling in docs/CLAUDE.md or the product pack; nothing
// claims reviews, ratings, or features that are not built.
import { brand } from '@fika/shared/brand'

export const home = {
  meta: {
    title: 'Car hire in Kenya: car rental by the day, week or month',
    description:
      'Hire a car in Kenya from approved rental companies, by the day, week or month, with or without a driver. See the total for your dates before you book.',
  },
  seoIntro: {
    title: 'Car rental in Kenya from approved companies',
    paragraphs: [
      `${brand.name} lists cars from rental companies we have approved. Pick your dates, choose to drive yourself or take a driver, and see the total and the refundable security deposit before you book.`,
      'You will find small cars for town, SUVs for rough roads, vans for groups and cars for weddings. Our [car hire guides](/blog) help you choose between them.',
    ],
  },
  badge: 'Approved rental companies across Kenya',
  title: 'Hire a car in Kenya',
  subtitle:
    'Drive yourself or take a driver. You see the total for your dates before you book, and pay the rental company when you collect.',
  trust: {
    label: 'Why book here',
    points: [
      { title: 'Approved companies', text: 'We review a company before its cars appear here.' },
      {
        title: 'Pay at handover',
        text: 'You pay nothing online. You pay the company when you collect the car.',
      },
      {
        title: 'Signed handover report',
        text: 'You and the company sign for the condition of the car at pickup and return.',
      },
    ],
  },
  price: {
    title: 'What you pay',
    intro: 'You see the total before you book.',
    lines: [
      {
        title: 'The car',
        text: 'The company’s daily price, for each day of your hire.',
      },
      {
        title: 'A driver, if you want one',
        text: 'Some companies offer a driver at a daily price. It is added to your total.',
      },
      {
        title: 'Refundable security deposit',
        text: 'You pay nothing to book. At pickup the company also holds a deposit, shown with your price, and returns it after the car is checked.',
      },
    ],
  },
  stepLabel: (number) => `Step ${number}`,
  know: {
    title: 'Good to know',
    bring: {
      title: 'What you need',
      items: [
        'A valid driving licence',
        'An ID or passport',
        'Both uploaded as a JPG, PNG, or PDF photo',
        'Your signature on the rental agreement, which you can give online',
      ],
      note: (megabytes) => `Each file can be up to ${megabytes} MB.`,
    },
    rules: {
      title: 'Changes and cancellation',
      items: [
        'You pay nothing to book. A refundable security deposit is paid at pickup.',
        'You can cancel from your booking any time before pickup. For new dates, message the company.',
      ],
    },
  },
  faq: {
    title: 'Common questions',
    items: [
      {
        q: 'How do I pay?',
        a: 'You pay the rental company when you collect the car. You pay nothing to book.',
      },
      {
        q: 'What do I need to hire a car?',
        a: 'A valid driving licence and an ID or passport. Each car’s page shows the youngest age the company accepts.',
      },
      {
        q: 'Can I hire a car with a driver?',
        a: 'Yes, if the company offers a driver for that car. Choose With chauffeur when you search to see the cars and the cost.',
      },
      {
        q: 'Can the car be brought to me?',
        a: 'Some companies drop cars off and collect them. Ask for it when you book, and the company confirms the time and any charge.',
      },
      {
        q: 'Which currency do I pay in?',
        a: 'You pay in Kenyan shillings. Outside Kenya you can view prices in US dollars as a guide.',
      },
      {
        q: 'How are rental companies approved?',
        a: 'We review each company before we list its cars.',
      },
      {
        q: 'Can I cancel or change my booking?',
        a: 'You can cancel from your booking any time before pickup. Close to pickup it counts as late. For new dates, message the company.',
      },
    ],
  },
  reasons: {
    title: 'What do you need a car for?',
    lines: {
      car_hire: 'Drive yourself or take a driver.',
      transfers: 'To or from the airport, or between meetings.',
      events: 'Weddings, shoots, convoys, and company events.',
    },
  },
  help: {
    title: 'Choose dates or ask us',
    text: 'See which cars are free on your dates, or send us a question. You can ask without an account.',
    dates: 'Choose your dates',
    message: 'Message us',
    call: 'Call us',
    sticky: 'Find a car',
  },
}
