// Where a company is, and how far that is from the renter.
export const location = {
  metres: (n) => `${n} m away`,
  kilometres: (n) => `${n} km away`,
  mapTitle: (name) => `Map showing where ${name} is`,
  open: 'Open in Google Maps',
  showDistance: 'Show distance from me',
  finding: 'Finding you',
  refused: 'Your location is not available. Allow it in your browser to see distances.',
  pin: {
    title: 'Where you are',
    hint: 'Renters see this point on your cars, on a map. Pin the place they collect from.',
    none: 'No location pinned yet.',
    here: 'Use my current location',
    paste: 'Or paste a Google Maps address, or coordinates',
    example: '-1.2670, 36.8100',
    save: 'Pin this place',
    remove: 'Remove the pin',
    saved: 'Location saved.',
    unreadable:
      'No point was found in that. Open the place in Google Maps and copy the full address.',
    unavailable: 'Your location could not be read. Paste an address instead.',
  },
}
