import { PDFDocument } from 'pdf-lib'
import { logger } from '../lib/logger.js'
import { assertUnchanged, readFile } from '../lib/storage.js'
import { unwrap } from '../lib/supabase.js'
import { PAGE, createWriter, embedFonts, embedPicture, paragraph, picture } from './pdf-writer.js'

// The company's copy of a signed agreement: the agreement, then the renter's ID and licence on pages of their own.
// It is made when asked for and never stored, so the copies exist only while the database allows them.

const TITLES = {
  agreement: 'Signed rental agreement',
  national_id: "Renter's identity document",
  driving_licence: "Renter's driving licence",
}

async function addPictureFile({ doc, fonts }, file) {
  const image = await embedPicture(doc, file.bytes, file.storage_path)
  const writer = createWriter(doc, fonts)
  paragraph(writer, TITLES[file.type], { size: 14, bold: true, after: 10 })
  picture(writer, image, {
    maxWidth: PAGE.width - PAGE.margin * 2,
    maxHeight: PAGE.height - PAGE.margin * 4,
  })
}

async function addPdfFile({ doc }, file) {
  const source = await PDFDocument.load(file.bytes)
  const pages = await doc.copyPages(source, source.getPageIndices())
  pages.forEach((page) => doc.addPage(page))
}

// One unreadable file (a locked PDF, say) must not hold back the rest; its page says where to find it.
async function addFile(pack, file) {
  const add = file.content_type === 'application/pdf' ? addPdfFile : addPictureFile
  try {
    await add(pack, file)
  } catch (error) {
    logger.warn('agreement_pack_file_left_out', { type: file.type, reason: error.message })
    const writer = createWriter(pack.doc, pack.fonts)
    paragraph(writer, TITLES[file.type], { size: 14, bold: true })
    paragraph(writer, 'This file could not be added here. Open it from the booking.')
  }
}

const fetchFile = async (file) => {
  await assertUnchanged(file.storage_path, file.file_etag)
  return { ...file, bytes: await readFile(file.storage_path) }
}

/** Whether the booking's agreement is signed, by whom, and whether the ID and licence go with the copy. */
export async function getCompanyAgreement({ db }, bookingId) {
  const [signed] = unwrap(await db.rpc('operator_agreement', { p_booking_id: bookingId }))
  return signed ?? null
}

/** The company's copy as one PDF. The database checks the booking is theirs and logs each ID file read. */
export async function getCompanyAgreementPdf({ db }, bookingId) {
  const rows = unwrap(await db.rpc('operator_agreement_files', { p_booking_id: bookingId }))
  const files = await Promise.all(rows.map(fetchFile))
  const doc = await PDFDocument.create()
  const pack = { doc, fonts: await embedFonts(doc) }
  for (const file of files) await addFile(pack, file)
  return doc.save()
}
