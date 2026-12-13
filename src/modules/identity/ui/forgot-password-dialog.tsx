import { Link, useNavigate } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { fromApi } from '@/shared/errors/form-errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Logo } from '@/shared/ui/logo'
import { Modal, ModalHeading } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import { useForgotPassword, useResetPassword } from '../application/session'
import { CodeInput } from './code-input'

type Step = 'email' | 'code' | 'done'

/** Choosing a new password: an email address, then the emailed code and the new password. */
export function ForgotPasswordDialog() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')

  return (
    <Modal title="Reset your password" onClose={() => navigate({ to: '/' })}>
      {step === 'email' && (
        <EmailStep
          email={email}
          onEmail={setEmail}
          onSent={() => setStep('code')}
        />
      )}
      {step === 'code' && <CodeStep email={email} onDone={() => setStep('done')} />}
      {step === 'done' && (
        <>
          <ModalHeading title="Password changed" mark={<Logo tone="dark" className="size-12" />}>
            Log in with your new password. You've been signed out everywhere else.
          </ModalHeading>
          <div className="px-6 pb-8">
            <Button onClick={() => navigate({ to: '/login' })}>Log in</Button>
          </div>
        </>
      )}
    </Modal>
  )
}

function EmailStep({ email, onEmail, onSent }: { email: string; onEmail: (email: string) => void; onSent: () => void }) {
  const forgot = useForgotPassword()
  const [error, setError] = useState<string>()
  const problem = forgot.error ? fromApi(forgot.error) : undefined

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    setError(undefined)
    try {
      await forgot.mutateAsync(email.trim())
      onSent()
    } catch {
      // Shown from `forgot.error`.
    }
  }

  return (
    <>
      <ModalHeading title="Forgot your password?" mark={<Logo tone="dark" className="size-12" />}>
        Enter your email, and we'll send you a code to choose a new one.
      </ModalHeading>
      <form noValidate onSubmit={submit}>
        <div className="flex flex-col gap-5 px-6 pb-6">
          <Alert>{problem?.form}</Alert>
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => onEmail(event.target.value)}
            error={error ?? problem?.fields.email}
          />
        </div>
        <footer className="flex flex-col gap-4 border-t border-line px-6 pt-6 pb-6">
          <Button type="submit" busy={forgot.isPending}>
            Send code
          </Button>
          <p className="text-center text-base text-muted">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-brand-500 underline underline-offset-4">
              Log in
            </Link>
          </p>
        </footer>
      </form>
    </>
  )
}

function CodeStep({ email, onDone }: { email: string; onDone: () => void }) {
  const reset = useResetPassword()
  const resend = useForgotPassword()
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [errors, setErrors] = useState<{ code?: string; password?: string; again?: string }>({})
  const [formError, setFormError] = useState<string>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found: typeof errors = {}
    if (!/^\d{6}$/.test(code)) found.code = 'Enter the 6-digit code.'
    if (!password) found.password = 'Choose a new password.'
    else if (password !== again) found.again = "The passwords don't match."
    setErrors(found)
    setFormError(undefined)
    if (Object.keys(found).length) return
    try {
      await reset.mutateAsync({ email, code, password })
      onDone()
    } catch (error) {
      const problem = fromApi(error)
      setErrors({ code: problem.fields.code, password: problem.fields.password })
      setFormError(problem.form)
    }
  }

  return (
    <>
      <ModalHeading title="Choose a new password" mark={<Logo tone="dark" className="size-12" />}>
        If {email} has an account, we've sent it a code.
      </ModalHeading>
      <form noValidate onSubmit={submit} className="flex flex-col gap-5 px-6 pb-8">
        <Alert>{formError}</Alert>
        <CodeInput label="The 6-digit code" value={code} onChange={setCode} error={errors.code} />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        <TextField
          label="New password again"
          type="password"
          autoComplete="new-password"
          value={again}
          onChange={(event) => setAgain(event.target.value)}
          error={errors.again}
        />
        <p className="text-center text-sm text-muted" role="status">
          {resend.isSuccess ? (
            'A new code is on its way.'
          ) : (
            <>
              Didn’t get a code?{' '}
              <button
                type="button"
                onClick={() => resend.mutate(email)}
                disabled={resend.isPending}
                className="underline underline-offset-2 hover:text-ink"
              >
                Send another
              </button>
              .
            </>
          )}
        </p>
        <Button type="submit" busy={reset.isPending}>
          Change password
        </Button>
      </form>
    </>
  )
}
