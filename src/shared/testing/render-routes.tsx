import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  type AnyRoute,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'
import { vi } from 'vitest'
import { setAccessToken } from '@/shared/infrastructure/http'

/** Shows `path`, with only the routes the test gives. Returns the router, to see where it went. */
export function renderRoutes(path: string, routes: (parent: AnyRoute) => readonly AnyRoute[]) {
  const root = createRootRoute({ component: Outlet })
  const home = createRoute({ getParentRoute: () => root, path: '/', component: () => <p>Home</p> })
  const router = createRouter({
    routeTree: root.addChildren([home, ...routes(root)]),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router as never} />
    </QueryClientProvider>,
  )
  return router
}

export interface Sent {
  method: string
  path: string
  body: unknown
  authorization: string | null
}

/**
 * A pretend API. `answers` maps `"POST /v1/..."` to the status and body to answer with;
 * a list is used up one answer per call. Returns what the app sent.
 */
export function fakeApi(answers: Record<string, [number, unknown?] | [number, unknown?][]>) {
  const sent: Sent[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (request: Request) => {
      const path = new URL(request.url).pathname.replace(/^\/api/, '')
      const text = await request.text()
      sent.push({
        method: request.method,
        path,
        body: text ? JSON.parse(text) : undefined,
        authorization: request.headers.get('authorization'),
      })
      const answer = answers[`${request.method} ${path}`]
      const [status, body] = (isList(answer) ? answer.shift() : answer) ?? [404]
      return body === undefined ? new Response(null, { status }) : Response.json(body, { status })
    }),
  )
  return sent
}

type Answer = [number, unknown?]

function isList(answer: Answer | Answer[] | undefined): answer is Answer[] {
  return Array.isArray(answer?.[0])
}

/** Forget the access token, so one test's login doesn't leak into the next. */
export function forgetSession() {
  setAccessToken(null)
}
