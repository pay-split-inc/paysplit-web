import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { label, useWallets } from '@/modules/destinations'
import { AppPage } from '@/modules/identity'
import { useInbox } from '@/modules/notifications'
import { ExportButton, TransactionsTable } from '@/modules/ledger'
import { SalaryCard, useSalaryAccount } from '@/modules/salary'
import { RunNowButton, useRules, useRuns } from '@/modules/splitting'
import { useVerification } from '@/modules/verification'
import { naira } from '@/shared/money/naira'
import { Card } from '@/shared/ui/card'
import { CashFlow } from './cash-flow'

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
          <section className="grid items-end gap-5 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 px-6 py-8 text-white lg:grid-cols-[1fr_minmax(0,22rem)_1fr]">
            <div>
              <h1 className="text-3xl font-medium">
                {greeting(new Date().getHours())}, {me.first_name}!
              </h1>
              <p className="mt-1 text-sm text-white/70">
                {new Intl.DateTimeFormat('en-NG', { dateStyle: 'full' }).format(new Date())}
              </p>
            </div>
            <Notification />
            <div className="flex flex-wrap justify-end gap-3">
              <ExportButton light />
              <Link
                to="/destinations"
                className="flex h-12 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600"
              >
                + Create Wallet
              </Link>
            </div>
          </section>
          <div className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-5">
            <Onboarding />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
              <div className="self-center">
                <SalaryCard holder={`${me.first_name} ${me.last_name}`} />
              </div>
              <SplitAllocation />
              <WalletTotal />
              <NextSplit />
            </div>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <CashFlow />
              <Partition />
            </div>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <Card
                title="Recent Activity & Splits"
                className="bg-gray-50"
                action={
                  <Link to="/transactions" className="text-sm text-brand-500">
                    View Full Ledger →
                  </Link>
                }
              >
                <div className="rounded-xl bg-white p-3">
                  <TransactionsTable limit={6} />
                </div>
              </Card>
              <Wallets />
            </div>
          </div>
        </>
      )}
    </AppPage>
  )
}

/** The latest thing worth knowing, and where to see more. */
function Notification() {
  const inbox = useInbox()
  const kyc = useVerification()
  const account = useSalaryAccount()
  const runs = useRuns()
  const last = runs.data?.[0]
  let text: string
  let to: '/kyc' | '/transactions' | '/split-rules' | '/dashboard'
  const latest = inbox.data?.notifications[0]
  if (latest) {
    text = `${latest.title}. ${latest.body}`
    to = '/transactions'
  } else if (kyc.data && kyc.data.status !== 'approved') {
    text = 'Welcome to PaySplit! Your next step is to verify your identity, so you can get your salary account.'
    to = '/kyc'
  } else if (account.data === null) {
    text = 'You are verified. Open your salary account to get the account number your salary is paid into.'
    to = '/dashboard'
  } else if (last) {
    const shared = last.to_wallets_kobo + last.to_beneficiaries_kobo + last.on_the_way_kobo
    text = `Your latest split shared ${naira(shared)} of ${naira(last.available_kobo)}; ${naira(last.remainder_kobo)} stayed in your salary account.`
    to = '/transactions'
  } else {
    text = 'Add split rules and turn them on: your next salary is shared out as soon as it arrives.'
    to = '/split-rules'
  }
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-white/80">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          Notification
        </span>
        <Link to={to} className="text-brand-500">
          View ›
        </Link>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-white/90">{text}</p>
    </div>
  )
}

/** Until KYC is approved, nothing can be split. */
function Onboarding() {
  const kyc = useVerification()
  if (!kyc.data || kyc.data.status === 'approved') return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-300 bg-gradient-to-r from-sky-50 to-white px-5 py-4">
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 40 40" className="size-10" aria-hidden="true">
          <rect x="8" y="4" width="24" height="32" rx="4" className="fill-sky-100 stroke-sky-300" />
          <circle cx="20" cy="15" r="4" className="fill-sky-500" />
          <path d="M13 28c1-4 4-6 7-6s6 2 7 6" className="fill-sky-500" />
        </svg>
        <div>
          <p className="font-medium text-brand-600">Complete Onboarding</p>
          <p className="text-sm text-muted">Verify your account to unlock splitting and get a dedicated account number</p>
        </div>
      </div>
      <Link to="/kyc" className="flex h-11 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white">
        Complete Onboarding →
      </Link>
    </div>
  )
}

/** A small figure with a heading that links to more. */
function Stat({
  title,
  to,
  value,
  left,
  right,
}: {
  title: string
  to: '/split-rules' | '/destinations' | '/transactions'
  value: string
  left: ReactNode
  right: ReactNode
}) {
  return (
    <Link to={to} className="flex flex-col gap-5 rounded-2xl bg-gradient-to-b from-sky-50 to-white p-4 hover:from-sky-100">
      <span className="flex items-center justify-between text-sm">
        {title}
        <span aria-hidden="true">›</span>
      </span>
      <span className="text-3xl font-semibold tracking-tight">{value}</span>
      <span className="flex items-center justify-between gap-2 text-xs text-muted">
        <span>{left}</span>
        <span>{right}</span>
      </span>
    </Link>
  )
}

function SplitAllocation() {
  const runs = useRuns()
  const rules = useRules()
  const last = runs.data?.[0]
  const shared = last ? last.to_wallets_kobo + last.to_beneficiaries_kobo + last.on_the_way_kobo : 0
  const active = rules.data?.filter((rule) => rule.status === 'active').length ?? 0
  const share = last ? Math.round((shared / last.available_kobo) * 100) : undefined
  return (
    <Stat
      title="Split Allocation"
      to="/split-rules"
      value={naira(shared)}
      left={active ? `${active} split${active === 1 ? '' : 's'} running` : 'No set rule'}
      right={<span className="text-green-700">↑ {share === undefined ? '-' : `${share}% of salary`}</span>}
    />
  )
}

