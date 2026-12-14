import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { ActivityPage } from './ui/activity-page'
import { SettingsPage } from './ui/settings-page'

export function settingsRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [
    createRoute({ getParentRoute: () => parent, path: '/settings', component: SettingsPage }),
    createRoute({ getParentRoute: () => parent, path: '/activity', component: ActivityPage }),
  ] as const
}
