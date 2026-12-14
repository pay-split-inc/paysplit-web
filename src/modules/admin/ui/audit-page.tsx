import { useState } from 'react'
import { device, eventKinds, eventName } from '@/modules/settings'
import { Alert } from '@/shared/ui/alert'
import { Badge, Card, SelectField } from '@/shared/ui/card'
import { useAudit } from '../application/admin'
import { AdminPage } from './admin-page'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
const tones = { success: 'green', failure: 'red', denied: 'amber' } as const

export function AuditPage() {
  return <AdminPage title="Audit log">{() => <Audit />}</AdminPage>
}

function Audit() {
  const [event, setEvent] = useState('')
  const [typed, setTyped] = useState('')
  const [email, setEmail] = useState('')
  const audit = useAudit(event, email)
  return (
    <>
      <p className="text-sm text-muted">
        Every security event and administrator action, across all users, newest first. Nothing here can be changed or
        deleted.
      </p>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(submitted) => {
          submitted.preventDefault()
          setEmail(typed)
        }}
      >
        <div className="w-72">
          <SelectField label="Event" value={event} onChange={setEvent}>
            <option value="">All events</option>
            {eventKinds.map((kind) => (
              <option key={kind} value={kind}>
                {eventName(kind)}
              </option>
            ))}
          </SelectField>
        </div>
        <input
          type="search"
          aria-label="Filter by account email"
          placeholder="Account email"
          value={typed}
          onChange={(change) => setTyped(change.target.value)}
          className="h-12 w-64 rounded-lg border border-line bg-white px-3"
        />
        <button type="submit" className="h-12 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white">
          Filter
        </button>
      </form>
      <Card>
        {audit.isPending && <p className="text-muted">Loading…</p>}
        {audit.error && <Alert>{audit.error.message}</Alert>}
        {audit.data?.length === 0 && <p className="text-muted">No events match.</p>}
        {!!audit.data?.length && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">When</th>
                  <th className="py-2 font-normal">Event</th>
                  <th className="py-2 font-normal">Outcome</th>
                  <th className="py-2 font-normal">Account</th>
                  <th className="py-2 font-normal">By</th>
                  <th className="py-2 font-normal">From</th>
                </tr>
              </thead>
              <tbody>
                {audit.data.map((entry, index) => (
                  <tr key={`${entry.created_at}-${index}`} className="border-b border-line last:border-0 align-top">
                    <td className="py-2 whitespace-nowrap">{when.format(new Date(entry.created_at))}</td>
                    <td className="py-2">
                      {eventName(entry.event)}
                      {entry.reason && <span className="block text-xs text-muted">{entry.reason.replaceAll('_', ' ')}</span>}
                    </td>
                    <td className="py-2">
                      <Badge tone={tones[entry.outcome]}>{entry.outcome}</Badge>
                    </td>
                    <td className="py-2">{entry.subject_email ?? '—'}</td>
                    <td className="py-2">
                      {entry.actor_type === 'admin' ? `Admin ${entry.actor_email ?? ''}` : entry.actor_type}
                    </td>
                    <td className="py-2 text-muted">
                      {device(entry.user_agent)}
                      {entry.ip && <span className="block text-xs">{entry.ip}</span>}
                    </td>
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
