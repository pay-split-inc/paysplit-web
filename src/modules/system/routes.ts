import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { StatusPage } from './ui/status-page'

/** This module's pages, placed under the route it's given. */
export function systemRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [
    createRoute({ getParentRoute: () => parent, path: '/status', component: StatusPage }),
  ] as const
}
