import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { SplitRulesPage } from './ui/split-rules-page'

export function splittingRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [createRoute({ getParentRoute: () => parent, path: '/split-rules', component: SplitRulesPage })] as const
}
