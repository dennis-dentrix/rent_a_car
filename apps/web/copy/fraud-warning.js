// The fraud warning, in plain language. A DRAFT for the owner and lawyer. The reporting numbers were read on
// safaricom.co.ke and dci.go.ke on 3 December 2026: check them again before launch and from time to time.
import { brand } from '@fika/shared/brand'

export const fraudWarning = {
  path: '/fraud-warning',
  crumb: 'Fraud warning',
  title: 'Fraud warning',
  updated: 'Last updated 3 December 2026',
  contents: 'On this page',
  intro: `Fraudsters copy real businesses to take money and personal details. This page says how ${brand.name} works, the signs to watch for, and what to do if something is wrong.`,
  meta: {
    title: 'Fraud warning: hire a car safely',
    description: `How to spot car hire fraud: you pay nothing to book on ${brand.name} and pay the company at pickup. Warning signs, safe habits, and where to report fraud in Kenya.`,
  },
  sections: [
    {
      id: 'how-it-works',
      heading: `How ${brand.name} works`,
      paragraphs: ['Check anything unusual against these facts.'],
      items: [
        'You pay nothing to book. A refundable security deposit, shown with your price, is paid only when you collect the car.',
        `${brand.name} does not take payment on this website, and does not ask you to send money by M-PESA or any other way.`,
        'You pay the rental company, both the hire and the deposit, when you collect the car.',
        `Your booking is shown in My bookings. If it is not there, it is not a ${brand.name} booking.`,
        'You chat with the company inside the app.',
      ],
    },
    {
      id: 'warning-signs',
      heading: 'Warning signs',
      paragraphs: ['Stop and check if anyone:'],
      items: [
        'Asks for money before you have seen the car, to “hold”, “reserve”, or “release” it.',
        'Asks you to pay a person’s own number when you expected to pay a company.',
        'Offers a price far below what the site shows, if you pay directly or today.',
        `Wants to make or change the booking outside ${brand.name}.`,
        'Hurries you, or says the car will go to someone else unless you pay now.',
        'Asks for your password, your M-PESA PIN, or a code sent to your phone or email.',
        `Sends a link to a page that looks like ${brand.name} but has a different web address.`,
        'Asks you to send a photo of your ID or licence by chat or email. Upload them on your booking page only.',
      ],
    },
    {
      id: 'protect-yourself',
      heading: 'Protect yourself',
      paragraphs: [
        'We will never ask for your password or your M-PESA PIN.',
        'One code is meant to be used with another person present: the code that signs an inspection report. Read the report first, and give the code only to the person handing you the car.',
      ],
      items: [
        'Check that the car, its number plate, and the company match your booking.',
        'Read the rental agreement and the inspection report before you sign.',
        'Pay only when you are collecting the car, and ask for a receipt.',
        'Use a password you do not use anywhere else.',
      ],
    },
    {
      id: 'for-companies',
      heading: 'If you are a rental company',
      paragraphs: ['Fraudsters also target the people who own and manage cars.'],
      items: [
        'Compare the person with their ID and licence. Do not give the car to anyone else, whatever the reason.',
        'Do not release a car until the documents are accepted and both sides have signed the pickup report.',
        'Confirm a payment in your own M-PESA or bank account. A message or screenshot is not proof.',
        'If someone says they sent you money by mistake, do not send it back. Check your balance and use the official reversal service.',
        'Be careful with anyone who wants to pay more than the price and asks for the difference back.',
      ],
    },
    {
      id: 'report-it',
      heading: 'What to do',
      paragraphs: ['If something looks wrong, do not pay. If you already have, act quickly.'],
      items: [
        'Tell us, with the button at the bottom of this page. Include the names, numbers, and screenshots you have.',
        'Report a suspicious call or message to Safaricom by sending the number or message to 333.',
        'For money sent to the wrong person by M-PESA, forward the M-PESA message to 456. Getting money back is not guaranteed.',
        'Safaricom calls its customers only from 0722000000.',
        'Report a crime to the police on 999 or 112, or to the Directorate of Criminal Investigations, toll free, on 0800 722 203.',
        'If you shared a password or a PIN, change it now and tell your bank or mobile money provider.',
        'To report an offensive or misleading car photo or company logo, use Report on the picture.',
      ],
    },
  ],
  contact: {
    title: 'Seen something suspicious?',
    text: 'Tell us what happened. We look into it and may suspend an account.',
    button: 'Report to us',
    message: 'I want to report suspected fraud',
  },
}
