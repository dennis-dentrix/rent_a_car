import { randomUUID } from 'node:crypto'
import { ZodError } from 'zod'
import { AppError, toErrorBody } from '../lib/errors.js'
import { logger } from '../lib/logger.js'

/**
 * Wrap a handler so it sends the API envelope.
 * The handler returns { data, meta?, status? } or throws; errors reach `errorHandler`.
 */
export const handle = (handler) => async (req, res) => {
  const { data, meta = { next_cursor: null }, status = 200 } = await handler(req)
  res.status(status).json({ data, meta })
}

export const notFoundHandler = () => {
  throw new AppError('NOT_FOUND')
}

const fieldDetails = (error) =>
  Object.fromEntries(error.issues.map((issue) => [issue.path.join('.') || '_', issue.message]))

function toAppError(error, context) {
  if (error instanceof AppError) return error
  if (error instanceof ZodError) {
    return new AppError('VALIDATION_FAILED', { details: fieldDetails(error) })
  }
  if (error?.type === 'entity.parse.failed' || error?.type === 'entity.too.large') {
    return new AppError('VALIDATION_FAILED', { message: 'The request body must be valid JSON.' })
  }
  logger.error('unhandled_error', { ...context, message: error?.message, stack: error?.stack })
  return new AppError('INTERNAL_ERROR')
}

// Express recognises an error handler by its four parameters.
// eslint-disable-next-line max-params -- Express fixes this signature.
export const errorHandler = (error, req, res, _next) => {
  // Cloudflare's own id for the request where there is one, so its logs and ours agree.
  const requestId = req.headers['cf-ray'] ?? randomUUID()
  const context = { requestId, method: req.method, path: req.path }
  const appError = toAppError(error, context)
  if (appError.status >= 500) logger.error('request_failed', { ...context, code: appError.code })
  res.removeHeader('Cache-Control') // an error is never kept by the edge, even on a cached route
  res.status(appError.status).json(toErrorBody(appError, requestId))
}
