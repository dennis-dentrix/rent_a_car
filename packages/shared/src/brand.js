// The only place brand names and colours are defined.
// Tokens (styles/tokens) and the Tailwind config read from here.
// The name and logo mark are final. The colour is still the owner's to decide.
export const brand = {
  name: 'Fika',
  domain: 'fikahire.com',
  // Other domains we own, each sent permanently to the main one.
  redirectDomains: ['fikahire.co.ke'],
  legalName: 'Dirant Technologies',
  // Empty until there is a real number: the site and the emails then leave calling out.
  supportPhone: '',
  // A shade deeper than the buttons, because it is read as text on its own pale tint.
  accent: '#0958C4',
  accentDark: '#74A8E7',
  // The bright blue of buttons, links, and the booking bar (owner's reference design, 30 November 2026). It is the
  // brightest blue that white text still reads on.
  primary: '#0A66E0',
  // The deeper blue of the hero and brand panels.
  navy: '#0B4399',
  // The amber arrival dot, the middle bar of the logo's "F".
  markPin: '#D97706',
  // Emails are always light: mail programs cannot be relied on to follow the reader's theme.
  email: {
    page: '#F3F4F6',
    card: '#FFFFFF',
    ink: '#111827',
    text: '#374151',
    muted: '#6B7280',
    tint: '#EFF5FE',
  },
}
