// The three service pages. Each answers one intent (docs/growth-seo.md section 4) and says only what is true
// of the product: no invented prices, ratings, or promises. The ids match packages/shared/src/services.js.
const faq = (items) => ({ title: 'Common questions', items })

export const servicePages = {
  tellTitle: 'Before you book',
  searchAction: 'Search cars',
  car_hire: {
    path: '/car-hire',
    crumb: 'Car hire',
    meta: {
      title: 'Car hire in Kenya: self-drive or with a driver',
      description:
        'Car hire in Kenya, self-drive or with a driver, by the day, week or month. Compare cars and see the total for your dates before you book.',
    },
    hero: {
      badge: 'Car hire',
      title: 'Car hire, self-drive or with a driver',
      subtitle: 'Choose a car from an approved rental company for the days you need it.',
    },
    list: {
      title: 'Self-drive or chauffeur-driven',
      services: [
        {
          id: 'self_drive',
          title: 'Self-drive',
          text: 'You drive. You need a valid driving licence and an ID or passport, which you upload when you book.',
          action: 'Find a self-drive car',
        },
        {
          id: 'chauffeur_driven',
          title: 'Chauffeur-driven',
          text: 'A driver from the rental company drives you. The driver’s daily price is added to your total before you book.',
          action: 'Find a car with a driver',
        },
      ],
    },
    lengths: {
      title: 'How days are counted',
      items: [
        {
          title: 'Daily price',
          text: 'Each company sets a daily price for each car. Your total is that price times the days you hire.',
        },
        {
          title: 'Short hires',
          text: 'A very short hire is charged at the minimum number of days, shown with your total.',
        },
        {
          title: 'Long hires',
          text: 'For a month or more, message the company and ask what it can offer.',
        },
      ],
    },
    carsTitle: 'Car types and daily rates',
    tell: {
      title: 'What you need',
      items: [
        'A valid driving licence',
        'An ID or passport',
        'Both uploaded as a JPG, PNG, or PDF photo',
        'Your signature on the rental agreement, which you can give online',
      ],
    },
    steps: {
      title: 'How to hire a car',
      items: [
        {
          title: 'Choose your dates and a car',
          text: 'You see the total for those dates.',
        },
        {
          title: 'Book or request',
          text: 'Some cars are confirmed at once. Others wait for the company to accept. Then you sign the agreement.',
        },
        {
          title: 'Pick up and drive',
          text: 'Collect the car and pay the company. Return it on the agreed date.',
        },
      ],
    },
    faq: faq([
      {
        q: 'Should I hire self-drive or with a driver?',
        a: 'Drive yourself if you have your licence and know the roads. Take a driver if you want to work or rest on the way, or the roads are new to you.',
      },
      {
        q: 'Can I hire a car for a month?',
        a: 'Yes. Choose your dates to see the total at the daily price, and message the company about a rate for a long hire.',
      },
      {
        q: 'Can the car be delivered to me?',
        a: 'Some companies offer drop-off. Ask for it when you book, and the company confirms the time and any charge.',
      },
      {
        q: 'Do I pay a deposit?',
        a: 'Not to book. At pickup you pay the company a refundable security deposit, shown with your price, and it comes back after the car is checked on return.',
      },
      {
        q: 'Can I take the car upcountry?',
        a: 'Each car’s page shows the company’s travel and distance rules. Enter your destination when you book.',
      },
      {
        q: 'What are the age and licence rules?',
        a: 'The company sets them. Each car’s page shows the youngest age it accepts, and you upload your licence after booking.',
      },
    ]),
  },
  transfers: {
    path: '/transfers',
    crumb: 'Transfers',
    meta: {
      title: 'Airport and corporate transfers in Kenya',
      description:
        'Airport pickups and company transfers in Kenya, with a driver from an approved rental company. Tell us your trip and see the price before you book it.',
    },
    hero: {
      badge: 'Transfers',
      title: 'Airport and company transfers',
      subtitle:
        'A driver from an approved rental company takes you, your guests or your staff to and from the airport.',
    },
    list: {
      title: 'Airport and corporate',
      services: [
        {
          id: 'airport_transfer',
          title: 'Airport transfers',
          text: 'A driver meets you at the airport or takes you there. Send the company your flight number, passenger count and destination.',
          action: 'Search airport transfers',
        },
        {
          id: 'corporate_transfer',
          title: 'Corporate transfers',
          text: 'A driver moves your guests or staff between the airport, hotels, offices and meetings.',
          action: 'Search corporate transfers',
        },
      ],
    },
    tell: {
      title: 'What to tell us',
      items: [
        'Where you are being collected',
        'Where you are going',
        'The date and the time',
        'How many people are travelling',
        'Your flight number, for an airport transfer',
      ],
      note: 'A transfer can be booked for a single day.',
    },
    steps: {
      title: 'How a transfer works',
      items: [
        {
          title: 'Tell us the trip',
          text: 'Choose pick-up, drop-off, date, time, and passengers in the search.',
        },
        {
          title: 'See the price',
          text: 'You see the total before you book.',
        },
        {
          title: 'The rental company confirms',
          text: 'It confirms the booking and arranges your driver.',
        },
      ],
    },
    faq: faq([
      {
        q: 'How do I book an airport transfer?',
        a: 'Choose Transfers in the search, then Airport transfer. Enter your pick-up, destination, date, time and passenger count.',
      },
      {
        q: 'Is a driver included?',
        a: 'Yes. The driver’s price is included in the total you see before you book.',
      },
      {
        q: 'Can I change my plans?',
        a: 'You can cancel from your booking any time before pickup. Close to pickup it counts as late. For new dates, message the company.',
      },
      {
        q: 'How do I pay?',
        a: 'You pay the rental company. You pay nothing to book.',
      },
      {
        q: 'Can I hire a car for the whole stay instead?',
        a: 'Yes. The car hire page covers self-drive and chauffeur-driven cars by the day.',
      },
    ]),
  },
  events: {
    path: '/events',
    crumb: 'Events',
    meta: {
      title: 'Wedding cars, video shoots and event transport in Kenya',
      description:
        'Hire cars in Kenya for weddings, video shoots, convoys and company events from approved rental companies. Tell us the day, the place and how many cars.',
    },
    hero: {
      badge: 'Events',
      title: 'Cars for weddings, shoots and events',
      subtitle: 'Tell the rental company your date, venue and how many cars you need.',
    },
    list: {
      title: 'What the cars are for',
      services: [
        {
          id: 'wedding_car',
          title: 'Wedding car hire',
          text: 'A car for the couple, or several for the wedding party. Tell us the date, the venues, and how many cars you need.',
          action: 'Search wedding cars',
        },
        {
          id: 'video_shoot',
          title: 'Video shoots',
          text: 'Vehicles for filming, for the day. Tell us where you are shooting and the kind of car the scene needs.',
          action: 'Search shoot vehicles',
        },
        {
          id: 'convoy',
          title: 'Convoys',
          text: 'Several cars moving together for a delegation, a family, or a group. Tell us how many cars and the route.',
          action: 'Search convoy cars',
        },
        {
          id: 'corporate_transport',
          title: 'Corporate transport',
          text: 'Cars for teams and guests at a conference, launch, or company event.',
          action: 'Search corporate transport',
        },
      ],
    },
    tell: {
      title: 'What to tell us',
      items: [
        'The date and the start time',
        'Where it is, and where the cars should be',
        'How many cars you need',
        'Any kind of car you would like',
        'Anything the rental company should know about the route',
      ],
    },
    steps: {
      title: 'How booking for an event works',
      items: [
        {
          title: 'Tell us about the event',
          text: 'Choose the service, the place, the date, and how many cars.',
        },
        { title: 'Compare and request', text: 'See each car’s daily price before you book.' },
        {
          title: 'The rental company confirms',
          text: 'It confirms each car, and you sign the agreement for it.',
        },
      ],
    },
    faq: faq([
      {
        q: 'How many cars can I ask for?',
        a: 'You choose the number when you search, and the rental company confirms what it can provide.',
      },
      {
        q: 'Can I choose the type of car?',
        a: 'Yes. Browse the car types and their daily rates, or filter by the service you need.',
      },
      {
        q: 'Is a driver included?',
        a: 'It depends on the car. Each car’s page says whether a driver is offered and what it costs.',
      },
      {
        q: 'How far ahead should I ask?',
        a: 'Book as soon as you know the date. A car already booked for your day cannot be booked again.',
      },
      {
        q: 'Can I change or cancel?',
        a: 'You can cancel from your booking any time before pickup. Close to pickup it counts as late. For new dates, message the company.',
      },
    ]),
  },
}
