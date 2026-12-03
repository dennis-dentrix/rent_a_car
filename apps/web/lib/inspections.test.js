import { orderedChecks } from '@carvo/shared'
import { describe, expect, it } from 'vitest'
import {
  buildCorrection,
  buildReport,
  fitWithin,
  reportStatus,
  storePhotos,
} from './inspections.js'
import { formDataFrom } from './form-data.js'

describe('where a report stands', () => {
  it('asks for the company first, then the renter, until it is sealed', () => {
    expect(reportStatus({ signed_by: [], sealed_at: null }).key).toBe('company')
    expect(reportStatus({ signed_by: ['renter'], sealed_at: null }).key).toBe('company')
    expect(reportStatus({ signed_by: ['operator'], sealed_at: null }).key).toBe('renter')
    expect(reportStatus({ signed_by: ['operator', 'renter'], sealed_at: 'x' }).key).toBe('sealed')
  })
})

describe('the checks of a saved report', () => {
  it('come back in the order they are asked, whatever order they were stored in', () => {
    const stored = { tyres: 'ok', extra: 'ok', bodywork: 'issue' }
    expect(orderedChecks(stored).map(([check]) => check)).toEqual(['bodywork', 'tyres', 'extra'])
  })
})

describe('what the inspection form sends', () => {
  it('turns the readings and checks into a report, leaving out empty notes', () => {
    const body = buildReport(
      formDataFrom({
        fuel_level: 'half',
        mileage_km: '120',
        check_tyres: 'issue',
        condition_notes: ' ',
      }),
      { bookingId: 'b1', type: 'return', files: [] },
    )
    expect(body).toMatchObject({ mileage_km: 120, damage_noted: false, type: 'return' })
    expect(body.checklist.tyres).toBe('issue')
    expect(body).not.toHaveProperty('condition_notes')
  })

  it('names the earlier photos a correction keeps, and sends only the new ones whole', () => {
    const added = { kind: 'photo', storage_path: 'inspections/b1/new.jpg' }
    const files = [{ keptId: 'f1' }, added, { keptId: 'f2' }]
    const body = buildCorrection(formDataFrom({ fuel_level: 'full', mileage_km: '5' }), files)
    expect(body).toMatchObject({ keep_file_ids: ['f1', 'f2'], files: [added], mileage_km: 5 })
    expect(body).not.toHaveProperty('type')
  })

  it('shrinks a large photo in proportion and leaves a small one alone', () => {
    expect(fitWithin({ width: 4000, height: 3000 }, 1600)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin({ width: 800, height: 600 }, 1600)).toEqual({ width: 800, height: 600 })
  })
})

// Storage that refuses the files named in `refused`; a file named 'text' is not a picture.
function storage({ refused = [] } = {}) {
  const marks = {}
  const sent = []
  const deps = {
    prepare: async (name) => {
      if (name === 'text') throw new Error()
      return { name, size: 1, type: 'image/jpeg' }
    },
    requestLinks: async (files) => ({ data: files.map((_, i) => ({ storage_path: `p${i}` })) }),
    send: async (_link, blob) => {
      sent.push(blob.name)
      return !refused.includes(blob.name)
    },
    update: (id, patch) => Object.assign((marks[id] ??= {}), patch),
  }
  return { deps, marks, sent }
}
const chosen = (...names) => names.map((name) => ({ id: name, file: name }))

describe('putting the photos of a report in storage', () => {
  it('marks the photo that did not upload, and keeps the ones that did', async () => {
    const { deps, marks } = storage({ refused: ['back'] })
    expect(await storePhotos(chosen('front', 'back'), deps)).toEqual({ failed: 1 })
    expect(marks.front.status).toBe('sent')
    expect(marks.back.status).toBe('failed')
  })

  it('marks a file that is not a picture, and still uploads the others', async () => {
    const { deps, marks, sent } = storage()
    expect(await storePhotos(chosen('front', 'text'), deps)).toEqual({ failed: 1 })
    expect(marks.text.status).toBe('unreadable')
    expect(sent).toEqual(['front'])
  })

  it('does not send a stored photo again, and keeps the order they were chosen in', async () => {
    const { deps, sent } = storage()
    const stored = { kind: 'photo', storage_path: 'kept' }
    const result = await storePhotos([...chosen('front'), { id: 'b', file: 'b', stored }], deps)
    expect(sent).toEqual(['front'])
    expect(result.files.map((file) => file.storage_path)).toEqual(['p0', 'kept'])
  })
})
