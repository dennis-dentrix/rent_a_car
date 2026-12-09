import { beforeEach, describe, expect, it } from 'vitest'
import {
  IDS,
  asCustomer,
  accounts,
  bookNewQuote,
  call,
  changeStatus,
  reviewDocument,
  putFile,
  sampleFile,
  staff,
  uploadDocument,
  withApi,
} from './api-client.js'

const db = withApi()

const declare = (overrides = {}) => ({
  type: 'national_id',
  content_type: 'application/pdf',
  size_bytes: 2048,
  ...overrides,
})
const staffId = async () =>
  (await db.query("select id from profiles where email = 'staff@example.test'")).rows[0].id

describe('a customer uploads a document', () => {
  it('gets a signed link and never the storage path', async () => {
    const { status, body } = await asCustomer('POST', '/documents', declare())
    expect(status).toBe(201)
    expect(body.data).toMatchObject({ type: 'national_id', status: 'uploaded', expires_in: 600 })
    expect(body.data.upload_url).toContain('X-Amz-Signature')
    expect(JSON.stringify(body.data)).not.toContain('storage_path')
  })

  it('confirms the document once the file has arrived', async () => {
    const { completed } = await uploadDocument(accounts.customer)
    expect(completed.status).toBe(200)
    expect(completed.body.data.file_confirmed_at).toEqual(expect.any(String))
  })

  it('refuses to confirm a document whose file was never uploaded', async () => {
    const created = await asCustomer('POST', '/documents', declare())
    const { status } = await asCustomer('POST', `/documents/${created.body.data.id}/complete`)
    expect(status).toBe(400)
  })

  it('keeps every file waiting for review, and replaces only a refused one', async () => {
    const statusOf = async ({ id }) =>
      (await db.query('select status from documents where id = $1', [id])).rows[0].status
    const front = await uploadDocument(accounts.customer)
    const back = await uploadDocument(accounts.customer)
    expect([await statusOf(front), await statusOf(back)]).toEqual(['uploaded', 'uploaded'])
    await db.query(
      "update documents set status = 'rejected', rejection_reason = 'Blurred' where id = $1",
      [front.id],
    )
    await uploadDocument(accounts.customer)
    expect([await statusOf(front), await statusOf(back)]).toEqual(['replaced', 'uploaded'])
  })
})

describe('what a customer may upload', () => {
  it.each([
    ['an agreement, which staff add', declare({ type: 'agreement' })],
    ['a file type that is not allowed', declare({ content_type: 'image/gif' })],
    ['a file over 10 MB', declare({ size_bytes: 10485761 })],
    ['an empty file', declare({ size_bytes: 0 })],
  ])('rejects %s', async (_name, body) => {
    expect((await asCustomer('POST', '/documents', body)).status).toBe(400)
  })

  it.each([
    ['another customer', () => accounts.other],
    ['someone who can see it but does not own it', () => accounts.staff],
  ])('refuses a booking attached by %s', async (_name, token) => {
    const { id } = (await bookNewQuote()).body.data
    const body = declare({ booking_id: id })
    expect((await asCustomer('POST', '/documents', body, token())).status).toBe(404)
  })
})

describe('a file must be what it says it is', () => {
  const confirm = async (bytes, declared = declare()) => {
    const created = await asCustomer('POST', '/documents', declared)
    await putFile(created.body.data, bytes)
    return asCustomer('POST', `/documents/${created.body.data.id}/complete`)
  }

  it.each([
    ['plain text declared as a PDF', Buffer.alloc(2048, 'a')],
    ['a web page declared as a PDF', Buffer.concat([Buffer.from('<html>'), Buffer.alloc(2042)])],
    ['a PNG declared as a PDF', sampleFile('image/png')],
  ])('refuses %s', async (_name, bytes) => {
    expect((await confirm(bytes)).status).toBe(400)
  })

  it('accepts a real image where an image is declared', async () => {
    const declared = declare({ content_type: 'image/jpeg' })
    expect((await confirm(sampleFile('image/jpeg'), declared)).status).toBe(200)
  })

  it('stops opening a file that was replaced after it was checked', async () => {
    const created = await asCustomer('POST', '/documents', declare())
    const link = created.body.data
    await putFile(link, sampleFile('application/pdf', 2048, 'a'))
    await asCustomer('POST', `/documents/${link.id}/complete`)
    expect((await asCustomer('GET', `/documents/${link.id}/url`)).status).toBe(200)
    await putFile(link, sampleFile('application/pdf', 2048, 'b'))
    expect((await asCustomer('GET', `/documents/${link.id}/url`)).status).toBe(404)
    // Confirming again must not accept the swapped file.
    await asCustomer('POST', `/documents/${link.id}/complete`)
    expect((await asCustomer('GET', `/documents/${link.id}/url`)).status).toBe(404)
  })
})

