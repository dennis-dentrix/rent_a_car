// The page for rental companies. Every claim follows product pack section 25: free in the early stage, listed
// after the platform reviews the company, owner details private to the operator, chauffeurs verified by the operator.
// A company creates its own account here; it is listed once it has been reviewed.
import { brand } from '@fika/shared/brand'

export const operators = {
  path: '/operators',
  crumb: 'For rental companies',
  meta: {
    title: 'List your rental fleet in Kenya',
    description:
      'List your rental company’s cars in Kenya and take bookings online. Free while we launch. We review your company before your cars appear to renters.',
  },
  hero: {
    badge: 'For rental companies',
    title: `List your rental cars on ${brand.name}`,
    subtitle: `Renters see your cars and daily prices, and book them. ${brand.name} is free while we launch.`,
    apply: 'Create a company account',
    signIn: 'Sign in',
    ask: 'Talk to our team',
  },
  why: {
    title: 'For companies that run their own fleet',
    items: [
      {
        title: 'Free while we launch',
        text: 'No subscription and no commission today. We will give notice before plans start, and you get a 30-day trial first.',
      },
      {
        title: 'Your prices',
        text: 'You set the daily price of each car, and of a driver if you offer one.',
      },
      {
        title: 'Your decision',
        text: 'You choose which cars to list, and whether each is booked at once or waits for you to accept.',
      },
    ],
  },
  offer: {
    title: 'What you can do',
    note: 'These open once your company is approved.',
    items: [
      {
        title: 'List your cars',
        text: 'Add photos, a daily price and the car type. Say whether you own the car or manage it for someone.',
      },
      {
        title: 'Owner details stay private',
        text: 'If you manage cars for individual owners, their details are visible to your team only. Renters see your company, never the owner.',
      },
      {
        title: 'Booking requests',
        text: 'Accept or decline each request. You set which cars need your answer.',
      },
      {
        title: 'Handover records',
        text: 'Photograph the car at pickup and return. You and the renter sign the report, and the hire starts only after both have signed.',
      },
      {
        title: 'Your rules',
        text: 'Set minimum age, distance, fuel and travel rules. Renters read them before they book.',
      },
    ],
  },
  steps: {
    title: 'How joining works',
    items: [
      { title: 'Apply', text: 'Create a company account and add your company details.' },
      { title: 'We review', text: 'We check your details and ask for your documents.' },
      { title: 'List your cars', text: 'Add each car with photos and a daily price.' },
      {
        title: 'Take bookings',
        text: 'We email you each booking and request.',
      },
    ],
  },
  documents: {
    title: 'What we will ask for',
    items: [
      'Your business registration',
      'Your KRA PIN',
      'Your business address',
      'Your insurance certificate',
      'The logbook for each vehicle you list',
    ],
    note: 'You can send these after you apply. We use them only to review your company.',
  },
  join: {
    title: 'Create your company account',
    text: 'Confirm your email and we start the review. Sign in to see where it stands.',
    create: 'Create a company account',
    signIn: 'Already have one? Sign in',
    openDashboard: 'Open your dashboard',
    openAdmin: 'Open admin',
  },
  talk: {
    title: 'Prefer to talk first?',
    text: 'Ask us what is on offer, how review works, or how your cars would appear. We reply to your email.',
    action: `Ask the ${brand.name} team`,
    message: 'Hello, I run a rental company and would like to know what is on offer for operators.',
  },
  faq: {
    title: 'Questions from rental companies',
    items: [
      {
        q: 'Does it cost anything to join?',
        a: 'No. There is no subscription or commission today. We will tell you before that changes, and you get a 30-day trial of any plan.',
      },
      {
        q: 'How do I get approved?',
        a: 'Create a company account. We review your details and documents, and list your cars once you are approved.',
      },
      {
        q: 'Can I list cars I manage for other owners?',
        a: 'Yes. You say which cars are your own and which are managed. Owner details are visible to your team only and never to renters.',
      },
      {
        q: 'Who is responsible for the drivers?',
        a: 'You are. When a car comes with a chauffeur, you check the driver and confirm that the licence and the insurance cover it.',
      },
      {
        q: 'Can renters see my phone number?',
        a: 'Contact details are kept inside the platform until a booking is confirmed.',
      },
    ],
  },
}
