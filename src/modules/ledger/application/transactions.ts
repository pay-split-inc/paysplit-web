import { useMutation, useQuery } from '@tanstack/react-query'
import {
  type Transaction,
  type TransactionDetail,
  downloadStatement,
  getTransaction,
  listTransactions,
} from '../infrastructure/transactions-api'

export type { Transaction, TransactionDetail }

export function useTransactions() {
  return useQuery({ queryKey: ['transactions'], queryFn: listTransactions })
}

/** What happened, in words, and whether money came in to, or left, the salary account. */
export function describe(transaction: Transaction): { what: string; sign: '+' | '-' | '' } {
  const wallet = transaction.wallet_name ?? 'a wallet'
  const beneficiary = transaction.beneficiary_name ?? 'a beneficiary'
  switch (transaction.kind) {
    case 'salary_received':
      return { what: 'Salary received', sign: '+' }
    case 'wallet_allocation':
      return { what: `To ${wallet}`, sign: '-' }
    case 'wallet_return':
      return { what: `Back from ${wallet}`, sign: '+' }
    case 'payout_started':
      return { what: `Sending to ${beneficiary}`, sign: '-' }
    case 'payout_completed':
      return { what: `Arrived at ${beneficiary}`, sign: '' }
    case 'payout_failed':
      return { what: `Transfer to ${beneficiary} failed, returned`, sign: '+' }
  }
}

export function useDownloadStatement() {
  return useMutation({
    mutationFn: async ({ from, to }: { from?: string; to?: string }) => ({
      file: await downloadStatement(from, to),
      name: `paysplit-statement-${from || 'start'}-to-${to || 'today'}.csv`,
    }),
  })
}

/** Money moved to wallets and to beneficiaries, month by month: the last `months`, oldest first. */
export function monthlyFlows(transactions: Transaction[], months: number, now = new Date()) {
  const buckets = Array.from({ length: months }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1)
    return { month, wallets: 0, beneficiaries: 0, received: 0 }
  })
  for (const transaction of transactions) {
    const at = new Date(transaction.created_at)
    const bucket = buckets.find(
      (b) => b.month.getFullYear() === at.getFullYear() && b.month.getMonth() === at.getMonth(),
    )
    if (!bucket) continue
    if (transaction.kind === 'wallet_allocation') bucket.wallets += transaction.amount_kobo
    if (transaction.kind === 'payout_started') bucket.beneficiaries += transaction.amount_kobo
    if (transaction.kind === 'salary_received') bucket.received += transaction.amount_kobo
  }
  return buckets
}

export function useTransaction(id: string) {
  return useQuery({ queryKey: ['transactions', id], queryFn: () => getTransaction(id) })
}
