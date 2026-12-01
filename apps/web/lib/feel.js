/** A short tick in the hand for a success, on phones that can. Browsers allow it only after the person has tapped. */
export function feelSuccess() {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12)
}
