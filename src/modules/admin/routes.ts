import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { AuditPage } from './ui/audit-page'
import { OverviewPage } from './ui/overview-page'
import { PaymentsPage } from './ui/payments-page'
import { UserPage } from './ui/user-page'
import { UsersPage } from './ui/users-page'

export function adminRoutes<Parent extends AnyRoute>(parent: Parent) {
  const getParentRoute = () => parent
  return [
    createRoute({ getParentRoute, path: '/admin', component: OverviewPage }),
    createRoute({ getParentRoute, path: '/admin/users', component: UsersPage }),
    createRoute({ getParentRoute, path: '/admin/users/$id', component: UserPage }),
    createRoute({ getParentRoute, path: '/admin/payments', component: PaymentsPage }),
    createRoute({ getParentRoute, path: '/admin/audit', component: AuditPage }),
  ] as const
}
