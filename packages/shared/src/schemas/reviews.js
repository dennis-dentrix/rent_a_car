import { z } from 'zod'

/** A renter's rating of a hire that has ended. */
export const createReviewSchema = z.strictObject({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
})

/** Staff hide a review that breaks the rules, or show it again. */
export const moderateReviewSchema = z.strictObject({ is_hidden: z.boolean() })