function WalletTotal() {
  const wallets = useWallets()
  const total = wallets.data?.reduce((sum, wallet) => sum + wallet.balance_kobo, 0) ?? 0
  const count = wallets.data?.length ?? 0
  const targets = wallets.data?.filter((wallet) => wallet.target_kobo).length ?? 0
  return (
    <Stat
      title="Total in Wallets"
      to="/destinations"
      value={naira(total)}
      left="Active wallets"
      right={<span className="text-ink">{count === 0 ? 'No wallet created' : `${count} wallets, ${targets} with targets`}</span>}
    />
  )
}

const nextDate = new Intl.DateTimeFormat('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })

/** When the salary is next expected, from the pay day the user set, and whether there's money to split now. */
function NextSplit() {
  const account = useSalaryAccount()
  const rules = useRules()
  const ready = (account.data?.balance_kobo ?? 0) > 0 && rules.data?.some((rule) => rule.status === 'active')
  const next = account.data?.next_pay_date
  return (
    <div className="flex flex-col gap-5 rounded-2xl bg-gradient-to-b from-sky-50 to-white p-4">
      <Link to="/settings" className="flex items-center justify-between text-sm">
        Expected Next Split Run
        <span aria-hidden="true">›</span>
      </Link>
      {next ? (
        <span className="text-3xl font-semibold tracking-tight">{nextDate.format(new Date(`${next}T12:00:00`))}</span>
      ) : (
        <Link to="/settings" className="text-lg font-medium text-brand-500">
          Set your pay day
        </Link>
      )}
      <span className="flex items-center justify-between gap-2 text-xs text-muted">
        Fund Status:
        {ready ? (
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-green-700">Available</span>
        ) : (
          <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-600">Unavailable</span>
        )}
      </span>
      {ready && (
        <div className="-mt-2">
          <RunNowButton />
        </div>
      )}
    </div>
  )
}

/** How the last split shared the salary: wallets, beneficiaries and what's left, as a ring. */
function Partition() {
  const runs = useRuns()
  const last = runs.data?.[0]
  const wallets = last?.to_wallets_kobo ?? 0
  const beneficiaries = (last?.to_beneficiaries_kobo ?? 0) + (last?.on_the_way_kobo ?? 0)
  const remaining = last?.remainder_kobo ?? 0
  const total = last?.available_kobo ?? 0
  const circumference = 2 * Math.PI * 40
  const arcs = [
    { kobo: wallets, colour: '#36a6f5' },
    { kobo: beneficiaries, colour: '#101828' },
    { kobo: remaining, colour: '#e3e6eb' },
  ]
  let offset = 0
  return (
    <Card
      title="Salary Partition"
      className="bg-gray-50"
      action={
        <Link to="/split-rules" className="text-sm text-brand-500">
          See rules ›
        </Link>
      }
    >
      <div className="flex flex-col items-center gap-5 rounded-xl bg-white p-5">
        <div className="relative size-48">
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#e3e6eb" strokeWidth="8" />
            {total > 0 &&
              arcs.map((arc) => {
                const length = (arc.kobo / total) * circumference
                const circle = (
                  <circle
                    key={arc.colour}
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke={arc.colour}
                    strokeWidth="8"
                    strokeDasharray={`${length} ${circumference - length}`}
                    strokeDashoffset={-offset}
                  />
                )
                offset += length
                return circle
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs">Salary Remaining</span>
            <span className="text-xl font-semibold">{naira(remaining)}</span>
            <span className="text-xs text-green-700">
              {total > 0 ? `${Math.round((remaining / total) * 100)}% Left` : '-% Left'}
            </span>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-3 text-sm">
          <Link to="/destinations" className="border-l-2 border-brand-500 pl-3">
            <span className="block font-medium">{naira(wallets)}</span>
            <span className="text-xs text-muted">Wallets</span>
          </Link>
          <Link to="/destinations" className="border-l-2 border-ink pl-3">
            <span className="block font-medium">{naira(beneficiaries)}</span>
            <span className="text-xs text-muted">Beneficiaries</span>
          </Link>
        </div>
      </div>
    </Card>
  )
}

const walletColours = ['bg-green-50', 'bg-orange-50', 'bg-violet-50', 'bg-sky-50']

function Wallets() {
  const wallets = useWallets()
  return (
    <Card
      title="Wallets"
      className="bg-gray-50"
      action={
        <Link to="/destinations" className="text-sm text-brand-500">
          ›
        </Link>
      }
    >
      {wallets.data?.length ? (
        <ul className="flex flex-col gap-2">
          {wallets.data.map((wallet, index) => (
            <li
              key={wallet.id}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${walletColours[index % walletColours.length]}`}
            >
              <span>
                <span className="block text-sm font-medium">{wallet.name}</span>
                <span className="text-xs text-muted">{label(wallet.category)}</span>
              </span>
              <span className="font-medium">{naira(wallet.balance_kobo)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-white p-6 text-center">
          <p className="font-medium">No wallet yet</p>
          <p className="text-sm text-muted">You have no wallet to display. Create a wallet.</p>
          <Link to="/destinations" className="mt-1 rounded-lg bg-brand-500 px-4 py-2 text-sm text-white">
            Create Wallet
          </Link>
        </div>
      )}
    </Card>
  )
}
