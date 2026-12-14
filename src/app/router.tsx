import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { adminRoutes } from '@/modules/admin'
import { dashboardRoutes } from '@/modules/dashboard'
import { destinationsRoutes } from '@/modules/destinations'
import { identityRoutes } from '@/modules/identity'
import { ledgerRoutes } from '@/modules/ledger'
import { settingsRoutes } from '@/modules/settings'
import { LandingPage } from '@/modules/site'
import { splittingRoutes } from '@/modules/splitting'
import { systemRoutes } from '@/modules/system'
import { verificationRoutes } from '@/modules/verification'

const rootRoute = createRootRoute({ component: Outlet })

// The sign-in steps open over the landing page, so they sit inside it.
const landing = createRoute({ getParentRoute: () => rootRoute, id: 'landing', component: LandingPage })
const home = createRoute({ getParentRoute: () => landing, path: '/' })

// Each module brings its own pages; add a new module's routes here.
export const routeTree = rootRoute.addChildren([
  landing.addChildren([home, ...identityRoutes(landing)]),
  ...dashboardRoutes(rootRoute),
  ...destinationsRoutes(rootRoute),
  ...splittingRoutes(rootRoute),
  ...ledgerRoutes(rootRoute),
  ...settingsRoutes(rootRoute),
  ...adminRoutes(rootRoute),
  ...verificationRoutes(rootRoute),
  ...systemRoutes(rootRoute),
])

export const router = createRouter({ routeTree })

// Lets <Link> and navigate() check paths against our real routes.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
