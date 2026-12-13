import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { DashboardPage } from './ui/dashboard-page'

export function dashboardRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [createRoute({ getParentRoute: () => parent, path: '/dashboard', component: DashboardPage })] as const
}
