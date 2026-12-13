import { useState } from 'react'
import { label, useBeneficiaries, useWallets } from '@/modules/destinations'
import { AppPage } from '@/modules/identity'
import { fromApi } from '@/shared/errors/form-errors'
import { naira, toBasisPoints, toKobo } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Badge, Card, SelectField } from '@/shared/ui/card'
import { Modal } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import {
  type Allocation,
  type SplitRule,
  describe,
  useActivateRule,
  useCreateRule,
  usePauseRule,
  useRemoveRule,
  stepStatus,
  useRuleHistory,
  useRules,
  useUpdateRule,
} from '../application/splitting'
import { RunHistory } from './run-history'
import { RunNowButton } from './run-now'

export function SplitRulesPage() {
  const [adding, setAdding] = useState(false)
  return (
    <AppPage
      title="Split Rules"
      action={
        <div className="flex gap-3">
          <RunNowButton />
          <div className="w-40">
            <Button look="secondary" onClick={() => setAdding(true)}>
              + New rule
            </Button>
          </div>
        </div>
      }
    >
      {() => (
        <>
          <p className="text-sm text-muted">
            Active rules run in order of priority, 1 first. Percentages are of the whole salary. A rule that doesn't fit in
            what's left is skipped, never part-paid, and the rest stays in your salary account.
          </p>
          <Card title="Your rules">
            <RuleList />
          </Card>
          <Card title="Split history">
            <RunHistory />
          </Card>
          {adding && <RuleForm onClose={() => setAdding(false)} />}
        </>
      )}
    </AppPage>
  )
}

const statusTone = { active: 'green', paused: 'amber', draft: 'gray' } as const

