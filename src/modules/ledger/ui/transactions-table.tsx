import { useState } from 'react'
import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { type Transaction, describe, useTransactions } from '../application/transactions'
import { Receipt } from './receipt'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

type Filter = 'all' | 'salary' | 'wallets' | 'beneficiaries'

const filters: [Filter, string][] = [
  ['all', 'All Transactions'],
  ['salary', 'Salary'],
  ['wallets', 'Wallets'],
  ['beneficiaries', 'Beneficiaries'],
]

const kindsOf: Record<Filter, Transaction['kind'][] | undefined> = {
  all: undefined,
  salary: ['salary_received'],
  wallets: ['wallet_allocation', 'wallet_return'],
  beneficiaries: ['payout_started', 'payout_completed', 'payout_failed'],
}

/** Movements of the user's money, newest first, with tabs and a search. */
export function TransactionsTable({ limit }: { limit?: number }) {
  const transactions = useTransactions()
  const [open, setOpen] = useState<string>()
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  if (transactions.isPending) return <p className="text-muted">Loading…</p>
  if (transactions.error) return <Alert>{transactions.error.message}</Alert>
  if (transactions.data.length === 0) return <p className="text-muted">No activity yet.</p>

  const words = search.trim().toLowerCase()
  const kinds = kindsOf[filter]
  const shown = transactions.data.filter(
    (transaction) =>
      (!kinds || kinds.includes(transaction.kind)) &&
      (!words || describe(transaction).what.toLowerCase().includes(words)),
  )
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Show" className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 text-xs">
          {filters.map(([value, words]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded-md px-2.5 py-1.5 ${filter === value ? 'bg-white font-medium shadow-sm' : 'text-muted'}`}
            >
              {words}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search activity"
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm sm:w-56"
        />
      </div>
      {shown.length === 0 && <p className="py-4 text-center text-sm text-muted">Nothing matches.</p>}
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-muted">
          <tr className="border-b border-line">
            <th className="py-2 font-normal">Activity</th>
            <th className="py-2 font-normal">Date</th>
            <th className="py-2 text-right font-normal">Amount</th>
          </tr>
        </thead>
        <tbody>
          {shown.slice(0, limit).map((transaction) => {
            const { what, sign } = describe(transaction)
            const colour = sign === '+' ? 'text-green-700' : sign === '-' ? 'text-ink' : 'text-muted'
            return (
              <tr
                key={transaction.id}
                className="cursor-pointer border-b border-line last:border-0 hover:bg-gray-50"
                onClick={() => setOpen(transaction.id)}
              >
                <td className="py-2.5">
                  <button type="button" className="text-left hover:underline" onClick={() => setOpen(transaction.id)}>
                    {what}
                  </button>
                </td>
                <td className="py-2.5 text-muted">{when.format(new Date(transaction.created_at))}</td>
                <td className={`py-2.5 text-right font-medium ${colour}`}>
                  {sign}
                  {naira(transaction.amount_kobo)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {open && <Receipt id={open} onClose={() => setOpen(undefined)} />}
    </div>
    </div>
  )
}
