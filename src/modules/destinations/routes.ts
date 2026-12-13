import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { DestinationsPage } from './ui/destinations-page'

export function destinationsRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [createRoute({ getParentRoute: () => parent, path: '/destinations', component: DestinationsPage })] as const
}
