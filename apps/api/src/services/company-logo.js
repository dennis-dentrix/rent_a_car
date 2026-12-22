import { randomUUID } from 'node:crypto'
import { fieldError } from '../lib/errors.js'
import {
  companyLogoKey,
  createUploadUrl,
  publishPicture,
  removeStoredFiles,
} from '../lib/storage.js'
import { COMPANY_COLUMNS } from './operator-console.js'
import { findOne, updateOne } from './records.js'

/** A signed link to send the company's logo to. The file goes straight to the public bucket. */
export async function createLogoUpload(
  operatorId,
  { content_type: contentType, size_bytes: size },
) {
  const key = companyLogoKey(operatorId, randomUUID(), contentType)
  return { storage_path: key, ...(await createUploadUrl({ key, contentType, sizeBytes: size })) }
}

// Saves the new path (or none), then deletes the file it replaced, so a failed save never loses the working logo.
async function replaceLogo(db, operatorId, nextPath) {
  const { logo_path: oldPath } = await findOne(db, {
    table: 'operators',
    columns: 'id, logo_path',
    id: operatorId,
  })
  const company = await updateOne(db, {
    table: 'operators',
    columns: COMPANY_COLUMNS,
    id: operatorId,
    values: {
      logo_path: nextPath,
    },
  })
  if (oldPath) await removeStoredFiles([oldPath])
  return company
}

/** Makes an uploaded file the company's logo, after checking it is what it claims. */
export async function setLogo({ db }, operatorId, input) {
  if (!input.storage_path.startsWith(`logos/${operatorId}/`)) {
    throw fieldError(
      'storage_path',
      'That file is not your company’s. Request an upload link first.',
    )
  }
  const path = await publishPicture(input.storage_path, {
    sizeBytes: input.size_bytes,
    contentType: input.content_type,
    purpose: 'company_logo',
  })
  return replaceLogo(db, operatorId, path)
}

/** Takes the logo away, and deletes its file. */
export const removeLogo = ({ db }, operatorId) => replaceLogo(db, operatorId, null)
