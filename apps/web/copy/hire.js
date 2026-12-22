// Running a hire from the company's booking page.
export const hire = {
  request: {
    title: 'Booking request',
    hint: (when) => `Answer by ${when}, or the request expires.`,
    accept: 'Accept request',
    decline: 'Decline request',
    reason: 'If declining, why? The renter sees this.',
    reasonNeeded: 'Say why you are declining.',
    confirmDecline: {
      title: 'Decline this request?',
      text: 'The renter is told, with your reason, and the dates are freed. You cannot undo this.',
      yes: 'Yes, decline request',
      no: 'No, keep request',
    },
  },
  next: {
    title: 'Next step',
    steps: {
      confirmed: 'Confirm booking',
      ready: 'Mark the car ready',
      active: 'Start the hire',
      returned: 'Car is back',
      closed: 'Close the booking',
    },
    needs: {
      confirmed: 'Confirm once the renter has paid, or you have agreed how they will.',
      ready: 'Needs the ID, licence and agreement checked.',
      active: 'Needs the pickup report, signed by you and the renter.',
      returned: 'Needs the return inspection report.',
      closed: 'Close it once everything is settled.',
    },
    confirmNote: 'How was it paid or agreed?',
    confirmNoteNeeded: 'Say how it was paid or agreed.',
    done: 'Nothing left to do on this booking.',
    cancelTitle: 'Cancel this booking',
    cancelReason: 'Why? The renter sees this.',
    cancel: 'Cancel booking',
    reasonNeeded: 'Say why you are cancelling.',
    confirmCancel: {
      title: 'Cancel this booking?',
      text: 'The renter sees your reason and the car is released. You cannot undo this.',
      yes: 'Yes, cancel booking',
      no: 'No, keep booking',
    },
  },
  dates: {
    title: 'Change the dates',
    hint: 'When the renter asks. Once only, and not close to pickup.',
    pickup: 'New pickup',
    return: 'New return',
    price: 'See the new price',
    total: (amount) => `New total: ${amount}`,
    deposit: (amount) => `Refundable security deposit: ${amount}`,
    apply: 'Change the booking',
    changed: 'Dates changed. The renter is told, and signs the agreement again.',
    used: 'These dates have already been changed.',
  },
  documents: {
    title: 'Renter’s ID and licence',
    hint: 'Every time you open a file, who and why is recorded.',
    none: 'The renter has not uploaded them yet.',
    accept: 'Accept file',
    reject: 'Reject file',
    rejectReason: 'If rejecting, what should the renter fix?',
  },
  payment: {
    title: 'Payment at handover',
    paid: (paid, total) => `${paid} paid of ${total}`,
    amount: 'Amount received (KES)',
    reference: 'M-PESA or bank reference (optional)',
    methods: { cash: 'Cash', mpesa: 'M-PESA', bank: 'Bank' },
    method: 'How it was paid',
    record: 'Record payment',
    wrong: 'Enter an amount no larger than what is still owed.',
  },
}

export const agreementFile = {
  title: 'Rental agreement',
  signedOnline: (name, when) => `Signed online by ${name} on ${when}`,
  signedOnPaper: (when) => `Signed on paper, accepted on ${when}`,
  notSigned: 'The renter has not signed it yet.',
  withIdentity:
    'Your copy has the renter’s ID and licence behind it. Keep it safely: it holds their personal data.',
  withoutIdentity: 'The ID and licence are no longer attached, because this hire is over.',
  companyOnIt: (name) => `It carries your company’s signature, by ${name}.`,
  company: {
    title: 'Your signature on rental agreements',
    intro:
      'Read the agreement and sign it once. Your signature then goes on every agreement a renter signs.',
    signed: (name, when) =>
      `Signed by ${name} on ${when}. It goes on every agreement a renter signs. You are asked again only if the wording changes.`,
    read: 'Read the agreement',
    ownerSigns: 'Only the owner of the company can sign it.',
    // Handed whole to the form in the browser, so it holds plain text only: a function here breaks the page.
    form: {
      accept: 'I accept this agreement for my company.',
      name: 'Your full name',
      submit: 'Sign the agreement',
      signing: 'Signing',
      needTick: 'Tick the box to accept the agreement.',
    },
  },
  open: 'Open agreement',
  save: 'Download',
}
