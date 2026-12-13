import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  forgotPassword,
  resetPassword,
  type Credentials,
  type Me,
  type NewAccount,
  getMe,
  logIn,
  logOut,
  resendCode,
  resume,
  setContact,
  signUp,
  verifyEmail,
} from '../infrastructure/auth-api'

export type { Me }

const SESSION = ['identity', 'session'] as const

/** Who is logged in, or `null`. Asked once per page load. */
export function useSession() {
  return useQuery({
    queryKey: SESSION,
    queryFn: async (): Promise<Me | null> => ((await resume()) ? getMe() : null),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })
}

// Between signing up and entering the code. Only in memory: a password is never stored.
let waiting: Credentials | null = null

/** The address a code was sent to, if this tab signed up. */
export function waitingEmail() {
  return waiting?.email ?? null
}

export function useSignUp() {
  return useMutation({
    mutationFn: async (account: NewAccount) => {
      await signUp(account)
      waiting = { email: account.email, password: account.password }
    },
  })
}

/** Confirms the code, then logs in with the details from signing up. */
export function useVerifyEmail() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) => {
      if (!waiting) throw new Error('nothing to verify')
      await verifyEmail(waiting, code)
      await logIn(waiting)
      waiting = null
      return getMe()
    },
    onSuccess: (me) => client.setQueryData(SESSION, me),
  })
}

export function useResendCode() {
  return useMutation({
    mutationFn: async () => {
      if (waiting) await resendCode(waiting.email)
    },
  })
}

export function useForgotPassword() {
  return useMutation({ mutationFn: (email: string) => forgotPassword(email) })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ email, code, password }: { email: string; code: string; password: string }) =>
      resetPassword(email, code, password),
  })
}

export function useLogIn() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      await logIn(credentials)
      return getMe()
    },
    onSuccess: (me) => client.setQueryData(SESSION, me),
  })
}

/** Forgets everything cached about the user, as well as the session. */
export function useLogOut() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: logOut,
    onSettled: () => {
      client.clear()
      client.setQueryData(SESSION, null)
    },
  })
}

/** Saves country and phone. The answer is the user, so it updates who's logged in. */
export function useSetContact() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: setContact,
    onSuccess: (me) => client.setQueryData(SESSION, me),
  })
}
