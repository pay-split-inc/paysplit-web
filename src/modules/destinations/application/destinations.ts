import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  type BankAccount,
  type Beneficiary,
  type BeneficiaryCategory,
  type NewBeneficiary,
  type Wallet,
  type WalletCategory,
  type WalletDetails,
  createBeneficiary,
  createWallet,
  listBanks,
  listBeneficiaries,
  listWallets,
  lookUpAccount,
  removeBeneficiary,
  removeWallet,
} from '../infrastructure/destinations-api'

export type { Beneficiary, BeneficiaryCategory, Wallet, WalletCategory }

const WALLETS = ['wallets'] as const
const BENEFICIARIES = ['beneficiaries'] as const

export const walletCategories: WalletCategory[] = [
  'savings',
  'emergency',
  'rent',
  'bills',
  'education',
  'travel',
  'investment',
  'other',
]
export const beneficiaryCategories: BeneficiaryCategory[] = [
  'family',
  'personal',
  'rent',
  'utilities',
  'education',
  'bills',
  'other',
]

export function useWallets() {
  return useQuery({ queryKey: WALLETS, queryFn: listWallets })
}

export function useCreateWallet() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (details: WalletDetails) => createWallet(details),
    onSuccess: () => client.invalidateQueries({ queryKey: WALLETS }),
  })
}

export function useRemoveWallet() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: removeWallet,
    onSuccess: () => client.invalidateQueries({ queryKey: WALLETS }),
  })
}

export function useBeneficiaries() {
  return useQuery({ queryKey: BENEFICIARIES, queryFn: listBeneficiaries })
}

export function useCreateBeneficiary() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (details: NewBeneficiary) => createBeneficiary(details),
    onSuccess: () => client.invalidateQueries({ queryKey: BENEFICIARIES }),
  })
}

export function useRemoveBeneficiary() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: removeBeneficiary,
    onSuccess: () => client.invalidateQueries({ queryKey: BENEFICIARIES }),
  })
}

export function useBanks() {
  return useQuery({ queryKey: ['banks'], queryFn: listBanks, staleTime: 60 * 60 * 1000 })
}

export function useLookUpAccount() {
  return useMutation({ mutationFn: (account: BankAccount) => lookUpAccount(account) })
}

/** "rent" is "Rent". */
export function label(category: string): string {
  return category.slice(0, 1).toUpperCase() + category.slice(1)
}
