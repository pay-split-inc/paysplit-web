import { AppError } from '@/shared/errors/app-error'
import { api, onExpiredToken, setAccessToken, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type NewAccount = components['schemas']['SignUp']
export type Credentials = components['schemas']['LogIn']
export type Me = components['schemas']['Me']

export function signUp(account: NewAccount) {
  return unwrap(api.POST('/v1/auth/sign-up', { body: account }))
}

export function verifyEmail(credentials: Credentials, code: string) {
  return unwrap(api.POST('/v1/auth/verify-email', { body: { ...credentials, code } }))
}

export function resendCode(email: string) {
  return unwrap(api.POST('/v1/auth/resend-code', { body: { email } }))
}

/** Emails a code, if the address has an account. The answer is the same either way. */
export function forgotPassword(email: string) {
  return unwrap(api.POST('/v1/auth/forgot-password', { body: { email } }))
}

export function resetPassword(email: string, code: string, password: string) {
  return unwrap(api.POST('/v1/auth/reset-password', { body: { email, code, password } }))
}

/** The browser also gets the refresh cookie, which scripts can't read. */
export async function logIn(credentials: Credentials) {
  const bearer = await unwrap(api.POST('/v1/auth/login', { body: credentials }))
  setAccessToken(bearer.access_token)
}

/** Picks up the session the refresh cookie belongs to. `false` if there isn't one. */
export async function resume(): Promise<boolean> {
  try {
    const bearer = await unwrap(api.POST('/v1/auth/refresh'))
    setAccessToken(bearer.access_token)
    return true
  } catch (error) {
    if (error instanceof AppError && error.code === 'unauthenticated') {
      setAccessToken(null)
      return false
    }
    throw error
  }
}

export async function logOut() {
  try {
    await unwrap(api.POST('/v1/auth/logout'))
  } finally {
    setAccessToken(null)
  }
}

export function getMe(): Promise<Me> {
  return unwrap(api.GET('/v1/me'))
}

onExpiredToken(() => resume().catch(() => false))

export type Contact = components['schemas']['Contact']

export function setContact(contact: Contact): Promise<Me> {
  return unwrap(api.PUT('/v1/me/profile', { body: contact }))
}
