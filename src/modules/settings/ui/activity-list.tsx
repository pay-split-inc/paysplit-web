import { Alert } from '@/shared/ui/alert'
import { describe, device, isWarning, useActivity } from '../application/activity'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

/** The account's audit trail, newest first. */
export function ActivityList({ limit }: { limit?: number }) {
  const activity = useActivity()
  if (activity.isPending) return <p className="text-muted">Loading…</p>
  if (activity.error) return <Alert>{activity.error.message}</Alert>
  if (activity.data.length === 0) return <p className="text-muted">Nothing yet.</p>
  return (
    <ul className="flex flex-col divide-y divide-line">
      {activity.data.slice(0, limit).map((event, index) => {
        const warning = isWarning(event)
        return (
          <li key={`${event.created_at}-${index}`} className="flex items-start justify-between gap-4 py-3">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`mt-1.5 size-2 shrink-0 rounded-full ${warning ? 'bg-red-500' : 'bg-green-500'}`}
              />
              <div>
                <p className={`font-medium ${warning ? 'text-red-700' : ''}`}>{describe(event)}</p>
                <p className="text-sm text-muted">
                  {device(event.user_agent)}
                  {event.ip && ` · ${event.ip}`}
                  {event.reason && ` · ${event.reason.replaceAll('_', ' ')}`}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-sm text-muted">{when.format(new Date(event.created_at))}</span>
          </li>
        )
      })}
    </ul>
  )
}
