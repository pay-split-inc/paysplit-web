import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { StatusPage } from './status-page'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function show(fetchResult: () => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(fetchResult))
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <StatusPage />
    </QueryClientProvider>,
  )
}

test('says the API is up', async () => {
  show(async () => Response.json({ status: 'ok' }))
  expect(await screen.findByText('The API is up.')).toBeInTheDocument()
})

test("shows the API's own error message", async () => {
  show(async () =>
    Response.json(
      { error: { code: 'db_unavailable', message: 'The database is unavailable.' } },
      { status: 503 },
    ),
  )
  expect(await screen.findByText('The database is unavailable.')).toBeInTheDocument()
})

test('explains when the API is unreachable', async () => {
  show(async () => Promise.reject(new TypeError('network')))
  expect(await screen.findByText(/can't be reached/)).toBeInTheDocument()
})
