// Cancelling a booking: any time before pickup, marked as late close to it (owner, 1 December 2026).
export const cancellation = {
  open: 'Cancel this booking',
  withdraw: 'Withdraw this request',
  title: 'Cancel your booking',
  free: 'You can cancel any time before pickup. The company is told at once.',
  late: 'Pickup is close, so this is a late cancellation. The company will see that it was late.',
  acknowledge: 'I understand this is a late cancellation.',
  refund: (amount) => `Refund due to you: ${amount}.`,
  why: 'Why are you cancelling?',
  note: 'Anything to add (needed for another reason)',
  confirm: 'Cancel booking',
  keep: 'Keep my booking',
  chooseReason: 'Choose a reason.',
  sayWhy: 'Say what the reason is.',
  tickLate: 'Tick the box to confirm a late cancellation.',
}
