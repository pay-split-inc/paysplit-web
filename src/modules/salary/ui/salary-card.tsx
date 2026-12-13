import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { AppError } from '@/shared/errors/app-error'
import { fromApi } from '@/shared/errors/form-errors'
import { naira, toKobo } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import { useOpenSalaryAccount, useSalaryAccount, useSalaryPayments, useTestPayment } from '../application/salary'

/** The salary account's balance and number, or a way to open one. */
export function SalaryCard() {
  const account = useSalaryAccount()
  const payments = useSalaryPayments()
  const client = useQueryClient()
  const [paying, setPaying] = useState(false)
  const [opening, setOpening] = useState(false)

  // When a payment lands, everything that shows money is out of date.
  const waiting = payments.data?.some((payment) => payment.status === 'pending') ?? false
  const wasWaiting = useRef(waiting)
  useEffect(() => {
    if (wasWaiting.current && !waiting) void client.invalidateQueries()
    wasWaiting.current = waiting
  }, [waiting, client])

  if (account.isPending) return <p className="text-muted">Loading…</p>
  if (account.error) return <Alert>{account.error.message}</Alert>

  if (!account.data) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted">Salary Account</p>
        <p className="text-muted">Open your salary account to get an account number your salary can be paid into.</p>
        <div className="w-56">
          <Button onClick={() => setOpening(true)}>Open salary account</Button>
        </div>
        {opening && <OpenAccount onClose={() => setOpening(false)} />}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">Salary Account Balance</p>
      <p className="text-4xl font-semibold tracking-tight">{naira(account.data.balance_kobo)}</p>
      <p className="text-sm text-muted">
        {account.data.account_number} · {account.data.bank_name}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <div className="w-48">
          <Button look="secondary" onClick={() => setPaying(true)}>
            Test salary pay-in
          </Button>
        </div>
        {waiting && (
          <span role="status" className="text-sm text-amber-700">
            A payment is on its way…
          </span>
        )}
      </div>
      {paying && <TestPayment onClose={() => setPaying(false)} />}
    </div>
  )
}

function OpenAccount({ onClose }: { onClose: () => void }) {
  const open = useOpenSalaryAccount()
  const [bvn, setBvn] = useState('')
  const problem = open.error ? fromApi(open.error) : undefined
  const kycFirst = open.error instanceof AppError && open.error.code === 'kyc_required'
  return (
    <Modal title="Open salary account" onClose={onClose}>
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          open.mutate(bvn.trim() || undefined, { onSuccess: onClose })
        }}
      >
        <h2 className="text-xl font-semibold">Open your salary account</h2>
        <p className="text-sm text-muted">
          You get a real account number. Give it to your employer; whatever is paid in is split by your active rules.
        </p>
        <TextField
          label="BVN (only if you verified with a NIN)"
          inputMode="numeric"
          value={bvn}
          onChange={(event) => setBvn(event.target.value)}
          error={problem?.fields.bvn}
        />
        <Alert>{problem?.form}</Alert>
        {kycFirst && (
          <Link to="/kyc" className="text-sm text-brand-500">
            Complete KYC first →
          </Link>
        )}
        <Button type="submit" busy={open.isPending}>
          Open account
        </Button>
      </form>
    </Modal>
  )
}

function TestPayment({ onClose }: { onClose: () => void }) {
  const pay = useTestPayment()
  const [amount, setAmount] = useState('250000')
  const [invalid, setInvalid] = useState<string>()
  const problem = pay.error ? fromApi(pay.error) : undefined
  return (
    <Modal title="Test salary pay-in" onClose={onClose}>
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          const kobo = toKobo(amount)
          if (!kobo) return setInvalid('Enter an amount in naira, such as 250000.')
          setInvalid(undefined)
          pay.mutate(kobo, { onSuccess: onClose })
        }}
      >
        <h2 className="text-xl font-semibold">Pay in a test salary</h2>
        <p className="text-sm text-muted">
          The sandbox bank pays this into your salary account. It usually arrives within a minute, and is then split by
          your active rules.
        </p>
        <TextField
          label="Amount (₦)"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={invalid ?? problem?.fields.amount_kobo}
        />
        <Alert>{problem?.form}</Alert>
        <Button type="submit" busy={pay.isPending}>
          Pay in
        </Button>
      </form>
    </Modal>
  )
}
