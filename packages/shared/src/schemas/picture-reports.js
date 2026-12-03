import { z } from 'zod'
import { PICTURE_REPORT_REASONS, REPORTABLE_PICTURE_PATH } from '../constants.js'

// A visitor's report of a public picture, and an admin's decision on it.

export const reportPictureSchema = z.strictObject({
  path: z.string().max(200).regex(REPORTABLE_PICTURE_PATH, 'That picture cannot be reported.'),
  reason: z.enum(PICTURE_REPORT_REASONS),
  details: z.string().trim().max(500).optional(),
})

export const decidePictureReportSchema = z.strictObject({ remove: z.boolean() })
