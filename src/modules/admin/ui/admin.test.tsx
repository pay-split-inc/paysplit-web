import { cleanup, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fakeApi, forgetSession, renderRoutes } from '@/shared/testing/render-routes'
import { adminRoutes } from '../routes'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  forgetSession()
})

const BEARER = { access_token: 'token-1', token_type: 'Bearer', expires_in: 900 }
const ME = { id: 'a1', email: 'ada@x.com', first_name: 'Ada', last_name: 'Obi', country: 'NG', phone: null }

const show = (path: string) => renderRoutes(path, (root) => adminRoutes(root))

test('a customer is told the admin area is not for them, and nothing is fetched', async () => {
  const sent = fakeApi({
    'POST /v1/auth/refresh': [200, BEARER],
    'GET /v1/me': [200, { ...ME, role: 'user' }],
  })
  show('/admin')

  expect(await screen.findByText('This area is for administrators only.')).toBeInTheDocument()
  expect(sent.map((call) => call.path)).not.toContain('/v1/admin/overview')
})

test('an administrator sees the platform at a glance', async () => {
  fakeApi({
    'POST /v1/auth/refresh': [200, BEARER],
    'GET /v1/me': [200, { ...ME, role: 'admin' }],
    'GET /v1/admin/overview': [200, { users: 12, verified: 7, unverified: 5, salary_received_kobo: 125_000_000 }],
  })
  show('/admin')

  expect(await screen.findByText('₦1,250,000.00')).toBeInTheDocument()
  expect(screen.getByText('Registered users').nextSibling).toHaveTextContent('12')
  expect(screen.getByRole('link', { name: 'Audit log' })).toBeInTheDocument()
})
