import { createHash } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { sendQueuedNotifications } from '../../src/services/notifications.js'
import {
  IDS,
  accounts,
  call,
  errorOf,
  putFile,
  sampleFile,
  signUpCustomer,
  staff,
  uploadInspectionFiles,
  withApi,
} from './api-client.js'
import {
  asCompany,
  asRenter,
  asRenterAs,
  companyHandover,
  companyPhotos,
  newBookingId,
  recorded,
  report,
  signature,
} from './inspections-helpers.js'

const db = withApi()

const inspect = (body, token = accounts.staff) =>
  call('POST', '/staff/inspections', { body, token })
const threeFiles = (bookingId) =>
  uploadInspectionFiles(bookingId, [
    { label: 'front' },
    { label: 'rear' },
    { kind: 'document', label: 'signed sheet', content_type: 'application/pdf' },
  ])

// A new booking with one uploaded photo: the starting point of most upload checks.
const uploadedFront = async () => {
  const bookingId = await newBookingId()
  const [file] = await uploadInspectionFiles(bookingId, [{ label: 'front' }])
  return { bookingId, file }
}

describe('inspection reports', () => {
  it('saves a report with its uploaded photos and documents against the booking', async () => {
    const bookingId = await newBookingId()
    const { status, body } = await inspect(report(bookingId, await threeFiles(bookingId)))
    const { rows } = await db.query('select vehicle_id from bookings where id = $1', [bookingId])
    expect(status).toBe(201)
    expect(body.data).toMatchObject({
      type: 'pickup',
      damage_noted: true,
      vehicle_id: rows[0].vehicle_id,
    })
    expect(body.data.files).toHaveLength(3)
  })

  it('does not expose where the files are stored', async () => {
    const bookingId = await newBookingId()
    const { body } = await inspect(report(bookingId, await threeFiles(bookingId)))
    expect(JSON.stringify(body.data)).not.toContain('storage_path')
  })

  it('lists the pickup and return reports for a booking', async () => {
    const bookingId = await newBookingId()
    await inspect(report(bookingId, []))
    await inspect(report(bookingId, [], { type: 'return' }))
    const { body } = await staff('GET', `/staff/bookings/${bookingId}/inspections`)
    expect(body.data.map((item) => item.type)).toEqual(['pickup', 'return'])
  })
})

describe('inspection file uploads', () => {
  it("gives links under the booking's own folder", async () => {
    const { bookingId, file } = await uploadedFront()
    expect(file.storage_path.startsWith(`inspections/${bookingId}/`)).toBe(true)
  })

  // Each case spoils the uploaded file in one way; the report must be refused whichever way it is.
  it.each([
    [
      'names a file that was never uploaded',
      (bookingId, file) => ({
        ...file,
        storage_path: `inspections/${bookingId}/never-uploaded.jpg`,
      }),
    ],
    [
      'declares a different size than was uploaded',
      (_bookingId, file) => ({ ...file, size_bytes: file.size_bytes + 1 }),
    ],
  ])('refuses a report that %s', async (_name, spoil) => {
    const { bookingId, file } = await uploadedFront()
    expect((await inspect(report(bookingId, [spoil(bookingId, file)]))).status).toBe(400)
  })

  it("refuses a file from another booking's folder", async () => {
    const [first, second] = [await newBookingId(), await newBookingId()]
    const files = await uploadInspectionFiles(first, [{ label: 'front' }])
    expect((await inspect(report(second, files))).status).toBe(400)
  })

  it('makes the storage refuse a file bigger than the one declared', async () => {
    const bookingId = await newBookingId()
    const { body } = await staff('POST', `/staff/bookings/${bookingId}/inspection-uploads`, {
      files: [{ content_type: 'image/jpeg', size_bytes: 100 }],
    })
    const [link] = body.data
    const bigger = {
      ...link,
      required_headers: { ...link.required_headers, 'Content-Length': '5000' },
    }
    expect(await putFile(bigger, sampleFile('image/jpeg', 5000))).toBe(403)
  })
})

describe('what an inspection file may be', () => {
  it.each([
    ['a photo that is a PDF', { kind: 'photo', content_type: 'application/pdf' }],
    ['a document that is an image', { kind: 'document', content_type: 'image/jpeg' }],
  ])('refuses %s', async (_name, file) => {
    const bookingId = await newBookingId()
    const { status } = await staff('POST', `/staff/bookings/${bookingId}/inspection-uploads`, {
      files: [{ ...file, size_bytes: 2048 }],
    })
    expect(status).toBe(400)
  })
})

