import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { fakeApi, forgetSession, renderRoutes } from '@/shared/testing/render-routes'
import { verificationRoutes } from '../routes'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  forgetSession()
})

const BEARER = { access_token: 'token-1', token_type: 'Bearer', expires_in: 900 }
const ME = { id: 'a1', email: 'ada@x.com', first_name: 'Ada', last_name: 'Obi', country: null, phone: null }
const NIGERIAN = { ...ME, country: 'NG', phone: '+2348034567890' }
const kyc = (status: string, extra = {}) => ({
  status,
  id_type: null,
  masked_id: null,
  problem: null,
  selfie_tries_left: 5,
  ...extra,
})

const show = () => renderRoutes('/kyc', (root) => verificationRoutes(root))

test('profile, then number, then selfie, then approved', async () => {
  const sent = fakeApi({
    'POST /v1/auth/refresh': [200, BEARER],
    'GET /v1/me': [200, ME],
    'GET /v1/verification': [200, kyc('not_started')],
    'PUT /v1/me/profile': [200, NIGERIAN],
    'POST /v1/verification/identity': [200, kyc('in_progress', { id_type: 'nin', masked_id: '*******6789' })],
    'POST /v1/verification/selfie': [
      [200, kyc('action_required', { id_type: 'nin', problem: 'no_match', selfie_tries_left: 4 })],
      [200, kyc('approved', { id_type: 'nin' })],
    ],
  })
  show()

  await userEvent.type(await screen.findByLabelText(/mobile phone number/i), '803 456 7890')
  await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

  await userEvent.click(await screen.findByRole('radio', { name: 'National ID (NIN)' }))
  await userEvent.type(screen.getByLabelText('National ID (NIN)', { selector: 'input' }), '701 2345 6789')
  await userEvent.click(screen.getByRole('button', { name: 'Verify NIN' }))

  // jsdom has no camera, so it falls back to a file.
  const selfie = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'me.jpg', { type: 'image/jpeg' })
  await userEvent.upload(await screen.findByLabelText(/upload a selfie/i), selfie)
  expect(await screen.findByText(/didn't match the photo on record/)).toBeInTheDocument()
  expect(screen.getByText(/4 tries left/)).toBeInTheDocument()

  await userEvent.upload(screen.getByLabelText(/upload a selfie/i), selfie)
  expect(await screen.findByText('Identity Approved')).toBeInTheDocument()
  expect(screen.getByText(/Your NIN and liveness check/)).toBeInTheDocument()

  const calls = sent.map((call) => `${call.method} ${call.path}`)
  expect(calls).toContain('PUT /v1/me/profile')
  expect(sent.find((call) => call.path === '/v1/me/profile')?.body).toEqual({ country: 'NG', phone: '+234 803 456 7890' })
  expect(sent.find((call) => call.path === '/v1/verification/identity')?.body).toEqual({
    id_type: 'nin',
    number: '70123456789',
  })
  const image = (sent.find((call) => call.path === '/v1/verification/selfie')?.body as { image: string }).image
  expect(image).toMatch(/^data:image\/jpeg;base64,/)
})

test('a known profile goes straight to the number', async () => {
  fakeApi({
    'POST /v1/auth/refresh': [200, BEARER],
    'GET /v1/me': [200, NIGERIAN],
    'GET /v1/verification': [200, kyc('not_started')],
  })
  show()
  expect(await screen.findByRole('button', { name: 'Verify BVN' })).toBeInTheDocument()

  // Previous goes back to change the phone.
  await userEvent.click(screen.getByRole('button', { name: /previous/i }))
  expect(await screen.findByLabelText(/mobile phone number/i)).toHaveValue('8034567890')
})

test('a wrong number is shown beside the field', async () => {
  fakeApi({
    'POST /v1/auth/refresh': [200, BEARER],
    'GET /v1/me': [200, NIGERIAN],
    'GET /v1/verification': [200, kyc('not_started')],
    'POST /v1/verification/identity': [
      422,
      {
        error: {
          code: 'invalid_fields',
          message: 'Some fields need fixing.',
          fields: [{ field: 'number', code: 'invalid', message: "We can't find that number." }],
        },
      },
    ],
  })
  show()
  await userEvent.type(await screen.findByLabelText('Bank Verification Number (BVN)', { selector: 'input' }), '11111111111')
  await userEvent.click(screen.getByRole('button', { name: 'Verify BVN' }))
  expect(await screen.findByText("We can't find that number.")).toBeInTheDocument()
})

test('short numbers are caught before asking', async () => {
  const sent = fakeApi({
    'POST /v1/auth/refresh': [200, BEARER],
    'GET /v1/me': [200, NIGERIAN],
    'GET /v1/verification': [200, kyc('not_started')],
  })
  show()
  await userEvent.type(await screen.findByLabelText('Bank Verification Number (BVN)', { selector: 'input' }), '123')
  await userEvent.click(screen.getByRole('button', { name: 'Verify BVN' }))
  expect(screen.getByText('Enter the 11 digits of the number.')).toBeInTheDocument()
  await waitFor(() => expect(sent.some((call) => call.path.includes('identity'))).toBe(false))
})
