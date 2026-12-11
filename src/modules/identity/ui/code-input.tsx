import { useId } from 'react'

const DIGITS = 6

/**
 * One real input, drawn as six boxes. Pasting a code and the phone's code suggestion both
 * work, and a screen reader hears one field.
 */
export function CodeInput({ value, onChange, label, error }: { value: string; onChange: (code: string) => void; label: string; error?: string }) {
  const id = useId()
  return (
    <div className="flex flex-col items-center gap-3">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <div className="flex gap-3" aria-hidden="true">
          {Array.from({ length: DIGITS }, (_, index) => {
            const current = index === Math.min(value.length, DIGITS - 1)
            return (
              <div
                key={index}
                className={`grid size-14 place-items-center rounded-lg border text-3xl font-medium text-ink sm:size-20 sm:text-4xl ${current ? 'border-brand-500' : 'border-line'}`}
              >
                {value[index] ?? ''}
              </div>
            )
          })}
        </div>
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, DIGITS))}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={DIGITS}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="absolute inset-0 size-full cursor-text opacity-0"
          autoFocus
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