describe('opening inspection files', () => {
  const savedFileId = async (bookingId) => {
    const files = await uploadInspectionFiles(bookingId, [{ label: 'front' }])
    const { body } = await inspect(report(bookingId, files))
    return body.data.files[0].id
  }
  const open = (id, token) => call('GET', `/inspection-files/${id}/url`, { token })

  it('gives staff and the customer who rented a link that shows the file', async () => {
    const id = await savedFileId(await newBookingId())
    for (const token of [accounts.staff, accounts.customer]) {
      const { status, body } = await open(id, token)
      const shown = await fetch(body.data.url)
      expect([status, shown.status, (await shown.arrayBuffer()).byteLength]).toEqual([
        200, 200, 2048,
      ])
    }
  })

  it("hides another customer's inspection files", async () => {
    const id = await savedFileId(await newBookingId())
    expect((await open(id, accounts.other)).status).toBe(404)
    expect((await open(IDS.UNKNOWN, accounts.customer)).status).toBe(404)
  })
})

describe('inspection report validation', () => {
  const synthetic = {
    kind: 'photo',
    storage_path: 'inspections/x/y.jpg',
    content_type: 'image/jpeg',
    size_bytes: 10,
  }
  it.each([
    ['a file over 10 MB', { files: [{ ...synthetic, size_bytes: 10485761 }] }],
    ['an unsupported file type', { files: [{ ...synthetic, content_type: 'image/gif' }] }],
    ['an invalid fuel level', { fuel_level: 'overflowing' }],
  ])('rejects %s', async (_name, overrides) => {
    expect((await inspect(report(await newBookingId(), [], overrides))).status).toBe(400)
  })

  it('returns not found for an unknown booking and forbids customers', async () => {
    const unknown = await inspect(report(IDS.UNKNOWN, []))
    const customer = await inspect(report(await newBookingId(), []), accounts.customer)
    expect([unknown.status, customer.status]).toEqual([404, 403])
  })
})

describe('a company handover is signed and sealed', () => {
  it('needs at least four photos', async () => {
    const setup = await companyHandover('API Inspect Photos')
    const body = report(setup.bookingId, await companyPhotos(setup, 3))
    expect(errorOf(await asCompany(setup.operator)('POST', '/inspections', body))[0]).toBe(400)
  }, 30_000)

  it('is sealed once both have signed, and the renter can fetch and check the copy', async () => {
    const { operator, id, sha } = await recorded('API Inspect Sealed')
    const first = await asCompany(operator)('POST', `/inspections/${id}/sign`, signature(sha))
    expect(first.body.data.sealed).toBeNull()
    const again = await asCompany(operator)('POST', `/inspections/${id}/sign`, signature(sha))
    expect(errorOf(again)).toEqual([409, 'CONFLICT'])
    const both = await asRenter('POST', `/inspections/${id}/sign`, signature(sha, 'Test Renter'))
    expect(both.body.data.signatures.map((entry) => entry.party)).toEqual(['operator', 'renter'])
    const { pdf_sha256: pdfSha } = both.body.data.sealed
    const link = (await asRenter('GET', `/inspections/${id}/report`)).body.data.url
    const pdf = Buffer.from(await (await fetch(link)).arrayBuffer())
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
    expect(createHash('sha256').update(pdf).digest('hex')).toBe(pdfSha)
    const check = await call('GET', `/verify/inspections/${pdfSha}`)
    expect(check.body.data).toMatchObject({ type: 'pickup' })
    expect((await call('GET', `/verify/inspections/${sha}`)).status).toBe(404)
    const { rows } = await db.query(
      "select payload from notifications where kind = 'inspection_report'",
    )
    expect(rows).toHaveLength(1)
    const send = vi.fn().mockResolvedValue(undefined)
    await sendQueuedNotifications({ send })
    const emailed = send.mock.calls.map(([email]) => email).find((email) => email.attachments)
    expect(emailed.attachments).toEqual([
      {
        name: 'inspection-report.pdf',
        mime_type: 'application/pdf',
        content: pdf.toString('base64'),
      },
    ])
    const listed = (await asRenter('GET', '/inspections')).body.data
    expect(listed[0]).toMatchObject({ id, signed_by: expect.arrayContaining(['renter']) })
  }, 40_000)
})

