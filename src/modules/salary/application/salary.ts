import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  type SalaryAccount,
  type SalaryPayment,
  getSalaryAccount,
  listPayments,
  openSalaryAccount,
  setPayDay,
  startTestPayment,
} from '../infrastructure/salary-api'

export type { SalaryAccount, SalaryPayment }

const ACCOUNT = ['salary-account'] as const
const PAYMENTS = ['salary-payments'] as const

export function useSalaryAccount() {
  return useQuery({ queryKey: ACCOUNT, queryFn: getSalaryAccount })
}

export function useOpenSalaryAccount() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (bvn?: string) => openSalaryAccount(bvn),
    onSuccess: (account) => client.setQueryData(ACCOUNT, account),
  })
}

/** Checked every few seconds while a payment is on its way, so it shows when it lands. */
export function useSalaryPayments() {
  return useQuery({
    queryKey: PAYMENTS,
    queryFn: listPayments,
    refetchInterval: (query) => (query.state.data?.some((payment) => payment.status === 'pending') ? 5000 : false),
  })
}

export function useTestPayment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: startTestPayment,
    onSuccess: () => client.invalidateQueries({ queryKey: PAYMENTS }),
  })
}

export function useSetPayDay() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: setPayDay,
    onSuccess: (account) => client.setQueryData(ACCOUNT, account),
  })
}