describe('a customer opens their documents', () => {
  it('lists only their own', async () => {
    await uploadDocument(accounts.customer)
    expect((await asCustomer('GET', '/documents')).body.data).toHaveLength(1)
    expect(
      (await asCustomer('GET', '/documents', undefined, accounts.other)).body.data,
    ).toHaveLength(0)
  })

  it('opens their own file with a link that expires, and no one else can', async () => {
    const { id } = await uploadDocument(accounts.customer)
    const { status, body } = await asCustomer('GET', `/documents/${id}/url`)
    const shown = await fetch(body.data.url)
    expect([status, (await shown.arrayBuffer()).byteLength]).toEqual([200, 2048])
    expect(
      (await asCustomer('GET', `/documents/${id}/url`, undefined, accounts.other)).status,
    ).toBe(404)
  })

  it('has no link for a document whose file has not arrived', async () => {
    const created = await asCustomer('POST', '/documents', declare())
    expect((await asCustomer('GET', `/documents/${created.body.data.id}/url`)).status).toBe(400)
  })
})

describe('staff review documents', () => {
  // The platform checks documents only for a booking no company runs.
  beforeEach(() => bookNewQuote())

  it('shows the queue with only documents whose file arrived, and who owns them', async () => {
    await asCustomer('POST', '/documents', declare())
    const { id } = await uploadDocument(accounts.customer, { type: 'driving_licence' })
    const { body } = await staff('GET', '/staff/documents')
    expect(body.data.map((item) => item.id)).toEqual([id])
    expect(body.data[0].owner.full_name).toBe('Test Customer')
  })

  it('records who verified a document and when', async () => {
    const { id } = await uploadDocument(accounts.customer)
    const { body } = await reviewDocument(id, { status: 'verified' })
    const { rows } = await db.query(
      'select reviewed_by, reviewed_at from documents where id = $1',
      [id],
    )
    expect([body.data.status, rows[0].reviewed_by, rows[0].reviewed_at === null]).toEqual([
      'verified',
      await staffId(),
      false,
    ])
  })
})

describe('staff accept or reject documents', () => {
  beforeEach(() => bookNewQuote())

  it('needs a reason to reject, and the customer then sees it', async () => {
    const { id } = await uploadDocument(accounts.customer)
    expect((await reviewDocument(id, { status: 'rejected' })).status).toBe(400)
    await reviewDocument(id, {
      status: 'rejected',
      rejection_reason: 'The photo is blurred',
    })
    const { body } = await asCustomer('GET', '/documents')
    expect(body.data[0]).toMatchObject({
      status: 'rejected',
      rejection_reason: 'The photo is blurred',
    })
  })

  it('reviews a document once, and only for staff', async () => {
    const { id } = await uploadDocument(accounts.customer)
    await reviewDocument(id, { status: 'verified' })
    expect(
      (
        await reviewDocument(id, {
          status: 'rejected',
          rejection_reason: 'Changed my mind',
        })
      ).status,
    ).toBe(400)
    expect((await call('GET', '/staff/documents', { token: accounts.customer })).status).toBe(403)
  })
})

describe('staff open an identity document', () => {
  beforeEach(() => bookNewQuote())

  it('must give a reason, and the reading is logged with it', async () => {
    const { id } = await uploadDocument(accounts.customer)
    expect((await staff('GET', `/staff/documents/${id}/url`)).status).toBe(400)
    const { status, body } = await staff(
      'GET',
      `/staff/documents/${id}/url?reason=Verifying%20before%20pickup`,
    )
    const log = await db.query(
      'select accessed_by, reason from document_access_log where document_id = $1',
      [id],
    )
    expect([status, body.data.url.length > 0, log.rows]).toEqual([
      200,
      true,
      [{ accessed_by: await staffId(), reason: 'Verifying before pickup' }],
    ])
  })

  it('has no document to open for an unknown id', async () => {
    expect((await staff('GET', `/staff/documents/${IDS.UNKNOWN}/url?reason=Checking`)).status).toBe(
      404,
    )
  })
})

describe('from upload to a booking that is ready', () => {
  it('needs the ID, licence, and agreement uploaded and verified', async () => {
    const { id: booking } = (await bookNewQuote()).body.data
    const documents = [
      await uploadDocument(accounts.customer, { type: 'national_id' }),
      await uploadDocument(accounts.customer, { type: 'driving_licence' }),
      await uploadDocument(accounts.staff, {
        path: `/staff/bookings/${booking}/documents`,
        type: 'agreement',
      }),
    ]
    await changeStatus(booking, 'confirmed', 'Deposit received')
    expect((await changeStatus(booking, 'ready')).body.error.code).toBe('DOCUMENTS_NOT_VERIFIED')
    for (const { id } of documents) await reviewDocument(id, { status: 'verified' })
    const ready = await changeStatus(booking, 'ready')
    expect([ready.status, ready.body.data.status]).toEqual([200, 'ready'])
  })
})
