import { api, unwrap } from '@/shared/infrastructure/http'

/** Succeeds when the API and its database are up, and throws an `AppError` otherwise. */
export function checkHealth() {
  return unwrap(api.GET('/healthz'))
}
