import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useInbox, useReadAll } from '../application/notifications'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

/** A bell with the unread count; opens the latest notifications, and marks them read. */
export function NotificationBell() {
  const inbox = useInbox()
  const readAll = useReadAll()
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const unread = inbox.data?.unread_count ?? 0

  // Clicking anywhere else closes it.
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!panel.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={panel} className="relative">
      <button
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open)
          if (!open && unread) readAll.mutate()
        }}
        className="relative grid size-9 place-items-center rounded-lg border border-line text-ink hover:bg-gray-50"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[0.65rem] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-2 shadow-xl">
          <p className="px-3 py-2 text-sm font-medium">Notifications</p>
          {!inbox.data?.notifications.length ? (
            <p className="px-3 pb-3 text-sm text-muted">Nothing yet. You'll hear when a salary arrives or a transfer finishes.</p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {inbox.data.notifications.map((note) => (
                <li key={note.id}>
                  <Link
                    to="/transactions"
                    onClick={() => setOpen(false)}
                    className={`block rounded-xl px-3 py-2.5 hover:bg-gray-50 ${note.read_at ? '' : 'bg-sky-50'}`}
                  >
                    <span className="block text-sm font-medium">{note.title}</span>
                    <span className="block text-sm text-muted">{note.body}</span>
                    <span className="block text-xs text-muted">{when.format(new Date(note.created_at))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