describe('the code emailed to a renter', () => {
  it('says why a code was not emailed, and lets it be sent again at once', async () => {
    const { operator, id } = await recorded('API Inspect Mail Down')
    vi.stubEnv('ZEPTOMAIL_TOKEN', 'test')
    vi.stubEnv('ZEPTOMAIL_FROM', 'no-reply@example.test')
    const realFetch = globalThis.fetch
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, options) =>
      String(url).includes('zeptomail')
        ? Promise.resolve(new Response('{}', { status: 401 }))
        : realFetch(url, options),
    )
    const send = () => asCompany(operator)('POST', `/inspections/${id}/renter-code`)
    expect(errorOf(await send())).toEqual([502, 'EMAIL_NOT_SENT'])
    expect(errorOf(await send())).toEqual([502, 'EMAIL_NOT_SENT'])
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  }, 30_000)
})

const readReport = async (operator, id) =>
  (await asCompany(operator)('GET', `/inspections/${id}`)).body.data

// The report again, with a new fuel reading, keeping the photos named.
const correction = (kept, files = []) => ({
  fuel_level: 'half',
  mileage_km: 12000,
  damage_noted: false,
  keep_file_ids: kept.map((file) => file.id),
  files,
})

describe('correcting a handover report', () => {
  it('replaces a photo and asks for the signature already given again', async () => {
    const { operator, bookingId, id, sha } = await recorded('API Inspect Correct')
    await asCompany(operator)('POST', `/inspections/${id}/sign`, signature(sha))
    const [dropped, ...kept] = (await readReport(operator, id)).files
    const [added] = await companyPhotos({ operator, bookingId }, 1)
    const path = `/inspections/${id}`
    const done = await asCompany(operator)('PATCH', path, correction(kept, [added]))
    expect(done.status).toBe(200)
    const after = await readReport(operator, id)
    expect(after).toMatchObject({ fuel_level: 'half', signatures: [] })
    expect(after.files).toHaveLength(4)
    expect(after.files.map((file) => file.id)).not.toContain(dropped.id)
    expect(after.report_sha256).not.toBe(sha)
  }, 40_000)

  it('keeps four photos, keeps others out, and stops once both have signed', async () => {
    const { operator, id, sha } = await recorded('API Inspect Locked')
    const { files } = await readReport(operator, id)
    const change = (kept, token = operator) =>
      asCompany(token)('PATCH', `/inspections/${id}`, correction(kept))
    expect(errorOf(await change(files.slice(1)))).toEqual([400, 'VALIDATION_FAILED'])
    const rival = await signUpCustomer('API Company Other')
    await call('POST', '/me/operator', {
      body: { business_name: 'API Other Cars' },
      token: rival.token,
    })
    expect((await change(files, rival.token)).status).toBe(404)
    await asCompany(operator)('POST', `/inspections/${id}/sign`, signature(sha))
    await asRenter('POST', `/inspections/${id}/sign`, signature(sha, 'Test Renter'))
    expect(errorOf(await change(files))).toEqual([409, 'INSPECTION_SIGNED'])
  }, 40_000)
})

describe('a handover signature is refused', () => {
  it('refuses a signature on a report that is not the one that was read', async () => {
    const { operator, id } = await recorded('API Inspect Changed')
    const stale = signature('0'.repeat(64))
    const refused = await asCompany(operator)('POST', `/inspections/${id}/sign`, stale)
    expect(errorOf(refused)).toEqual([400, 'VALIDATION_FAILED'])
  }, 30_000)

  it('refuses a renter who runs another company signing as the company', async () => {
    const { id, sha, bookingId } = await recorded('API Inspect Rival')
    const rival = await signUpCustomer('API Company Rival')
    await call('POST', '/me/operator', {
      body: { business_name: 'API Rival Cars' },
      token: rival.token,
    })
    await db.query(
      'update bookings set customer_id = (select id from profiles where email = $2) where id = $1',
      [bookingId, rival.email],
    )
    const forged = await asCompany(rival.token)('POST', `/inspections/${id}/sign`, signature(sha))
    expect(forged.status).toBe(404)
  }, 30_000)

  it('keeps other people out, and sends no code while email is not set up', async () => {
    const { operator, id, sha } = await recorded('API Inspect Private')
    expect((await asRenterAs(accounts.other)('GET', `/inspections/${id}`)).status).toBe(404)
    const other = await asRenterAs(accounts.other)(
      'POST',
      `/inspections/${id}/sign`,
      signature(sha),
    )
    expect(other.status).toBe(404)
    const code = await asCompany(operator)('POST', `/inspections/${id}/renter-code`)
    expect(errorOf(code)).toEqual([409, 'CONFLICT'])
    const typed = { ...signature(sha), code: '123456' }
    const guess = await asCompany(operator)('POST', `/inspections/${id}/renter-sign`, typed)
    expect(errorOf(guess)).toEqual([400, 'VALIDATION_FAILED'])
  }, 30_000)
})
