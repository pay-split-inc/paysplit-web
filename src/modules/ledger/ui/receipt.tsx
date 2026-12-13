import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Badge } from '@/shared/ui/card'
import { Modal } from '@/shared/ui/modal'
import { type TransactionDetail, describe, useTransaction } from '../application/transactions'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'full', timeStyle: 'short' })

const kinds: Record<TransactionDetail['transaction']['kind'], string> = {
  salary_received: 'Salary received',
  wallet_allocation: 'Wallet allocation',
  wallet_return: 'Wallet to salary account',
  payout_started: 'Transfer to beneficiary',
  payout_completed: 'Transfer completed',
  payout_failed: 'Transfer returned',
}

/** Where the money came from and went, in words. */
function route(detail: TransactionDetail): [string, string] {
  const { kind, wallet_name: wallet, beneficiary_name: beneficiary } = detail.transaction
  const salary = 'Salary account'
  switch (kind) {
    case 'salary_received':
      return ['Your employer, through the payment provider', salary]
    case 'wallet_allocation':
      return [salary, `Wallet: ${wallet ?? ''}`]
    case 'wallet_return':
      return [`Wallet: ${wallet ?? ''}`, salary]
    case 'payout_started':
      return [salary, `Beneficiary: ${beneficiary ?? ''}`]
    case 'payout_completed':
      return ['Transfer on its way', `Beneficiary: ${beneficiary ?? ''}`]
    case 'payout_failed':
      return ['Failed transfer', salary]
  }
}

function status(detail: TransactionDetail) {
  if (detail.transfer_status === 'pending') return <Badge tone="amber">Pending</Badge>
  if (detail.transfer_status === 'failed') return <Badge tone="red">Failed, returned</Badge>
  return <Badge tone="green">Successful</Badge>
}

export function Receipt({ id, onClose }: { id: string; onClose: () => void }) {
  const found = useTransaction(id)
  return (
    <Modal title="Transaction receipt" onClose={onClose}>
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-xl font-semibold">Transaction receipt</h2>
        {found.isPending && <p className="text-muted">Loading…</p>}
        {found.error && <Alert>{found.error.message}</Alert>}
        {found.data && <ReceiptBody detail={found.data} />}
        {found.data && (
          <Button look="secondary" onClick={() => window.print()}>
            Print or save as PDF
          </Button>
        )}
      </div>
    </Modal>
  )
}

function ReceiptBody({ detail }: { detail: TransactionDetail }) {
  const { transaction } = detail
  const [from, to] = route(detail)
  const rows: [string, React.ReactNode][] = [
    ['Type', kinds[transaction.kind]],
    ['Status', <span key="status">{status(detail)}</span>],
    ['Date', when.format(new Date(transaction.created_at))],
    ['From', from],
    ['To', to],
    ['Split rule', detail.rule_name ?? '—'],
    ['Reference', <span key="reference" className="break-all font-mono text-xs">{detail.reference}</span>],
    ['Provider reference', detail.provider_reference ?? '—'],
    ['Fees', 'None: PaySplit pays the provider'],
    ['Transaction id', <span key="id" className="break-all font-mono text-xs">{transaction.id}</span>],
  ]
  return (
    <>
      <div className="rounded-xl bg-gray-50 p-4 text-center">
        <p className="text-sm text-muted">{describe(transaction).what}</p>
        <p className="mt-1 text-3xl font-semibold">{naira(transaction.amount_kobo)}</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        {rows.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-muted">{name}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
