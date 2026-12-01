// Cancelling a booking: any time before pickup, marked as late close to it (owner, 1 December 2026). Each choice says
// what it does, so nothing is pressed in hope.
export const cancellation = {
  booking: {
    open: 'Cancel this booking',
    title: 'Cancel this booking?',
    confirm: 'Yes, cancel booking',
    keep: 'No, keep booking',
    outcome: (company) =>
      `Your booking ends and the car is released. ${company} is told at once. You cannot undo this.`,
    late: (company) =>
      `Pickup is close, so this is a late cancellation and ${company} will see that. Your booking ends. You cannot undo this.`,
  },
  request: {
    open: 'Withdraw this request',
    title: 'Withdraw this request?',
    confirm: 'Yes, withdraw request',
    keep: 'No, keep request',
    outcome: (company) =>
      `${company} has not answered yet. Your request ends and ${company} is told. You cannot undo this.`,
  },
  company: 'The company',
  close: 'Close without cancelling',
  acknowledge: 'I understand this is a late cancellation.',
  refund: (amount) => `Refund due to you: ${amount}.`,
  why: 'Why are you cancelling?',
  note: 'Anything to add (needed for another reason)',
  chooseReason: 'Choose a reason.',
  sayWhy: 'Say what the reason is.',
  tickLate: 'Tick the box to confirm a late cancellation.',
}
