import type { ReactNode } from 'react'

/** A white panel with a title, and optionally something on the right of it. */
export function Card({
  title,
  action,
  children,
  className = '',
}: {
  title?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-medium">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

const tones = {
  green: 'bg-green-50 text-green-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  blue: 'bg-sky-50 text-sky-700',
  gray: 'bg-gray-100 text-gray-600',
} as const

export type Tone = keyof typeof tones

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}

/** A small select box with a label. */
export function SelectField({
  label,
  value,
  onChange,
  children,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
  error?: string
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        className={`h-12 rounded-lg border bg-white px-3 text-base font-normal text-ink focus:outline-2 focus:outline-brand-500 ${error ? 'border-red-500' : 'border-line'}`}
      >
        {children}
      </select>
      {error && <span className="text-sm font-normal text-red-600">{error}</span>}
    </label>
  )
}
