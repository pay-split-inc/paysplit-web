import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { KycPage } from './ui/kyc-page'

export function verificationRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [createRoute({ getParentRoute: () => parent, path: '/kyc', component: KycPage })] as const
}
