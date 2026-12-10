import createClient from 'openapi-fetch'
import { AppError } from '@/shared/errors/app-error'
import type { components, paths } from './schema.gen'

type ErrorBody = components['schemas']['Error']

/** Calls the API. Paths, inputs and answers are typed from the API's OpenAPI file. */
export const api = createClient<paths>({
  baseUrl: `${window.location.origin}/api`,
  fetch: (request) => globalThis.fetch(request), // looked up per call, so tests can replace it
})

/** Gives back the data, or throws an `AppError`, which is how TanStack Query learns of failures. */
export async function unwrap<T>(
  call: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const result = await call.catch(() => {
    throw unreachable()
  })

  if (result.response.ok) return result.data as T
  if (isErrorBody(result.error)) {
    throw new AppError(result.error.error.code, result.error.error.message)
  }
  throw unreachable()
}

function unreachable() {
  return new AppError('unreachable', "PaySplit can't be reached right now. Try again shortly.")
}

function isErrorBody(value: unknown): value is ErrorBody {
  const error = (value as Partial<ErrorBody> | null | undefined)?.error
  return typeof error?.code === 'string' && typeof error.message === 'string'
}
