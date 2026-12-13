import { Navigate, useNavigate } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Logo } from '@/shared/ui/logo'
import { Modal, ModalHeading } from '@/shared/ui/modal'
import { useResendCode, useVerifyEmail, waitingEmail } from '../application/session'
import { check, codeForm } from '../domain/sign-up'
import { fromApi } from '@/shared/errors/form-errors'
import { CodeInput } from './code-input'

export function VerifyEmailDialog() {
  const navigate = useNavigate()
  const verify = useVerifyEmail()
  const resend = useResendCode()
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const email = waitingEmail()

  // The password is only kept in this tab's memory, so after a reload, start again.
  if (!email) return <Navigate to="/register" />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { errors } = check(codeForm, { code })
    setCodeError(errors.code)
    setFormError(undefined)
    if (errors.code) return
    try {
      await verify.mutateAsync(code)
      await navigate({ to: '/welcome' })
    } catch (error) {
      setFormError(fromApi(error).form)
    }
  }

  return (
    <Modal title="Check your email" onClose={() => navigate({ to: '/' })}>
      <ModalHeading title="Please check your email" mark={<Logo tone="dark" className="size-12" />}>
        We've sent a code to {email}
      </ModalHeading>
      <form noValidate onSubmit={submit} className="flex flex-col gap-6 px-6 pb-8">
        <Alert>{formError}</Alert>
        <CodeInput label="The 6-digit code" value={code} onChange={setCode} error={codeError} />
        <p className="text-center text-sm text-muted" role="status">
          {resend.isSuccess ? (
            'A new code is on its way.'
          ) : (
            <>
              Didn’t get a code?{' '}
              <button
                type="button"
                onClick={() => resend.mutate()}
                disabled={resend.isPending}
                className="underline underline-offset-2 hover:text-ink"
              >
                Click to resend
              </button>
              .
            </>
          )}
        </p>
        {resend.error && <Alert>{fromApi(resend.error).form}</Alert>}
        <Button type="submit" busy={verify.isPending}>
          Verify email
        </Button>
      </form>
    </Modal>
  )
}
