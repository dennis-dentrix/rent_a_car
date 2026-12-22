// Reporting a public picture, and the admin's list of what was reported.
const reasons = {
  offensive: 'It is offensive',
  misleading: 'It is not this car or company',
  personal_information: 'It shows someone’s personal information',
  other: 'Something else',
}

export const pictureReport = {
  button: 'Report photo',
  logoButton: 'Report logo',
  title: 'Report this picture',
  reason: 'What is wrong with it?',
  details: 'Anything more (optional)',
  send: 'Send report',
  sending: 'Sending',
  cancel: 'Cancel',
  sent: 'Thank you. We will look at it.',
  reasons,
  admin: {
    nav: 'Reported pictures',
    title: 'Reported pictures',
    subtitle: 'Car photos and company logos that visitors reported.',
    empty: 'No pictures are waiting for a decision.',
    reportedOn: (date) => `Reported ${date}`,
    alt: 'The reported picture',
    keep: 'Keep picture',
    remove: 'Remove picture',
    confirm: {
      title: 'Remove this picture?',
      text: 'It is deleted for good, and the company is told. You cannot undo this.',
      yes: 'Yes, remove picture',
      no: 'No, keep picture',
    },
  },
}
