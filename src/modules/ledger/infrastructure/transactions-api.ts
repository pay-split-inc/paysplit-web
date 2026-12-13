import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type Transaction = components['schemas']['Transaction']

export async function listTransactions(): Promise<Transaction[]> {
  return (await unwrap(api.GET('/v1/transactions'))).transactions
}
