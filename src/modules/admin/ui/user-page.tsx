import { useParams } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { StepsTable, runStatus } from '@/modules/splitting'
import { fromApi } from '@/shared/errors/form-errors'
import { naira, percent, toKobo } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Badge, Card } from '@/shared/ui/card'
import { Modal } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import { type UserDetail, kyc, notEligible, usePayIn, useRun, useUser } from '../application/admin'
import { AdminPage } from './admin-page'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

export function UserPage() {
  const { id } = useParams({ strict: false }) as { id: string }
  return <AdminPage title="User">{() => <User id={id} />}</AdminPage>
}

function User({ id }: { id: string }) {
  const user = useUser(id)
  return (
    <>
      {user.isPending && <p className="text-muted">Loading…</p>}
      {user.error && <Alert>{user.error.message}</Alert>}
      {user.data && <Detail id={id} detail={user.data} />}
    </>
  )
}

function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-muted">{name}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Detail({ id, detail }: { id: string; detail: UserDetail }) {
  const { user, verification, salary_account: account } = detail
  const status = kyc(user.kyc_status)
  const [run, setRun] = useState<string>()
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xl font-medium">
          {user.first_name} {user.last_name}
        </p>
        <span className="text-muted">{user.email}</span>
        <Badge tone={status.tone}>KYC: {status.words}</Badge>
        <Badge tone={user.status === 'active' ? 'green' : 'gray'}>{user.status}</Badge>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Verification">
          <Rows
            rows={[
              ['Status', status.words],
              ['Checked with', verification.id_type?.toUpperCase() ?? '—'],
              ['Number', verification.masked_id ?? '—'],
            ]}
          />
        </Card>
        <Card title="Salary account">
          {account ? (
            <Rows
              rows={[
                ['Number', account.account_number],
                ['Bank', account.bank_name],
                ['Balance', naira(account.balance_kobo)],
                ['Pay day', account.expected_pay_day ? `Day ${account.expected_pay_day}` : 'Not set'],
              ]}
            />
          ) : (
            <p className="text-sm text-muted">Not opened.</p>
          )}
        </Card>
        <PayIn id={id} detail={detail} />
      </div>

      <Card title="Salary payments">
        {detail.salary_payments.length === 0 ? (
          <p className="text-sm text-muted">None yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th className="py-2 font-normal">When</th>
                <th className="py-2 font-normal">Status</th>
                <th className="py-2 text-right font-normal">Asked for</th>
                <th className="py-2 text-right font-normal">Arrived</th>
              </tr>
            </thead>
            <tbody>
              {detail.salary_payments.map((payment) => (
                <tr key={payment.id} className="border-b border-line last:border-0">
                  <td className="py-2">{when.format(new Date(payment.created_at))}</td>
                  <td className="py-2 capitalize">{payment.status}</td>
                  <td className="py-2 text-right">{naira(payment.requested_kobo)}</td>
                  <td className="py-2 text-right">{payment.amount_kobo === null ? '—' : naira(payment.amount_kobo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Wallets">
          {detail.wallets.length === 0 && <p className="text-sm text-muted">None.</p>}
          <ul className="divide-y divide-line text-sm">
            {detail.wallets.map((wallet) => (
              <li key={wallet.id} className="flex justify-between py-2">
                <span>
                  {wallet.name} <span className="text-muted">· {wallet.category}</span>
                </span>
                <span className="font-medium">{naira(wallet.balance_kobo)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Beneficiaries">
          {detail.beneficiaries.length === 0 && <p className="text-sm text-muted">None.</p>}
          <ul className="divide-y divide-line text-sm">
            {detail.beneficiaries.map((beneficiary) => (
              <li key={beneficiary.id} className="py-2">
                {beneficiary.name} <span className="text-muted">· {beneficiary.category}</span>
                <span className="block text-muted">
                  {beneficiary.bank_name} {beneficiary.masked_account_number}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Split rules">
        {detail.split_rules.length === 0 ? (
          <p className="text-sm text-muted">None.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th className="py-2 font-normal">Priority</th>
                <th className="py-2 font-normal">Rule</th>
                <th className="py-2 font-normal">Destination</th>
                <th className="py-2 font-normal">Amount</th>
                <th className="py-2 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {detail.split_rules.map((rule) => (
                <tr key={rule.id} className="border-b border-line last:border-0">
                  <td className="py-2">{rule.priority}</td>
                  <td className="py-2">{rule.name}</td>
                  <td className="py-2">
                    {rule.destination.name} <span className="text-muted">· {rule.destination.type}</span>
                  </td>
                  <td className="py-2">
                    {rule.allocation.method === 'fixed'
                      ? naira(rule.allocation.amount_kobo)
                      : percent(rule.allocation.basis_points)}
                  </td>
                  <td className="py-2 capitalize">{rule.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card title="Split history">
        {detail.split_runs.length === 0 && <p className="text-sm text-muted">No splits yet.</p>}
        <ul className="divide-y divide-line text-sm">
          {detail.split_runs.map((split) => {
            const tone = runStatus(split.status)
            return (
              <li key={split.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <button type="button" className="text-left text-brand-600 hover:underline" onClick={() => setRun(split.id)}>
                  {split.trigger === 'salary' ? 'Salary split' : 'Run now'} · {when.format(new Date(split.created_at))}
                </button>
                <span className="flex flex-wrap items-center gap-4">
                  <span>Used {naira(split.available_kobo)}</span>
                  <span className="text-muted">Left {naira(split.remainder_kobo)}</span>
                  <Badge tone={tone.tone}>{tone.words}</Badge>
                </span>
              </li>
            )
          })}
        </ul>
      </Card>
      {run && <RunModal id={run} onClose={() => setRun(undefined)} />}
    </>
  )
}

function RunModal({ id, onClose }: { id: string; onClose: () => void }) {
  const run = useRun(id)
  return (
    <Modal title="Split" onClose={onClose} wide>
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-xl font-semibold">Split, step by step</h2>
        {run.isPending && <p className="text-muted">Loading…</p>}
        {run.error && <Alert>{run.error.message}</Alert>}
        {run.data && (
          <>
            <p className="text-sm text-muted">
              {naira(run.data.run.available_kobo)} shared: {naira(run.data.run.to_wallets_kobo)} to wallets,{' '}
              {naira(run.data.run.to_beneficiaries_kobo)} sent, {naira(run.data.run.on_the_way_kobo)} on the way,{' '}
              {naira(run.data.run.remainder_kobo)} left.
            </p>
            <StepsTable steps={run.data.steps} />
          </>
        )}
      </div>
    </Modal>
  )
}

/** A test salary for this user, only when they can receive one. */
function PayIn({ id, detail }: { id: string; detail: UserDetail }) {
  const pay = usePayIn(id)
  const [amount, setAmount] = useState('250000')
  const [invalid, setInvalid] = useState<string>()
  const blocked = notEligible(detail.user)
  const active = detail.split_rules.filter((rule) => rule.status === 'active')
  const problem = pay.error ? fromApi(pay.error) : undefined
  return (
    <Card title="Test salary pay-in">
      {blocked ? (
        <p className="text-sm text-muted">Not available: {blocked}</p>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            const kobo = toKobo(amount)
            if (!kobo) return setInvalid('Enter an amount in naira.')
            setInvalid(undefined)
            pay.mutate(kobo)
          }}
        >
          <p className="text-sm text-muted">
            {active.length
              ? `It will be split by ${active.length} active rule${active.length === 1 ? '' : 's'}, shown below.`
              : 'No rule is active, so it will all stay in the salary account.'}
          </p>
          <TextField label="Amount (₦)" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} error={invalid ?? problem?.fields.amount_kobo} />
          <Alert>{problem?.form}</Alert>
          {pay.isSuccess && (
            <p role="status" className="text-sm text-amber-700">
              Asked for. It shows as pending until the provider confirms it, then the split appears below.
            </p>
          )}
          <Button type="submit" busy={pay.isPending}>
            Pay in
          </Button>
        </form>
      )}
    </Card>
  )
}
