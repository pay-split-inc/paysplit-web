import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type Transaction = components['schemas']['Transaction']
export type TransactionDetail = components['schemas']['TransactionDetail']
export type DayFlow = components['schemas']['CashFlow']['days'][number]

export async function listTransactions(): Promise<Transaction[]> {
  return (await unwrap(api.GET('/v1/transactions'))).transactions
}

/** `from` and `to` are days such as `2026-12-01`, both included. Either can be left out. */
export function downloadStatement(from?: string, to?: string): Promise<Blob> {
  const query = { ...(from ? { from } : {}), ...(to ? { to } : {}) }
  return unwrap(api.GET('/v1/transactions/export', { params: { query }, parseAs: 'blob' }))
}

export function getTransaction(id: string): Promise<TransactionDetail> {
  return unwrap(api.GET('/v1/transactions/{id}', { params: { path: { id } } }))
}

/** Days such as `2026-12-01`, both included. */
export async function getCashFlow(from: string, to: string): Promise<DayFlow[]> {
  return (await unwrap(api.GET('/v1/cash-flow', { params: { query: { from, to } } }))).days
}
