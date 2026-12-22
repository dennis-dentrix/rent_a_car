import { PDFDocument } from 'pdf-lib'
import { AppError, fieldError } from '../lib/errors.js'
import { unwrap } from '../lib/supabase.js'
import { loadWordingFacts, standingSignature } from './agreement-facts.js'
import { AGREEMENT_VERSION, standardWording } from './agreement-terms.js'
import { decodeSignatureImage } from './agreements.js'

// A rental company signs the agreement wording once. That signature then goes on every agreement a renter signs,
// until the wording changes and the company signs again.

/** The wording to read, and the company's signature of it when it has given one. */
export async function getCompanySignature({ db, operatorId }) {
  const [facts, signature] = await Promise.all([
    loadWordingFacts(operatorId),
    standingSignature(db, operatorId, 'signed_name, signed_at'),
  ])
  return { ...standardWording(facts), signature }
}

// A drawing that cannot be printed is refused now, not left to fail on a renter's agreement.
async function assertPrintable(base64) {
  const bytes = decodeSignatureImage(base64)
  if (!bytes) return
  const doc = await PDFDocument.create()
  await doc.embedPng(bytes).catch(() => {
    throw fieldError('signature_image', 'That signature image could not be read.')
  })
}

/** `signed` is what was typed and drawn, the wording version read, and where it came from. */
export async function signCompanyAgreement(auth, signed) {
  if (signed.terms_version !== AGREEMENT_VERSION) {
    const message = 'The agreement has changed since you read it. Read it again, then sign.'
    throw new AppError('CONFLICT', { message })
  }
  await assertPrintable(signed.signature_image)
  unwrap(
    await auth.db.from('operator_signatures').insert({
      operator_id: auth.operatorId,
      signer_id: auth.user.id,
      signed_name: signed.signed_name,
      terms_version: signed.terms_version,
      drawing: signed.signature_image ?? null,
      ip_address: signed.ip ?? null,
      user_agent: signed.userAgent?.slice(0, 300) ?? null,
    }),
  )
  return getCompanySignature(auth)
}
