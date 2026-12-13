import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { TransactionsPage } from './ui/transactions-page'

export function ledgerRoutes<Parent extends AnyRoute>(parent: Parent) {
  return [createRoute({ getParentRoute: () => parent, path: '/transactions', component: TransactionsPage })] as const
}
