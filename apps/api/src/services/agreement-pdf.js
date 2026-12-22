import { PDFDocument, rgb } from 'pdf-lib'
import { brand, formatMoney } from '@fika/shared'
import { logger } from '../lib/logger.js'
import { readFile } from '../lib/storage.js'
import { when } from './agreement-terms.js'
import {
  PAGE,
  hexToRgb,
  createWriter,
  GREY,
  ensure,
  picture,
  embedPicture,
  space,
  paragraph,
  row,
  embedFonts,
} from './pdf-writer.js'

// The agreement as a PDF: the booking details, the numbered terms, and a signature block. Unsigned, the block has
// blank lines so the same PDF can be printed and signed at the office. Signed, it shows who signed, when, and the
// agreement's fingerprint. The exact name the customer typed is kept in the signature record.

function signatureLine(writer, width) {
  ensure(writer, 30)
  writer.y -= 24
  const start = { x: PAGE.margin, y: writer.y }
  writer.page.drawLine({ start, end: { x: PAGE.margin + width, y: writer.y }, thickness: 0.6 })
}

// The company's own heading: logo, name, and the details that identify it. A platform car carries the brand.
function writeLetterhead(writer, { lessor, company }, logo) {
  if (logo) picture(writer, logo, { maxWidth: 160, maxHeight: 56 })
  const color = hexToRgb(brand.accent)
  paragraph(writer, company ? lessor : brand.name, { size: 14, bold: true, after: 2, color })
  const lines = company && [
    [
      company.registration_number && `Registration no. ${company.registration_number}`,
      company.kra_pin && `KRA PIN ${company.kra_pin}`,
    ],
    [company.address],
    [company.phone, company.email],
  ]
  for (const parts of lines || []) {
    const text = parts.filter(Boolean).join('   ')
    if (text) paragraph(writer, text, { size: 9, after: 1, color: GREY })
  }
  space(writer, 8)
}

function writeBooking(writer, { facts }) {
  const { booking, customer, vehicle } = facts
  paragraph(writer, 'Vehicle Rental Agreement', { size: 20, bold: true, after: 10 })
  row(writer, 'Booking', booking.reference)
  row(writer, 'Rental company', facts.lessor)
  row(
    writer,
    'Renter',
    `${customer.full_name} (${customer.email}, ${customer.phone ?? 'no phone given'})`,
  )
  row(writer, 'Vehicle', `${vehicle.description}, ${vehicle.registration} (${vehicle.class_name})`)
  row(writer, 'Hire starts', when(booking.start_at))
  row(writer, 'Hire ends', when(booking.end_at))
  row(writer, 'Handover', booking.pickup_place)
  row(writer, 'Total', formatMoney(booking.total_kes, 'KES'))
  if (booking.deposit_kes > 0) {
    row(writer, 'Refundable deposit', formatMoney(booking.deposit_kes, 'KES'))
  }
  space(writer, 12)
}

function writeClauses(writer, { clauses }) {
  for (const clause of clauses) {
    // Keep a heading with the start of its text instead of leaving it alone at the foot of a page.
    ensure(writer, 70)
    paragraph(writer, `${clause.number}. ${clause.title}`, { bold: true, after: 2, size: 11 })
    paragraph(writer, clause.text, { after: 9 })
  }
}

function writeSigned(writer, { name, signedAt, image }) {
  paragraph(writer, `Signed electronically by ${name}`, { bold: true, after: 2 })
  paragraph(writer, `On ${when(signedAt)} (Nairobi time)`, { after: 6 })
  if (image) picture(writer, image, { maxWidth: 180, maxHeight: 60 })
}

function writeRenterBlock(writer, signature) {
  if (signature) return writeSigned(writer, signature)
  paragraph(writer, 'Renter (print name and sign)', { size: 9 })
  signatureLine(writer, 260)
  paragraph(writer, 'Date', { size: 9, after: 0 })
  signatureLine(writer, 120)
}

function writeCompanyBlock(writer, lessor, signature) {
  paragraph(writer, `For ${lessor}`, { bold: true, after: 2 })
  if (signature) return writeSigned(writer, signature)
  paragraph(writer, 'Print name and sign', { size: 9 })
  signatureLine(writer, 260)
}

function writeSignature(writer, terms, { renter, company }) {
  space(writer, 6)
  paragraph(writer, 'Signature', { size: 12, bold: true, after: 4 })
  writeRenterBlock(writer, renter)
  space(writer, 6)
  writeCompanyBlock(writer, terms.facts.lessor, company)
  if (!renter) return
  paragraph(
    writer,
    `Agreement version ${terms.version}. Fingerprint (SHA-256): ${terms.sha256.slice(0, 32)}`,
    { size: 8, color: rgb(0.4, 0.4, 0.4) },
  )
}

function addFooters(doc, reference, font) {
  const pages = doc.getPages()
  pages.forEach((page, index) => {
    page.drawText(`${reference}   Page ${index + 1} of ${pages.length}`, {
      x: PAGE.margin,
      y: 28,
      size: 8,
      font,
      color: rgb(0.5, 0.5, 0.5),
    })
  })
}

// A logo that cannot be read or printed is left off: the agreement is made either way.
async function embedLogo(doc, path) {
  if (!path) return null
  try {
    return await embedPicture(doc, await readFile(path), path)
  } catch (error) {
    logger.warn('agreement_logo_left_off', { reason: error.message })
    return null
  }
}

// A drawing that cannot be read is left off: the typed name and date are the signature.
async function companyBlock(doc, signature) {
  if (!signature) return null
  const { signed_name: name, signed_at: signedAt, drawing } = signature
  const image = drawing && (await doc.embedPng(Buffer.from(drawing, 'base64')).catch(() => null))
  return { name, signedAt, image }
}

/**
 * Build the agreement PDF, with the company's standing signature when it has given one. `signature` is the renter's:
 * omitted for the copy to read or print, and `{ name, signedAt, pngBytes? }` for the signed copy. Returns the PDF
 * as bytes.
 */
export async function renderAgreementPdf(terms, signature) {
  const doc = await PDFDocument.create()
  const fonts = await embedFonts(doc)
  const image = signature?.pngBytes ? await doc.embedPng(signature.pngBytes) : null
  const writer = createWriter(doc, fonts)
  writeLetterhead(writer, terms.facts, await embedLogo(doc, terms.facts.company?.logo_path))
  writeBooking(writer, terms)
  writeClauses(writer, terms)
  writeSignature(writer, terms, {
    renter: signature && { ...signature, image },
    company: await companyBlock(doc, terms.companySignature),
  })
  addFooters(doc, terms.facts.booking.reference, fonts.regular)
  return doc.save()
}
