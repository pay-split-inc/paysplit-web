import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { fakeApi, forgetSession, renderRoutes } from '@/shared/testing/render-routes'
import { identityRoutes } from '../routes'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  forgetSession()
})

const NEW_PASSWORD = 'a-brand-new-long-secret'

const show = (path: string) => renderRoutes(path, (root) => identityRoutes(root))

test('a forgotten password is changed with the emailed code', async () => {
  const sent = fakeApi({
    'POST /v1/auth/forgot-password': [202, { status: 'check_email' }],
    'POST /v1/auth/reset-password': [200, { status: 'password_reset' }],
  })
  const router = show('/login')

  await userEvent.click(await screen.findByRole('link', { name: 'Forgot password?' }))
  await userEvent.type(await screen.findByLabelText(/^email/i), 'ada@x.com')
  await userEvent.click(screen.getByRole('button', { name: 'Send code' }))

  expect(await screen.findByText(/If ada@x.com has an account/)).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText(/6-digit code/), '123456')
  await userEvent.type(screen.getByLabelText(/^new password$/i), NEW_PASSWORD)
  await userEvent.type(screen.getByLabelText(/new password again/i), NEW_PASSWORD)
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }))

  expect(await screen.findByText('Password changed')).toBeInTheDocument()
  expect(sent.map((call) => call.body)).toEqual([
    { email: 'ada@x.com' },
    { email: 'ada@x.com', code: '123456', password: NEW_PASSWORD },
  ])
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(router.state.location.pathname).toBe('/login')
})

test('a wrong code or a mismatch is said, and mismatches never reach the API', async () => {
  const sent = fakeApi({
    'POST /v1/auth/forgot-password': [202, { status: 'check_email' }],
    'POST /v1/auth/reset-password': [
      422,
      { error: { code: 'incorrect_details', message: "Those details aren't right." } },
    ],
  })
  show('/forgot-password')

  await userEvent.type(await screen.findByLabelText(/^email/i), 'ada@x.com')
  await userEvent.click(screen.getByRole('button', { name: 'Send code' }))
  await userEvent.type(await screen.findByLabelText(/6-digit code/), '123456')
  await userEvent.type(screen.getByLabelText(/^new password$/i), NEW_PASSWORD)
  await userEvent.type(screen.getByLabelText(/new password again/i), 'something-else')
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }))
  expect(screen.getByText("The passwords don't match.")).toBeInTheDocument()
  expect(sent).toHaveLength(1)

  await userEvent.clear(screen.getByLabelText(/new password again/i))
  await userEvent.type(screen.getByLabelText(/new password again/i), NEW_PASSWORD)
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }))
  expect(await screen.findByText("Those details aren't right.")).toBeInTheDocument()
})
