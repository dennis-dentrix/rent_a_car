import { INSPECTION_CHECKS } from '@carvo/shared'
import { copy } from '@/copy/en'

const text = copy.inspections

/** Where a report stands: sealed, or waiting for the company's or the renter's signature. */
export function reportStatus({ signed_by: signed, sealed_at: sealedAt }) {
  if (sealedAt) return { key: 'sealed', tone: 'success', label: text.status.sealed }
  const key = signed.includes('operator') ? 'renter' : 'company'
  return { key, tone: 'warning', label: text.status[key] }
}

// What the form says about the car, the same for a new report and a corrected one.
function findings(formData) {
  const notes = String(formData.get('condition_notes') ?? '').trim()
  return {
    fuel_level: formData.get('fuel_level'),
    mileage_km: Number(formData.get('mileage_km')),
    ...(notes && { condition_notes: notes }),
    damage_noted: formData.has('damage_noted'),
    checklist: Object.fromEntries(
      INSPECTION_CHECKS.map((check) => [check, formData.get(`check_${check}`)]),
    ),
  }
}

/** The report the API takes, from what the form holds and the photos already uploaded. */
export function buildReport(formData, { bookingId, type, files }) {
  return { booking_id: bookingId, type, ...findings(formData), files }
}

/** The correction the API takes: earlier files that stay are named by id (`keptId`), new ones are sent whole. */
export function buildCorrection(formData, files) {
  return {
    ...findings(formData),
    keep_file_ids: files.flatMap((file) => file.keptId ?? []),
    files: files.filter((file) => !file.keptId),
  }
}

/** A report can be corrected until both sides have signed it. */
export const canCorrect = ({ signatures }) => signatures.length < 2

const isPicture = (file) => file.content_type.startsWith('image/')

/** A saved report's photos as the form holds them: already stored, so they are not uploaded again. */
export const savedPhotos = (report) =>
  report.files
    .filter(isPicture)
    .map(({ id, url }) => ({ id, url, status: 'ready', stored: { keptId: id } }))

/** The saved files the form does not show, which a correction keeps as they are. */
export const unshownFiles = (report) =>
  report.files.filter((file) => !isPicture(file)).map(({ id }) => ({ keptId: id }))

/** The size a photo is shrunk to: its longer side at most `limit` pixels, in the same shape. */
export function fitWithin({ width, height }, limit) {
  const scale = Math.min(1, limit / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

const declare = (blob) => ({ kind: 'photo', content_type: blob.type, size_bytes: blob.size })

async function prepareAll(photos, { prepare, update }) {
  const prepared = await Promise.all(
    photos.map(async (photo) => {
      const blob = await prepare(photo.file).catch(() => null)
      if (!blob) update(photo.id, { status: 'unreadable' })
      return blob && { photo, blob }
    }),
  )
  // The biggest photos start first, since they take longest.
  return prepared.filter(Boolean).sort((a, b) => b.blob.size - a.blob.size)
}

// A send the person stopped is not a failure: the photo goes back to waiting.
async function sendOne({ photo, blob }, link, { send, update, signal }) {
  update(photo.id, { status: 'uploading' })
  if (!(await send(link, blob))) {
    update(photo.id, { status: signal?.aborted ? 'ready' : 'failed' })
    return null
  }
  const stored = { ...declare(blob), storage_path: link.storage_path }
  update(photo.id, { status: 'sent', stored })
  return [photo.id, stored]
}

/**
 * Uploads each photo not yet in storage. One that fails is marked and the rest carry on, so only that one has to be
 * sent again. Resolves to { files } in the order chosen, { failed } with how many are missing, or { message } with the
 * server's reason. `prepare(file)` shrinks one, `requestLinks` and `send(link, blob)` upload, `update` marks one.
 */
export async function storePhotos(photos, deps) {
  const waiting = photos.filter((photo) => !photo.stored)
  const ready = await prepareAll(waiting, deps)
  let sent = []
  if (ready.length) {
    const links = await deps.requestLinks(ready.map(({ blob }) => declare(blob)))
    if (links.error) return { message: links.error }
    sent = await Promise.all(ready.map((entry, i) => sendOne(entry, links.data[i], deps)))
  }
  const stored = new Map(sent.filter(Boolean))
  const files = photos.map((photo) => photo.stored ?? stored.get(photo.id))
  const failed = files.filter((file) => !file).length
  return failed ? { failed } : { files }
}
