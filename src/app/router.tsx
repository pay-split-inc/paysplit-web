import { createRootRoute, createRouter, Outlet } from '@tanstack/react-router'
import { systemRoutes } from '@/modules/system'

const rootRoute = createRootRoute({ component: Outlet })

// Each module brings its own pages; add a new module's routes here.
const routeTree = rootRoute.addChildren([...systemRoutes(rootRoute)])

export const router = createRouter({ routeTree })

// Lets <Link> and navigate() check paths against our real routes.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
