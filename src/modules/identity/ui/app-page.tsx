import { useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { NotificationBell } from '@/modules/notifications'
import { AppHeader } from '@/shared/ui/app-header'
import { type Me, useLogOut } from '../application/session'
import { SignedIn } from './signed-in'

/** A page for someone logged in: the header, a title, and what's under it. */
export function AppPage({
  title,
  action,
  children,
}: {
  title?: string
  action?: ReactNode
  children: (me: Me) => ReactNode
}) {
  const logOut = useLogOut()
  const navigate = useNavigate()
  return (
    <SignedIn>
      {(me) => (
        <div className="min-h-dvh bg-gray-50 text-ink">
          <AppHeader
            name={me.first_name}
            bell={<NotificationBell />}
            admin={me.role === 'admin'}
            onLogOut={() => logOut.mutate(undefined, { onSettled: () => navigate({ to: '/' }) })}
          />
          <main className="mx-auto flex max-w-[90rem] flex-col gap-5 px-6 py-6">
            {(title || action) && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                {title && <h1 className="text-2xl">{title}</h1>}
                {action}
              </div>
            )}
            {children(me)}
          </main>
        </div>
      )}
    </SignedIn>
  )
}
