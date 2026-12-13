import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { SettingsPage } from './ui/settings-page'

export function settingsRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [createRoute({ getParentRoute: () => parent, path: '/settings', component: SettingsPage })] as const
}
