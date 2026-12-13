import type { ButtonHTMLAttributes } from 'react'

type Look = 'primary' | 'secondary'

const looks: Record<Look, string> = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 disabled:bg-brand-500/50',
  secondary: 'border border-line bg-white text-ink hover:bg-gray-50 disabled:text-muted',
}

/** `busy` keeps the button's size and stops a second click while the first is working. */
export function Button({
  look = 'primary',
  busy = false,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look; busy?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      aria-busy={busy || undefined}
      className={`h-12 w-full rounded-lg px-4 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed ${looks[look]} ${className}`}
    >
      {busy ? 'Please wait…' : children}
    </button>
  )
}
