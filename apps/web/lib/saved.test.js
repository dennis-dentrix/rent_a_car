import { describe, expect, it } from 'vitest'
import { MAX_SAVED, readSaved, toggledSaved } from './saved.js'

const id = (n) => `${String(n).padStart(8, '0')}-aaaa-4aaa-8aaa-000000000000`

describe('saved cars', () => {
  it('are read from the cookie, ignoring anything that is not a car', () => {
    expect(readSaved(`${id(1)}.nonsense.${id(2)}`)).toEqual([id(1), id(2)])
    expect(readSaved(undefined)).toEqual([])
  })

  it('are added newest first, taken away, and never past the limit', () => {
    expect(toggledSaved([id(1)], id(2))).toEqual([id(2), id(1)])
    expect(toggledSaved([id(2), id(1)], id(2))).toEqual([id(1)])
    const full = Array.from({ length: MAX_SAVED }, (_, n) => id(n))
    expect(toggledSaved(full, id(999))).toHaveLength(MAX_SAVED)
  })
})
