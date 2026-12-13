import { Link } from '@tanstack/react-router'
import { label, useWallets } from '@/modules/destinations'
import { AppPage } from '@/modules/identity'
import { TransactionsTable } from '@/modules/ledger'
import { SalaryCard } from '@/modules/salary'
import { RunNowButton, useRuns } from '@/modules/splitting'
import { useVerification } from '@/modules/verification'
import { naira } from '@/shared/money/naira'
import { Card } from '@/shared/ui/card'

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function DashboardPage() {
  return (
    <AppPage>
      {(me) => (
        <>
          <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 px-6 py-8 text-white">
            <div>
              <h1 className="text-3xl font-medium">
                {greeting(new Date().getHours())}, {me.first_name}!
              </h1>
              <p className="mt-1 text-sm text-white/70">
                {new Intl.DateTimeFormat('en-NG', { dateStyle: 'full' }).format(new Date())}
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/destinations"
                className="flex h-12 items-center rounded-lg border border-white/30 px-4 text-sm font-medium hover:bg-white/10"
              >
                Create wallet
              </Link>
              <RunNowButton />
            </div>
          </section>
          <Onboarding />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <Card>
              <SalaryCard />
            </Card>
            <LastSplit />
            <WalletTotal />
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card
              title="Recent Activity"
              action={
                <Link to="/transactions" className="text-sm text-brand-500">
                  View full ledger →
                </Link>
              }
            >
              <TransactionsTable limit={6} />
            </Card>
            <div className="flex flex-col gap-5">
              <Partition />
              <Wallets />
            </div>
          </div>
        </>
      )}
    </AppPage>
  )
}

/** Until KYC is approved, nothing can be split. */
function Onboarding() {
  const kyc = useVerification()
  if (!kyc.data || kyc.data.status === 'approved') return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4">
      <div>
        <p className="font-medium text-sky-900">Complete onboarding</p>
        <p className="text-sm text-sky-800">Verify your identity to open a salary account and start splitting.</p>
      </div>
      <Link to="/kyc" className="flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white">
        Continue onboarding
      </Link>
    </div>
  )
}

function LastSplit() {
  const runs = useRuns()
  const last = runs.data?.[0]
  const shared = last ? last.to_wallets_kobo + last.to_beneficiaries_kobo + last.on_the_way_kobo : 0
  return (
    <Card
      title="Last Split"
      action={
        <Link to="/split-rules" className="text-sm text-brand-500">
          Rules →
        </Link>
      }
    >
      <p className="text-3xl font-semibold tracking-tight">{naira(shared)}</p>
      <p className="mt-1 text-sm text-muted">
        {last ? `shared out of ${naira(last.available_kobo)}` : 'No split yet: one runs when a salary arrives.'}
      </p>
    </Card>
  )
}

function WalletTotal() {
  const wallets = useWallets()
  const total = wallets.data?.reduce((sum, wallet) => sum + wallet.balance_kobo, 0) ?? 0
  return (
    <Card title="Total in Wallets">
      <p className="text-3xl font-semibold tracking-tight">{naira(total)}</p>
      <p className="mt-1 text-sm text-muted">{wallets.data?.length ?? 0} wallets</p>
    </Card>
  )
}

/** How the last split's money was shared: a ring of wallets, beneficiaries and what's left. */
function Partition() {
  const runs = useRuns()
  const last = runs.data?.[0]
  if (!last) return null
  const parts = [
    { name: 'Wallets', kobo: last.to_wallets_kobo, colour: '#36a6f5' },
    { name: 'Beneficiaries', kobo: last.to_beneficiaries_kobo + last.on_the_way_kobo, colour: '#101828' },
    { name: 'Remaining', kobo: last.remainder_kobo, colour: '#e3e6eb' },
  ]
  const total = last.available_kobo
  const circumference = 2 * Math.PI * 40
  let offset = 0
  return (
    <Card title="Salary Partition">
      <div className="flex items-center gap-6">
        <svg viewBox="0 0 100 100" className="size-32 -rotate-90" aria-hidden="true">
          {parts.map((part) => {
            const length = total > 0 ? (part.kobo / total) * circumference : 0
            const arc = (
              <circle
                key={part.name}
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke={part.colour}
                strokeWidth="12"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
              />
            )
            offset += length
            return arc
          })}
        </svg>
        <ul className="flex flex-col gap-2 text-sm">
          {parts.map((part) => (
            <li key={part.name} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: part.colour }} />
              <span className="text-muted">{part.name}</span>
              <span className="font-medium">{naira(part.kobo)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

function Wallets() {
  const wallets = useWallets()
  return (
    <Card
      title="Wallets"
      action={
        <Link to="/destinations" className="text-sm text-brand-500">
          Manage →
        </Link>
      }
    >
      {wallets.data?.length ? (
        <ul className="flex flex-col gap-2">
          {wallets.data.map((wallet) => (
            <li key={wallet.id} className="flex items-center justify-between rounded-xl bg-sky-50 px-3 py-2.5">
              <span>
                <span className="block text-sm font-medium">{wallet.name}</span>
                <span className="text-xs text-muted">{label(wallet.category)}</span>
              </span>
              <span className="font-medium">{naira(wallet.balance_kobo)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">No wallets yet.</p>
      )}
    </Card>
  )
}