function RuleList() {
  const rules = useRules()
  const activate = useActivateRule()
  const pause = usePauseRule()
  const remove = useRemoveRule()
  const [editing, setEditing] = useState<SplitRule>()
  const [history, setHistory] = useState<SplitRule>()
  if (rules.isPending) return <p className="text-muted">Loading…</p>
  if (rules.error) return <Alert>{rules.error.message}</Alert>
  if (rules.data.length === 0) return <p className="text-muted">No rules yet. Add one to start splitting your salary.</p>
  const failed = activate.error ?? pause.error ?? remove.error
  return (
    <div className="flex flex-col gap-3">
      <Alert>{failed?.message}</Alert>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr className="border-b border-line">
              <th className="py-2 font-normal">Priority</th>
              <th className="py-2 font-normal">Rule</th>
              <th className="py-2 font-normal">Destination</th>
              <th className="py-2 font-normal">Amount</th>
              <th className="py-2 font-normal">Status</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {rules.data.map((rule) => (
              <tr key={rule.id} className="border-b border-line last:border-0">
                <td className="py-3">{rule.priority}</td>
                <td className="py-3 font-medium">{rule.name}</td>
                <td className="py-3">
                  {rule.destination.name}
                  <span className="text-muted"> · {rule.destination.type}</span>
                </td>
                <td className="py-3">{describe(rule.allocation)}</td>
                <td className="py-3">
                  <Badge tone={statusTone[rule.status]}>{label(rule.status)}</Badge>
                </td>
                <td className="py-3 text-right whitespace-nowrap">
                  {rule.status === 'active' ? (
                    <button type="button" className="text-brand-500" onClick={() => pause.mutate(rule.id)}>
                      Pause
                    </button>
                  ) : (
                    <button type="button" className="text-brand-500" onClick={() => activate.mutate(rule.id)}>
                      {rule.status === 'draft' ? 'Turn on' : 'Resume'}
                    </button>
                  )}
                  <button type="button" className="ml-4 text-brand-500" onClick={() => setHistory(rule)}>
                    History
                  </button>
                  <button type="button" className="ml-4 text-brand-500" onClick={() => setEditing(rule)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ml-4 text-muted hover:text-red-600"
                    onClick={() => {
                      if (window.confirm(`Delete the rule "${rule.name}"? Its history stays.`)) remove.mutate(rule.id)
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <RuleForm rule={editing} onClose={() => setEditing(undefined)} />}
      {history && <History rule={history} onClose={() => setHistory(undefined)} />}
    </div>
  )
}

/** The amount as typed in the form: naira, or a percentage. */
function typed(allocation: Allocation): string {
  return allocation.method === 'fixed' ? String(allocation.amount_kobo / 100) : String(allocation.basis_points / 100)
}

/** A new rule, or changes to `rule`. A rule's destination can't change: that takes a new rule. */
function RuleForm({ rule, onClose }: { rule?: SplitRule; onClose: () => void }) {
  const wallets = useWallets()
  const beneficiaries = useBeneficiaries()
  const create = useCreateRule()
  const update = useUpdateRule()
  const saving = rule ? update : create
  const [name, setName] = useState(rule?.name ?? '')
  const [destination, setDestination] = useState(rule ? `${rule.destination.type}:${rule.destination.id}` : '')
  const [method, setMethod] = useState<Allocation['method']>(rule?.allocation.method ?? 'percentage')
  const [value, setValue] = useState(rule ? typed(rule.allocation) : '')
  const [priority, setPriority] = useState(String(rule?.priority ?? 1))
  const [valueError, setValueError] = useState<string>()
  const problem = saving.error ? fromApi(saving.error) : undefined
  const title = rule ? 'Edit split rule' : 'New split rule'

  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          let allocation: Allocation
          if (method === 'fixed') {
            const kobo = toKobo(value)
            if (!kobo) return setValueError('Enter an amount in naira, such as 50000.')
            allocation = { method, amount_kobo: kobo }
          } else {
            const points = toBasisPoints(value)
            if (!points || points > 10000) return setValueError('Enter a percentage from 0.01 to 100.')
            allocation = { method, basis_points: points }
          }
          setValueError(undefined)
          const details = { name: name.trim(), allocation, priority: Number(priority) }
          if (rule) {
            update.mutate({ id: rule.id, details }, { onSuccess: onClose })
          } else {
            const [type, id] = destination.split(':') as ['wallet' | 'beneficiary', string]
            create.mutate({ ...details, destination: { type, id } }, { onSuccess: onClose })
          }
        }}
      >
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm text-muted">
          {rule
            ? `It still sends to ${rule.destination.name}. An active rule stays active.`
            : "It starts as a draft. Turn it on when you're ready."}
        </p>
        <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} error={problem?.fields.name} />
        {!rule && (
          <SelectField label="Send to" value={destination} onChange={setDestination} error={problem?.fields.destination}>
            <option value="">Choose a wallet or beneficiary</option>
            <optgroup label="Wallets">
              {wallets.data?.map((wallet) => (
                <option key={wallet.id} value={`wallet:${wallet.id}`}>
                  {wallet.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Beneficiaries">
              {beneficiaries.data?.map((beneficiary) => (
                <option key={beneficiary.id} value={`beneficiary:${beneficiary.id}`}>
                  {beneficiary.name}
                </option>
              ))}
            </optgroup>
          </SelectField>
        )}
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="How much" value={method} onChange={(next) => setMethod(next as Allocation['method'])}>
            <option value="percentage">A percentage</option>
            <option value="fixed">A fixed amount</option>
          </SelectField>
          <TextField
            label={method === 'fixed' ? 'Amount (₦)' : 'Percentage (%)'}
            inputMode="decimal"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            error={valueError ?? problem?.fields.allocation}
          />
        </div>
        <SelectField label="Priority (1 runs first)" value={priority} onChange={setPriority} error={problem?.fields.priority}>
          {Array.from({ length: 10 }, (_, index) => (
            <option key={index + 1} value={String(index + 1)}>
              {index + 1}
            </option>
          ))}
        </SelectField>
        <Alert>{problem?.form}</Alert>
        <Button type="submit" disabled={!destination} busy={saving.isPending}>
          {rule ? 'Save changes' : 'Save rule'}
        </Button>
      </form>
    </Modal>
  )
}

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

/** What a rule did in each split it was part of. */
function History({ rule, onClose }: { rule: SplitRule; onClose: () => void }) {
  const history = useRuleHistory(rule.id)
  return (
    <Modal title={`History of ${rule.name}`} onClose={onClose} wide>
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-xl font-semibold">{rule.name}: past splits</h2>
        {history.isPending && <p className="text-muted">Loading…</p>}
        {history.error && <Alert>{history.error.message}</Alert>}
        {history.data?.steps.length === 0 && <p className="text-muted">This rule hasn't been part of a split yet.</p>}
        {!!history.data?.steps.length && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">When</th>
                  <th className="py-2 font-normal">Split</th>
                  <th className="py-2 text-right font-normal">Requested</th>
                  <th className="py-2 text-right font-normal">Amount</th>
                  <th className="py-2 pl-4 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.data.steps.map((step) => {
                  const status = stepStatus(step.status)
                  return (
                    <tr key={step.run_id} className="border-b border-line last:border-0">
                      <td className="py-2.5">{when.format(new Date(step.created_at))}</td>
                      <td className="py-2.5">{step.trigger === 'salary' ? 'Salary split' : 'Run now'}</td>
                      <td className="py-2.5 text-right">{naira(step.requested_kobo)}</td>
                      <td className="py-2.5 text-right font-medium">{naira(step.amount_kobo)}</td>
                      <td className="py-2.5 pl-4">
                        <Badge tone={status.tone}>{status.words}</Badge>
                        {step.available_kobo !== null && (
                          <span className="block text-xs text-muted">{naira(step.available_kobo)} was left</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  )
}
