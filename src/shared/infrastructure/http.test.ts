import { afterEach, expect, test, vi } from 'vitest'
import { fakeApi } from '@/shared/testing/render-routes'
import { api, onExpiredToken, setAccessToken, unwrap } from './http'

afterEach(() => {
  vi.unstubAllGlobals()
  setAccessToken(null)
  onExpiredToken(async () => false)
})

const expired = [401, { error: { code: 'unauthenticated', message: 'Sign in first.' } }] as [number, unknown]
const me = { id: '1', email: 'a@x.com', first_name: 'A', last_name: 'B', country: null, phone: null }

test('an expired token is renewed once, and the call is made again', async () => {
  const sent = fakeApi({ 'GET /v1/me': [expired, [200, me]] })
  setAccessToken('old')
  const renew = vi.fn(async () => {
    setAccessToken('new')
    return true
  })
  onExpiredToken(renew)

  expect(await unwrap(api.GET('/v1/me'))).toEqual(me)
  expect(sent.map((call) => call.authorization)).toEqual(['Bearer old', 'Bearer new'])
  expect(renew).toHaveBeenCalledTimes(1)
})

test('when the session is over, the first answer stands', async () => {
  fakeApi({ 'GET /v1/me': [expired] })
  setAccessToken('old')
  onExpiredToken(async () => false)
  await expect(unwrap(api.GET('/v1/me'))).rejects.toMatchObject({ code: 'unauthenticated' })
})

test("someone who isn't logged in isn't renewed", async () => {
  fakeApi({ 'POST /v1/auth/login': [expired] })
  const renew = vi.fn(async () => true)
  onExpiredToken(renew)
  await expect(unwrap(api.POST('/v1/auth/login', { body: { email: 'a@x.com', password: 'x' } }))).rejects.toThrow()
  expect(renew).not.toHaveBeenCalled()
})
