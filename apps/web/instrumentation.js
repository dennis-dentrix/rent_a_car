import { logger } from '@carvo/shared/logger'

/**
 * Every page or action that fails on the server is written to the logs. `digest` is the reference the error screen
 * shows the visitor, so a report can be matched to its cause. Query strings are left out.
 */
export function onRequestError(error, request) {
  logger.error('page_error', {
    digest: error?.digest,
    method: request.method,
    path: request.path.split('?')[0],
    message: error?.message,
  })
}
