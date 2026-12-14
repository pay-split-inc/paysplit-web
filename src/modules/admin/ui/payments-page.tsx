import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Badge, Card, SelectField } from '@/shared/ui/card'
import { usePayments } from '../application/admin'
import { AdminPage } from './admin-page'

type Status = '' | 'pending' | 'received' | 'failed'
const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
const tones = { pending: 'amber', received: 'green', failed: 'red' } as const

export function PaymentsPage() {
  return <AdminPage title="Salary payments">{() => <Payments />}</AdminPage>
}

function Payments() {
  const [status, setStatus] = useState<Status>('')
  const payments = usePayments(status)
  return (
    <>
      <div className="w-60">
        <SelectField label="Status" value={status} onChange={(value) => setStatus(value as Status)}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="received">Received</option>
          <option value="failed">Failed</option>
        </SelectField>
      </div>
      <Card>
        {payments.isPending && <p className="text-muted">Loading…</p>}
        {payments.error && <Alert>{payments.error.message}</Alert>}
        {payments.data?.length === 0 && <p className="text-muted">No payments.</p>}
        {!!payments.data?.length && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">When</th>
                  <th className="py-2 font-normal">User</th>
                  <th className="py-2 font-normal">Status</th>
                  <th className="py-2 text-right font-normal">Asked for</th>
                  <th className="py-2 text-right font-normal">Arrived</th>
                  <th className="py-2 text-right font-normal">Provider fee</th>
                  <th className="py-2 pl-4 font-normal">Provider reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.data.map((payment) => (
                  <tr key={payment.id} className="border-b border-line last:border-0">
                    <td className="py-2">{when.format(new Date(payment.created_at))}</td>
                    <td className="py-2">
                      <Link to="/admin/users/$id" params={{ id: payment.user_id }} className="text-brand-600 hover:underline">
                        {payment.email}
                      </Link>
                    </td>
                    <td className="py-2">
                      <Badge tone={tones[payment.status]}>{payment.status}</Badge>
                    </td>
                    <td className="py-2 text-right">{naira(payment.requested_kobo)}</td>
                    <td className="py-2 text-right">{payment.amount_kobo === null ? '—' : naira(payment.amount_kobo)}</td>
                    <td className="py-2 text-right">{payment.fee_kobo === null ? '—' : naira(payment.fee_kobo)}</td>
                    <td className="py-2 pl-4 font-mono text-xs">{payment.provider_reference ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
