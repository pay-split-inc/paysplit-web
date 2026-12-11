import { Navigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { type Me, useSession } from '../application/session'

/** Shows `children` to someone logged in, and sends anyone else to log in. */
export function SignedIn({ children }: { children: (me: Me) => ReactNode }) {
  const session = useSession()
  if (session.isPending) {
    return (
      <p role="status" className="p-8 text-center text-white/70">
        Loading…
      </p>
    )
  }
  if (session.error) {
    return (
      <p role="alert" className="p-8 text-center text-white">
        {session.error.message}
      </p>
    )
  }
  if (!session.data) return <Navigate to="/login" />
  return children(session.data)
}
