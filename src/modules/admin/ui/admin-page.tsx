import { Link, useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { SignedIn, useLogOut } from '@/modules/identity'
import { Logo } from '@/shared/ui/logo'

const pages = [
  { to: '/admin', label: 'Overview' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/payments', label: 'Salary payments' },
  { to: '/admin/audit', label: 'Audit log' },
] as const

/**
 * The admin area's frame. Anyone who isn't an administrator is told so; `children` is only
 * called for an administrator, so a page's data isn't even asked for otherwise.
 */
export function AdminPage({ title, children }: { title: string; children: () => ReactNode }) {
  const logOut = useLogOut()
  const navigate = useNavigate()
  return (
    <SignedIn>
      {(me) =>
        me.role !== 'admin' ? (
          <div className="grid min-h-dvh place-items-center bg-gray-50 p-6 text-center">
            <div>
              <p className="text-lg font-medium">This area is for administrators only.</p>
              <Link to="/dashboard" className="mt-2 inline-block text-brand-500">
                Back to your dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="min-h-dvh bg-gray-50 text-ink">
            <header className="bg-slate-900 text-white">
              <div className="mx-auto flex min-h-16 max-w-[90rem] flex-wrap items-center justify-between gap-4 px-4 py-2 sm:px-6">
                <Link to="/admin" className="flex items-center gap-2.5 font-medium">
                  <Logo className="size-7" /> Paysplit <span className="rounded bg-amber-400 px-1.5 text-xs text-slate-900">Admin</span>
                </Link>
                <nav aria-label="Admin" className="flex flex-wrap gap-5 text-sm">
                  {pages.map((page) => (
                    <Link
                      key={page.to}
                      to={page.to}
                      activeOptions={{ exact: page.to === '/admin' }}
                      className="text-white/70 hover:text-white"
                      activeProps={{ className: 'font-medium text-white!' }}
                    >
                      {page.label}
                    </Link>
                  ))}
                </nav>
                <span className="flex items-center gap-4 text-sm">
                  <span className="text-white/70">{me.email}</span>
                  <Link to="/dashboard" className="text-white/70 hover:text-white">
                    App
                  </Link>
                  <button
                    type="button"
                    className="text-white/70 hover:text-white"
                    onClick={() => logOut.mutate(undefined, { onSettled: () => navigate({ to: '/' }) })}
                  >
                    Log out
                  </button>
                </span>
              </div>
            </header>
            <main className="mx-auto flex max-w-[90rem] flex-col gap-5 px-4 py-6 sm:px-6">
              <h1 className="text-2xl">{title}</h1>
              {children()}
            </main>
          </div>
        )
      }
    </SignedIn>
  )
}
