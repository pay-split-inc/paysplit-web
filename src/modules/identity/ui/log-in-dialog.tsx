import { Link, useNavigate } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Logo } from '@/shared/ui/logo'
import { Modal, ModalHeading } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import { useLogIn } from '../application/session'
import { type FieldErrors, check, logInForm } from '../domain/sign-up'
import { fromApi } from '@/shared/errors/form-errors'

export function LogInDialog() {
  const navigate = useNavigate()
  const logIn = useLogIn()
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { data, errors } = check(logInForm, Object.fromEntries(new FormData(event.currentTarget)))
    setErrors(errors)
    setFormError(undefined)
    if (!data) return

    try {
      await logIn.mutateAsync(data)
      await navigate({ to: '/dashboard' })
    } catch (error) {
      const found = fromApi(error)
      setErrors(found.fields)
      setFormError(found.form)
    }
  }

  return (
    <Modal title="Log in" onClose={() => navigate({ to: '/' })}>
      <ModalHeading title="Welcome back!" mark={<Logo tone="dark" className="size-12" />}>
        Please enter your details, to log in to your account
      </ModalHeading>
      <form noValidate onSubmit={submit}>
        <div className="flex flex-col gap-5 px-6 pb-6">
          <Alert>{formError}</Alert>
          <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="Enter your email" error={errors.email} />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password}
          />
          <Link to="/forgot-password" className="-mt-2 self-end text-sm font-medium text-brand-500">
            Forgot password?
          </Link>
        </div>
        <footer className="flex flex-col gap-4 border-t border-line px-6 pt-6 pb-6">
          <Button type="submit" busy={logIn.isPending}>
            Confirm
          </Button>
          <p className="text-center text-base text-muted">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-500 underline underline-offset-4">
              Create One
            </Link>
          </p>
        </footer>
      </form>
    </Modal>
  )
}
