// The terms and conditions, in plain language. A DRAFT for lawyer review before launch: what the site does is described
// as it works today, but liability, the law that applies, and what each side owes are for the lawyer and the owner.
// The numbers here (age, hours, days) are the settings' starting values: change them here when a setting changes.
// The rental agreement (apps/api/src/services/agreement-terms.js) is a separate contract and must not disagree.
import { brand } from '@fika/shared/brand'
import { TERMS_VERSION, formatFullDate } from '@fika/shared'

export const terms = {
  path: '/terms',
  crumb: 'Terms and conditions',
  title: 'Terms and conditions',
  updated: `Last updated ${formatFullDate(TERMS_VERSION)}`,
  contents: 'In these terms',
  intro: `These terms apply when you use ${brand.name}, whether you are looking for a car, hiring one, or listing cars as a rental company. You accept them when you create an account, and by using the site you agree to them. If you do not agree, please do not use it.`,
  meta: {
    title: 'Terms and conditions',
    description: `The terms for using ${brand.name}: booking, paying, cancelling, handover, the duties of renters and rental companies, and how problems are handled.`,
  },
  sections: [
    {
      id: 'who-we-are',
      heading: 'Who we are and what we do',
      paragraphs: [
        `${brand.name} is run by Dirant Technologies. ${brand.name} is a marketplace where renters find and book cars from rental companies in Kenya.`,
        `The cars belong to, or are managed by, the rental companies. ${brand.name} does not own them or drive them. The hire is between you and the rental company, on the rental agreement you both accept.`,
        'We review a company before its cars appear on the site. That review is of the details the company gives us. It is not a promise about the condition of a car, the conduct of a driver, or the quality of the service.',
      ],
    },
    {
      id: 'accounts',
      heading: 'Your account',
      paragraphs: [
        'You can look for cars and send us a question without an account. You need one to book.',
      ],
      items: [
        'Give true details, with your name as it appears on your ID, and keep them up to date.',
        'You must be at least 21 years old. A company may ask for an older driver, and the car’s page says so.',
        'Keep your password and sign-in codes to yourself. You are responsible for what is done from your account.',
        'Tell us at once if you think someone else has used it.',
        'One account is for one person. Do not open an account for someone else without their permission.',
      ],
    },
    {
      id: 'booking',
      heading: 'Booking a car',
      paragraphs: [
        'Each car is booked in one of two ways, and the page says which before you confirm.',
      ],
      items: [
        'Instant booking: your booking is confirmed at once.',
        'Request: the company accepts or declines. Your booking page shows by when it must answer, and the request ends if it has not.',
        'A car hire shorter than 2 days is charged as 2 days. An airport transfer can be 1 day.',
        'Read the company’s rules on the car’s page before you book, such as its minimum driver age, distance limit, fuel, and travel outside Kenya. The booking keeps the rules you agreed to.',
        'A company may still be unable to give you the car, for example after an accident. It must tell you as soon as it knows.',
      ],
    },
    {
      id: 'price',
      heading: 'Price and payment',
      paragraphs: [
        `You see the total for your dates before you book. You pay nothing to book, and ${brand.name} does not take payment on this website.`,
        'You pay the rental company when you collect the car. Prices are in Kenyan shillings. A price shown in US dollars is a guide only.',
      ],
      items: [
        'At pickup you also pay the company a refundable security deposit, shown before you book and kept with your booking. It is usually 40% of the total, at least KES 2,000 and at most KES 30,000.',
        'The company returns the deposit after the car is checked on return, less anything you owe under the rental agreement. Ask for a receipt when you pay it.',
        'If you ask for the car to be dropped off or picked up, the company confirms the time and any charge with you.',
        'Return the car by the end time. A return up to 60 minutes late is allowed; after that the company may charge an extra day at the daily rate.',
        'You pay fines, tolls, parking, and similar costs that arise during your hire.',
        'Charges for damage, loss, or fuel are set out in the rental agreement and are between you and the company.',
      ],
    },
    {
      id: 'cancelling',
      heading: 'Cancelling and changing',
      paragraphs: [
        `You can cancel a booking, or withdraw a request, at any time before pickup. Choose a reason on your booking page. ${brand.name} does not charge for cancelling.`,
      ],
      items: [
        'A cancellation within 24 hours of pickup is marked as late, and the company sees that.',
        'To change your dates, send the company a message from your booking. It can change them once, not within 24 hours of pickup. The price and security deposit are worked out again, and you sign the agreement again.',
        'If you do not come to collect the car, the company may record that on your booking.',
        'If a company cancels or declines, you owe nothing for that booking.',
      ],
    },
    {
      id: 'before-pickup',
      heading: 'Before you collect the car',
      paragraphs: [
        'The car cannot leave until your ID or passport, your driving licence, and the signed rental agreement have been accepted. When you book you also give your phone number, home address, and someone to call in an emergency.',
      ],
      items: [
        'Documents must be genuine, current, and your own.',
        'You can sign the agreement online or at the company’s office. A signature made online, with a tick and your typed name, counts as your signature.',
        'Only you, and any other driver the company approves in writing, may drive the car.',
        'Bring the ID or passport you uploaded, your driving licence, and your payment.',
      ],
    },
    {
      id: 'handover',
      heading: 'Handover and return',
      paragraphs: [
        'The condition, fuel level, and mileage of the car are recorded in a report when you collect it and when you return it.',
        'The hire starts only after you and the company have both signed the pickup report.',
      ],
      items: [
        'Walk around the car and read the report and its photos before you sign.',
        'If something is wrong, ask for it to be corrected first. Once both sides have signed, the report cannot be changed.',
        'A report is evidence of the car’s condition if there is a disagreement later.',
      ],
    },
    {
      id: 'using-the-car',
      heading: 'Using the car',
      paragraphs: [
        'The rental agreement sets out how the car may be used. In short, drive lawfully and with care.',
      ],
      items: [
        'Do not drive after drinking alcohol or taking drugs.',
        'Do not use the car for racing, towing, or carrying passengers or goods for payment.',
        'Do not hand it to anyone else, or take it out of Kenya without the company’s written agreement.',
        'Report any accident, theft, or damage to the company and to the police straight away.',
        'The car may carry a GPS tracker, as the rental agreement explains.',
        'Ask the company what its insurance covers and what you would pay after damage or theft.',
      ],
    },
    {
      id: 'messages-and-ratings',
      heading: 'Messages, ratings, and pictures',
      paragraphs: [
        'Keep your chats in the app, so that there is a record. Phone numbers and email addresses typed in a chat stay hidden until a booking is agreed.',
      ],
      items: [
        'After a hire ends you can rate it once. Others see your rating and comment without your name.',
        'Write honestly about your own hire. We may hide a rating or comment that is abusive, false, or not about the hire.',
        'You must have the right to use any picture you upload. Do not upload offensive, violent, sexual, or misleading pictures.',
        'Public pictures are checked, anyone can report one, and we may remove it.',
        `You let us show what you post on ${brand.name}, for as long as it is on ${brand.name}.`,
      ],
    },
    {
      id: 'rental-companies',
      heading: 'Extra terms for rental companies',
      paragraphs: [
        `These apply, together with the rest, if you list cars on ${brand.name}. You confirm that you may act for the company.`,
      ],
      items: [
        'Give true company details, including its registration number and KRA PIN, and tell us when they change.',
        'List only cars you own, or have the owner’s permission to hire out, that are roadworthy, licensed, and insured for hire.',
        'Keep each car’s photos, price, rules, and availability accurate.',
        'Honour the bookings you accept, at the price shown. Do not ask a renter to pay to hold or confirm a booking.',
        'Check the renter’s ID and licence against the person before you hand over the car.',
        'Use a renter’s details and documents only for that hire, keep them safe, and follow the Data Protection Act, 2019.',
        'Read the rental agreement wording and sign it. Your signature is printed on the agreements renters sign afterwards, until the wording changes.',
        'Your company page shows your own words. You are responsible for them.',
        `${brand.name} is free while we launch, with no subscription or commission. We will give notice before plans start, and you get a 30-day trial first.`,
      ],
    },
    {
      id: 'not-allowed',
      heading: 'What is not allowed',
      paragraphs: [`When you use ${brand.name}, do not:`],
      items: [
        'Give false details, forged documents, or pretend to be another person or company.',
        `Use ${brand.name} to deceive anyone or to ask for money outside the way bookings work here.`,
        'Copy the site’s listings in bulk, or collect other people’s details.',
        'Try to get into accounts, files, or parts of the system that are not yours, or disrupt the service.',
        'Harass, threaten, or discriminate against anyone.',
      ],
    },
    {
      id: 'suspension',
      heading: 'Suspending and closing accounts',
      paragraphs: [
        'We may limit, suspend, or close an account that breaks these terms, puts others at risk, or that the law requires us to act on. A suspended company’s page and cars are taken off the site.',
        'You can ask us to close your account. Bookings that are still open, and records the law requires, are kept.',
      ],
    },
    {
      id: 'responsibility',
      heading: 'Our responsibility',
      paragraphs: [
        `We work to keep ${brand.name} accurate and available, but we cannot promise that it will never have faults or breaks.`,
        `The rental company is responsible for its cars, its drivers, its insurance, and what it does under the rental agreement. As far as the law allows, ${brand.name} is not responsible for loss caused by a rental company, a renter, or another person.`,
        'Nothing in these terms takes away a right, or limits a responsibility, that the law does not allow to be taken away or limited, including your rights under the Consumer Protection Act, 2012.',
      ],
    },
    {
      id: 'problems',
      heading: 'Complaints and disputes',
      paragraphs: [
        'If something goes wrong with a hire, tell the company first, from your booking. If that does not settle it, send us a message with your booking reference and we will look at what is recorded and help where we can.',
        'These terms are governed by the laws of Kenya, and the courts of Kenya decide any dispute.',
      ],
    },
    {
      id: 'privacy',
      heading: 'Your information and safety',
      paragraphs: [
        'Our [privacy policy](/privacy) explains what we do with personal information. Our [fraud warning](/fraud-warning) explains how to protect yourself.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to these terms',
      paragraphs: [
        'We may change these terms. When we do, we change the date at the top, and we say so on this page when the change is important. A booking you have already made keeps its price and the rules you agreed to.',
      ],
    },
  ],
  contact: {
    title: 'Questions about these terms',
    text: 'Send us a message and we will reply to your email.',
    button: 'Message us',
    message: 'A question about the terms and conditions',
  },
}
