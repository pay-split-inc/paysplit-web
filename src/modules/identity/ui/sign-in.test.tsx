import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { fakeApi, forgetSession, renderRoutes } from '@/shared/testing/render-routes'
import { identityRoutes } from '../routes'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  forgetSession()
})

const ME = { id: 'a1b2', email: 'ada@x.com', first_name: 'Ada', last_name: 'Obi', country: null, phone: null }
const BEARER = { access_token: 'token-1', token_type: 'Bearer', expires_in: 900 }
const PASSWORD = 'plum-tiger-90'

const show = (path: string) => renderRoutes(path, (root) => identityRoutes(root))

async function fill(label: RegExp, value: string) {
  await userEvent.type(await screen.findByLabelText(label), value)
}

test('a new account goes from details to code to welcome', async () => {
  const sent = fakeApi({
    'POST /v1/auth/sign-up': [202, { status: 'check_email' }],
    'POST /v1/auth/verify-email': [200, { status: 'verified' }],
    'POST /v1/auth/login': [200, BEARER],
    'GET /v1/me': [200, ME],
  })
  const router = show('/register')

  await fill(/first name/i, 'Ada')
  await fill(/last name/i, 'Obi')
  await fill(/^email/i, 'ada@x.com')
  await fill(/^password/i, PASSWORD)
  await fill(/confirm password/i, PASSWORD)
  await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))

  expect(await screen.findByText(/sent a code to ada@x.com/)).toBeInTheDocument()
  expect(sent[0]).toMatchObject({
    path: '/v1/auth/sign-up',
    body: { first_name: 'Ada', last_name: 'Obi', email: 'ada@x.com', password: PASSWORD },
  })

  await userEvent.type(screen.getByLabelText(/6-digit code/), '12a3456')
  await userEvent.click(screen.getByRole('button', { name: 'Verify email' }))

  expect(await screen.findByText('Welcome to PaySplit, Ada')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/welcome')
  expect(sent.map((call) => call.path)).toEqual([
    '/v1/auth/sign-up',
    '/v1/auth/verify-email',
    '/v1/auth/login',
    '/v1/me',
  ])
  expect(sent[1].body).toEqual({ email: 'ada@x.com', password: PASSWORD, code: '123456' })
  expect(sent[3].authorization).toBe('Bearer token-1')
})

test('sign-up mistakes are shown before anything is sent', async () => {
  const sent = fakeApi({})
  show('/register')

  await fill(/^email/i, 'not an email')
  await fill(/^password/i, 'short')
  await fill(/confirm password/i, 'other')
  await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))

  expect(screen.getAllByText('Fill this in.')).toHaveLength(2)
  expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
  expect(screen.getByText(/at least 12 characters/)).toBeInTheDocument()
  expect(screen.getByText("The passwords don't match.")).toBeInTheDocument()
  expect(screen.getByLabelText(/confirm password/i)).toHaveAttribute('aria-invalid', 'true')
  expect(sent).toEqual([])
})

test("the API's word on a field is shown beside it", async () => {
  fakeApi({
    'POST /v1/auth/sign-up': [
      422,
      {
        error: {
          code: 'invalid_fields',
          message: 'Some fields need fixing.',
          fields: [{ field: 'password', code: 'too_easy', message: 'That password is too easy to guess.' }],
        },
      },
    ],
  })
  show('/register')
  await fill(/first name/i, 'Ada')
  await fill(/last name/i, 'Obi')
  await fill(/^email/i, 'ada@x.com')
  await fill(/^password/i, 'password1234')
  await fill(/confirm password/i, 'password1234')
  await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))

  expect(await screen.findByText('That password is too easy to guess.')).toBeInTheDocument()
  expect(screen.getByLabelText(/^password/i)).toHaveAttribute('aria-invalid', 'true')
})

test('wrong details say so, and nobody is logged in', async () => {
  const message = "Those details aren't right."
  const sent = fakeApi({ 'POST /v1/auth/login': [422, { error: { code: 'incorrect_details', message } }] })
  const router = show('/login')

  await fill(/^email/i, 'ada@x.com')
  await fill(/^password/i, 'wrong-password')
  await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  expect(router.state.location.pathname).toBe('/login')
  expect(sent).toHaveLength(1)
})

test('the code step needs a sign-up in this tab', async () => {
  fakeApi({})
  const router = show('/verify-email')
  await waitFor(() => expect(router.state.location.pathname).toBe('/register'))
})

test('the welcome is only for someone logged in', async () => {
  fakeApi({ 'POST /v1/auth/refresh': [401, { error: { code: 'unauthenticated', message: 'Sign in first.' } }] })
  const router = show('/welcome')
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
})

test('closing a step goes back to the landing page', async () => {
  fakeApi({})
  const router = show('/login')
  await userEvent.click(await screen.findByRole('button', { name: 'Close' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
})

test('typing starts in the first field', async () => {
  fakeApi({})
  show('/register')
  await waitFor(() => expect(screen.getByLabelText(/first name/i)).toHaveFocus())
})
