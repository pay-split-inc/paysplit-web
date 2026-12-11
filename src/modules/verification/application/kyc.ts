import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  type IdType,
  type Verification,
  getVerification,
  submitIdentity,
  submitSelfie,
} from '../infrastructure/kyc-api'

export type { IdType, Verification }

const KYC = ['verification'] as const

export function useVerification() {
  return useQuery({ queryKey: KYC, queryFn: getVerification })
}

export function useSubmitIdentity() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ idType, number }: { idType: IdType; number: string }) => submitIdentity(idType, number),
    onSuccess: (found) => client.setQueryData(KYC, found),
  })
}

export function useSubmitSelfie() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: submitSelfie,
    onSuccess: (found) => client.setQueryData(KYC, found),
  })
}

/** Which step to show, from what the API says. */
export type Step = 'profile' | 'identity' | 'liveness' | 'approved' | 'rejected'

export function stepFor(profileDone: boolean, kyc: Verification): Step {
  if (kyc.status === 'approved') return 'approved'
  if (kyc.status === 'rejected') return 'rejected'
  if (!profileDone) return 'profile'
  if (kyc.status === 'not_started') return 'identity'
  return 'liveness'
}
