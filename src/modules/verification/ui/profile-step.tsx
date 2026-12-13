import { type FormEvent, useState } from 'react'
import { useSetContact, type Me } from '@/modules/identity'
import { type FieldErrors, fromApi } from '@/shared/errors/form-errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

/** Country and phone. Identity checks are only for Nigeria so far. */
export function ProfileStep({ me, onDone }: { me: Me; onDone: () => void }) {
  const setContact = useSetContact()
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const local = me.phone?.replace(/^\+234/, '') ?? ''

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const phone = String(form.get('phone') ?? '').trim()
    setFormError(undefined)
    if (!phone) return setErrors({ phone: 'Enter your mobile number.' })
    setErrors({})
    try {
      await setContact.mutateAsync({ country: 'NG', phone: phone.startsWith('+') ? phone : `+234 ${phone}` })
      onDone()
    } catch (error) {
      const found = fromApi(error)
      setErrors(found.fields)
      setFormError(found.form)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="flex h-full flex-col gap-6">
      <div>
        <h2 className="text-2xl font-medium">Profile Basics</h2>
        <p className="mt-1 text-muted">Select your operating region and default currency for salary processing.</p>
      </div>
      <Alert>{formError}</Alert>
      <div className="flex flex-col gap-2">
        <label htmlFor="country" className="text-sm font-medium text-gray-700">
          Country
        </label>
        <select id="country" name="country" defaultValue="NG" className="h-12 rounded-lg border border-line bg-white px-3.5 text-ink">
          <option value="NG">Nigeria</option>
        </select>
        <p className="text-sm text-muted">Other countries are coming soon.</p>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="phone" className="text-sm font-medium text-gray-700">
          Mobile Phone Number
        </label>
        <div className={`flex h-12 overflow-hidden rounded-lg border bg-white focus-within:outline-2 focus-within:outline-brand-500 ${errors.phone ? 'border-red-500' : 'border-line'}`}>
          <span className="grid place-items-center border-r border-line px-3.5 text-ink">+234</span>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            defaultValue={local}
            placeholder="803 456 7890"
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className="min-w-0 flex-1 px-3.5 text-ink outline-none placeholder:text-muted"
          />
        </div>
        {errors.phone && (
          <p id="phone-error" className="text-sm text-red-600">
            {errors.phone}
          </p>
        )}
      </div>
      <Button type="submit" busy={setContact.isPending} className="mt-auto">
        Continue
      </Button>
    </form>
  )
}
