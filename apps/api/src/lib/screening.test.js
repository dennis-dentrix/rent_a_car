import { afterEach, describe, expect, it, vi } from 'vitest'
import { refusedKinds, screenPicture } from './screening.js'

const answer = (body, ok = true) =>
  vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body })

const verdict = (overrides = {}) => ({
  adult: 'VERY_UNLIKELY',
  violence: 'UNLIKELY',
  racy: 'POSSIBLE',
  medical: 'VERY_LIKELY',
  spoof: 'VERY_LIKELY',
  ...overrides,
})

describe('what a picture is refused for', () => {
  it.each([
    ['an ordinary picture', {}, []],
    ['likely adult content', { adult: 'LIKELY' }, ['adult']],
    ['very likely violence', { violence: 'VERY_LIKELY' }, ['violence']],
    ['a picture only likely racy', { racy: 'LIKELY' }, []],
    ['a very likely racy picture', { racy: 'VERY_LIKELY' }, ['racy']],
  ])('%s', (_name, overrides, kinds) => {
    expect(refusedKinds(verdict(overrides))).toEqual(kinds)
  })
})

describe('screenPicture', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('sends the picture itself, with the key in a header and not in the address', async () => {
    vi.stubEnv('GOOGLE_VISION_API_KEY', 'key')
    const fetchMock = answer({ responses: [{ safeSearchAnnotation: verdict() }] })
    vi.stubGlobal('fetch', fetchMock)
    expect(await screenPicture(Buffer.from('picture'))).toEqual([])
    const [url, request] = fetchMock.mock.calls[0]
    expect(url).not.toContain('key')
    expect(JSON.parse(request.body).requests[0].image.content).toBe('cGljdHVyZQ==')
  })

  it.each([
    ['Google answers with a fault', {}, false],
    ['no verdict comes back', { responses: [{ error: { message: 'bad image' } }] }, true],
  ])('does not let the picture through when %s', async (_name, body, ok) => {
    vi.stubEnv('GOOGLE_VISION_API_KEY', 'key')
    vi.stubGlobal('fetch', answer(body, ok))
    await expect(screenPicture(Buffer.from('x'))).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
    })
  })
})
