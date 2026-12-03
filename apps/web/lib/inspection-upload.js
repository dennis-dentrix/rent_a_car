import {
  createInspectionAction,
  requestInspectionUploadsAction,
  updateInspectionAction,
} from '@/app/inspections/actions'
import { reencode } from '@/lib/image'
import { buildCorrection, buildReport, storePhotos, unshownFiles } from '@/lib/inspections'
import { sendToLink } from '@/lib/upload'

const LONGEST_SIDE = 1600

// A phone photo is far bigger than a report needs. Shrinking it here saves the renter's data and keeps the sealed
// PDF small enough to email.
const shrink = (file) => reencode(file, { longestSide: LONGEST_SIDE, quality: 0.82 })

/** `storePhotos` with this browser and this booking's links. `onSent` is told after each photo that arrives. */
export function uploadPhotos(photos, { bookingId, update, signal, onSent }) {
  const send = async (link, blob) => {
    const isSent = await sendToLink(link, blob, { signal })
    if (isSent) onSent?.()
    return isSent
  }
  const requestLinks = (files) => requestInspectionUploadsAction(bookingId, files)
  return storePhotos(photos, { prepare: shrink, requestLinks, send, update, signal })
}

function saveReport(formData, files, { bookingId, type, report }) {
  if (!report) return createInspectionAction(buildReport(formData, { bookingId, type, files }))
  const correction = buildCorrection(formData, [...files, ...unshownFiles(report)])
  return updateInspectionAction(report.id, bookingId, correction)
}

/**
 * Uploads the photos not yet stored (aborting `signal` stops them), then saves the report, or the correction to
 * `report` when one is given. Resolves to { id }, { failed } with how many photos are missing, or { message } with
 * the server's own reason.
 */
export async function submitInspection(formData, options) {
  const { photos, onStage } = options
  const total = photos.filter((photo) => !photo.stored).length
  let done = 0
  onStage('preparing')
  const onSent = () => onStage('uploading', ++done, total)
  const result = await uploadPhotos(photos, { ...options, onSent })
  if (!result.files) return result
  onStage('saving')
  const saved = await saveReport(formData, result.files, options)
  return saved.error ? { message: saved.error } : { id: saved.data.id }
}
