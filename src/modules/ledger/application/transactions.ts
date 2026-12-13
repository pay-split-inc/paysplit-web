import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  type Transaction,
  type TransactionDetail,
  downloadStatement,
  getCashFlow,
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

export type Range = '7d' | '30d' | '3m' | '6m' | '12m'

export const ranges: [Range, string][] = [
  ['7d', 'Last 7 days'],
  ['30d', 'Last 30 days'],
  ['3m', 'Last 3 months'],
  ['6m', 'Last 6 months'],
  ['12m', 'Last 12 months'],
]

/** `2026-12-01`, as the day is here. */
function day(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export interface Bucket {
  label: string
  received: number
  wallets: number
  beneficiaries: number
}

/** The days or months a range covers, oldest first, each still empty. */
function emptyBuckets(range: Range, now: Date): { key: string; label: string }[] {
  if (range === '7d' || range === '30d') {
    const days = range === '7d' ? 7 : 30
    return Array.from({ length: days }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - index))
      return { key: day(date), label: new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short' }).format(date) }
    })
  }
  const months = Number(range.replace('m', ''))
  return Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1)
    return {
      key: day(date).slice(0, 7),
      label: new Intl.DateTimeFormat('en-NG', { month: 'short', year: '2-digit' }).format(date),
    }
  })
}

/** Money in and out over a range: by day for up to 30 days, by month for longer. */
export function useCashFlow(range: Range) {
  // Read once, so every render agrees on what today is.
  const [now] = useState(() => new Date())
  const buckets = emptyBuckets(range, now)
  const daily = range === '7d' || range === '30d'
  const from = daily ? buckets[0].key : `${buckets[0].key}-01`
  const to = day(now)
  const flow = useQuery({ queryKey: ['cash-flow', from, to], queryFn: () => getCashFlow(from, to) })
  const filled: Bucket[] = buckets.map(({ label }) => ({ label, received: 0, wallets: 0, beneficiaries: 0 }))
  for (const entry of flow.data ?? []) {
    const key = daily ? entry.date : entry.date.slice(0, 7)
    const index = buckets.findIndex((bucket) => bucket.key === key)
    if (index < 0) continue
    filled[index].received += entry.received_kobo
    filled[index].wallets += entry.to_wallets_kobo
    filled[index].beneficiaries += entry.to_beneficiaries_kobo
  }
  return { buckets: filled, isPending: flow.isPending, error: flow.error }
}

export function useTransaction(id: string) {
  return useQuery({ queryKey: ['transactions', id], queryFn: () => getTransaction(id) })
}
