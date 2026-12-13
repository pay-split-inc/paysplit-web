import { Link } from '@tanstack/react-router'
import { Logo } from './logo'

const pages = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/split-rules', label: 'Split Rules' },
] as const

/** The bar across the top of every page for someone logged in. */
export function AppHeader({ name, onLogOut }: { name: string; onLogOut?: () => void }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-6 px-6">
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
        <span className="flex items-center gap-3">
          <Link
            to="/settings"
            title="Profile & Settings"
            className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm text-ink hover:bg-gray-50"
          >
            <span className="grid size-6 place-items-center rounded-full bg-brand-500 text-xs font-semibold text-white" aria-hidden="true">
              {name.slice(0, 1).toUpperCase()}
            </span>
            {name}
          </Link>
          {onLogOut && (
            <button type="button" onClick={onLogOut} className="text-sm text-muted hover:text-ink">
              Log out
            </button>
          )}
        </span>
      </div>
    </header>
  )
}
