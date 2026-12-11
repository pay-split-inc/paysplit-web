import { Link, useNavigate } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Logo } from '@/shared/ui/logo'
import { Modal, ModalHeading } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import { useSignUp } from '../application/session'
import { type FieldErrors, PASSWORD_MIN, check, signUpForm } from '../domain/sign-up'
import { fromApi } from '@/shared/errors/form-errors'

export function SignUpDialog() {
  const navigate = useNavigate()
  const signUp = useSignUp()
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { data, errors } = check(signUpForm, Object.fromEntries(new FormData(event.currentTarget)))
    setErrors(errors)
    setFormError(undefined)
    if (!data) return

    const { confirm_password: _, ...account } = data
    try {
      await signUp.mutateAsync(account)
      await navigate({ to: '/verify-email' })
    } catch (error) {
      const found = fromApi(error)
      setErrors(found.fields)
      setFormError(found.form)
    }
  }

  return (
    <Modal title="Create an account" onClose={() => navigate({ to: '/' })}>
      <ModalHeading title="Create an account" mark={<Logo tone="dark" className="size-12" />}>
        Enter your details to create your account
      </ModalHeading>
      <form noValidate onSubmit={submit}>
        <div className="flex flex-col gap-5 px-6 pb-6">
          <Alert>{formError}</Alert>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="First Name" name="first_name" autoComplete="given-name" placeholder="Enter first name" error={errors.first_name} />
            <TextField label="Last Name" name="last_name" autoComplete="family-name" placeholder="Enter last name" error={errors.last_name} />
          </div>
          <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="Enter your email" error={errors.email} />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder={`At least ${PASSWORD_MIN} characters`}
            error={errors.password}
          />
          <TextField
            label="Confirm Password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            placeholder="Enter it again"
            error={errors.confirm_password}
          />
        </div>
        <footer className="flex flex-col gap-4 border-t border-line px-6 pt-6 pb-6">
          <Button type="submit" busy={signUp.isPending}>
            Confirm
          </Button>
          <p className="text-center text-base text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-500 underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </footer>
      </form>
    </Modal>
  )
}
