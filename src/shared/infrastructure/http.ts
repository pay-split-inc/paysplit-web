import createClient from 'openapi-fetch'
import { AppError } from '@/shared/errors/app-error'
import type { components, paths } from './schema.gen'

type ErrorBody = components['schemas']['Error']

// Kept in memory only, so other scripts on the page can't find it in storage. A reload
// gets a new one from the refresh cookie.
let accessToken: string | null = null
let renew: (() => Promise<boolean>) | null = null
let renewing: Promise<boolean> | null = null

/** Who the API's calls are made for. `null` after logging out. */
export function setAccessToken(token: string | null) {
  accessToken = token
}

/** How to get a new access token when the old one has expired. `false`: the session is over. */
export function onExpiredToken(getNew: () => Promise<boolean>) {
  renew = getNew
}

/** Several calls can expire at once; they share one renewal. */
function renewOnce() {
  renewing ??= (renew?.() ?? Promise.resolve(false)).finally(() => {
    renewing = null
  })
  return renewing
}

/** Calls the API. Paths, inputs and answers are typed from the API's OpenAPI file. */
export const api = createClient<paths>({
  baseUrl: `${window.location.origin}/api`,
  fetch: async (request) => {
    const retry = request.clone()
    // Looked up per call, so tests can replace it.
    const response = await globalThis.fetch(request)
    const signedIn = request.headers.has('authorization')
    if (response.status !== 401 || !signedIn) return response

    if (!(await renewOnce()) || !accessToken) return response
    retry.headers.set('authorization', `Bearer ${accessToken}`)
    return globalThis.fetch(retry)
  },
})

api.use({
  onRequest({ request }) {
    if (accessToken) request.headers.set('authorization', `Bearer ${accessToken}`)
    return request
  },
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
    const { code, message, fields } = result.error.error
    throw new AppError(code, message, fields ?? [])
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
