import { Link } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { Logo } from './logo'

const pages = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/split-rules', label: 'Split Rules' },
] as const

/** The bar across the top of every page for someone logged in. `bell`: shown by the name. */
export function AppHeader({
  name,
  onLogOut,
  bell,
  admin = false,
}: {
  name: string
  onLogOut?: () => void
  bell?: ReactNode
  /** Shows a link to the admin area. */
  admin?: boolean
}) {
  const [menu, setMenu] = useState(false)
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/dashboard" className="flex items-center gap-2.5 font-medium text-ink">
          <Logo className="size-7" /> Paysplit
        </Link>
        <nav aria-label="Main" className="hidden h-full items-stretch gap-6 text-sm md:flex">
          {pages.map((page) => (
            <Link
              key={page.to}
              to={page.to}
              className="flex items-center border-b-2 border-transparent text-muted hover:text-ink"
              activeProps={{ className: 'border-brand-500! font-medium text-ink!' }}
            >
              {page.label}
            </Link>
          ))}
        </nav>
        <span className="flex items-center gap-2 sm:gap-3">
          {admin && (
            <Link to="/admin" className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white">
              Admin
            </Link>
          )}
          {bell}
          <Link
            to="/settings"
            title="Profile & Settings"
            className="flex h-9 items-center gap-2 rounded-lg border border-line px-2 text-sm text-ink hover:bg-gray-50 sm:px-3"
          >
            <span className="grid size-6 place-items-center rounded-full bg-brand-500 text-xs font-semibold text-white" aria-hidden="true">
              {name.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden sm:inline">{name}</span>
          </Link>
          {onLogOut && (
            <button type="button" onClick={onLogOut} className="hidden text-sm text-muted hover:text-ink sm:block">
              Log out
            </button>
          )}
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg border border-line md:hidden"
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu(!menu)}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menu ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </span>
      </div>
      {menu && (
        <nav id="mobile-menu" aria-label="Main" className="flex flex-col border-t border-line px-4 py-2 md:hidden">
          {pages.map((page) => (
            <Link
              key={page.to}
              to={page.to}
              onClick={() => setMenu(false)}
              className="rounded-lg px-3 py-3 text-muted"
              activeProps={{ className: 'bg-sky-50 font-medium text-ink!' }}
            >
              {page.label}
            </Link>
          ))}
          <Link to="/settings" onClick={() => setMenu(false)} className="rounded-lg px-3 py-3 text-muted">
            Profile & Settings
          </Link>
          {onLogOut && (
            <button type="button" onClick={onLogOut} className="rounded-lg px-3 py-3 text-left text-muted">
              Log out
            </button>
          )}
        </nav>
      )}
    </header>
  )
}
