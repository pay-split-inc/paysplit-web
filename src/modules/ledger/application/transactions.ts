import { useQuery } from '@tanstack/react-query'
import { type Transaction, listTransactions } from '../infrastructure/transactions-api'

export type { Transaction }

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
