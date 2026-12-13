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

/** The salary account's balance and number, or a way to open one. `holder`: whose it is. */
export function SalaryCard({ holder }: { holder: string }) {
  const account = useSalaryAccount()
  const payments = useSalaryPayments()
  const client = useQueryClient()
  const [opening, setOpening] = useState(false)
  const [details, setDetails] = useState(false)
  const [hidden, setHidden] = useState(() => localStorage.getItem('hide-balance') === 'yes')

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
        <p className="text-sm text-muted">Salary Account Balance</p>
        <p className="text-4xl font-semibold tracking-tight">{naira(0)}</p>
        <button type="button" className="w-fit text-sm text-brand-500 underline" onClick={() => setOpening(true)}>
          Open your salary account
        </button>
        {opening && <OpenAccount onClose={() => setOpening(false)} />}
      </div>
    )
  }

  const toggle = () => {
    localStorage.setItem('hide-balance', hidden ? 'no' : 'yes')
    setHidden(!hidden)
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">Salary Account Balance</p>
      <p className="flex items-center gap-3 text-4xl font-semibold tracking-tight">
        {hidden ? '₦ ••••••' : naira(account.data.balance_kobo)}
        <button type="button" onClick={toggle} aria-label={hidden ? 'Show balance' : 'Hide balance'} aria-pressed={hidden}>
          <svg viewBox="0 0 24 24" className="size-6 text-ink" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {hidden && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </p>
      <p className="text-sm text-muted">
        *****{account.data.account_number.slice(-4)} {holder}
        <button type="button" className="ml-3 text-brand-500 underline" onClick={() => setDetails(true)}>
          View Account Details
        </button>
      </p>
      {waiting && (
        <span role="status" className="text-sm text-amber-700">
          A salary payment is on its way…
        </span>
      )}
      {details && (
        <AccountDetails
          number={account.data.account_number}
          bank={account.data.bank_name}
          holder={holder}
          onClose={() => setDetails(false)}
        />
      )}
    </div>
  )
}

function AccountDetails({
  number,
  bank,
  holder,
  onClose,
}: {
  number: string
  bank: string
  holder: string
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [paying, setPaying] = useState(false)
  if (paying) return <TestPayment onClose={onClose} />
  return (
    <Modal title="Salary account details" onClose={onClose}>
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-xl font-semibold">Your salary account</h2>
        <p className="text-sm text-muted">Give these to your employer. Whatever is paid in is split by your active rules.</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-xl bg-gray-50 p-4 text-sm">
          <dt className="text-muted">Account number</dt>
          <dd className="flex items-center gap-3 font-medium">
            {number}
            <button
              type="button"
              className="text-brand-500"
              onClick={() => {
                void navigator.clipboard?.writeText(number)
                setCopied(true)
              }}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </dd>
          <dt className="text-muted">Bank</dt>
          <dd className="font-medium">{bank}</dd>
          <dt className="text-muted">Name</dt>
          <dd className="font-medium">{holder}</dd>
        </dl>
        <Button look="secondary" onClick={() => setPaying(true)}>
          Test salary pay-in (sandbox)
        </Button>
      </div>
    </Modal>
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
