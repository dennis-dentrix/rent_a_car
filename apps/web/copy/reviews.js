// Rating a hire, and what others rated.
export const reviews = {
  label: 'rating from renters',
  tab: 'Reviews',
  title: 'What renters said',
  none: 'No ratings yet.',
  stars: (n) => `${n} out of 5`,
  rateTitle: 'How was the car?',
  rateHint: 'Others see your rating and comment, without your name.',
  choose: 'Your rating',
  star: (n) => `${n} ${n === 1 ? 'star' : 'stars'}`,
  comment: 'Comment (optional)',
  submit: 'Send rating',
  needRating: 'Choose from 1 to 5 stars.',
  thanks: 'Thank you. This is your rating:',
}
