import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type Wallet = components['schemas']['Wallet']
export type WalletDetails = components['schemas']['WalletDetails']
export type WalletCategory = components['schemas']['WalletCategory']
export type Beneficiary = components['schemas']['Beneficiary']
export type NewBeneficiary = components['schemas']['NewBeneficiary']
export type BeneficiaryCategory = components['schemas']['BeneficiaryCategory']
export type BeneficiaryChange = components['schemas']['BeneficiaryChange']
export type BankAccount = components['schemas']['BankAccount']
export type Bank = components['schemas']['Banks']['banks'][number]
export type AccountOwner = components['schemas']['AccountOwner']

export async function listWallets(): Promise<Wallet[]> {
  return (await unwrap(api.GET('/v1/wallets'))).wallets
}

export function createWallet(body: WalletDetails): Promise<Wallet> {
  return unwrap(api.POST('/v1/wallets', { body }))
}

export async function removeWallet(id: string): Promise<void> {
  await unwrap(api.DELETE('/v1/wallets/{id}', { params: { path: { id } } }))
}

export async function listBeneficiaries(): Promise<Beneficiary[]> {
  return (await unwrap(api.GET('/v1/beneficiaries'))).beneficiaries
}

export function createBeneficiary(body: NewBeneficiary): Promise<Beneficiary> {
  return unwrap(api.POST('/v1/beneficiaries', { body }))
}

export async function removeBeneficiary(id: string): Promise<void> {
  await unwrap(api.DELETE('/v1/beneficiaries/{id}', { params: { path: { id } } }))
}

export async function listBanks(): Promise<Bank[]> {
  return (await unwrap(api.GET('/v1/banks'))).banks
}

export function lookUpAccount(body: BankAccount): Promise<AccountOwner> {
  return unwrap(api.POST('/v1/banks/lookup', { body }))
}

export function updateWallet(id: string, body: WalletDetails): Promise<Wallet> {
  return unwrap(api.PUT('/v1/wallets/{id}', { params: { path: { id } }, body }))
}

/** `request_id`: new for each move meant; the same one again moves nothing more. */
export function withdrawFromWallet(id: string, amount_kobo: number, request_id: string): Promise<Wallet> {
  return unwrap(api.POST('/v1/wallets/{id}/withdraw', { params: { path: { id } }, body: { amount_kobo, request_id } }))
}

export function updateBeneficiary(id: string, body: BeneficiaryChange): Promise<Beneficiary> {
  return unwrap(api.PUT('/v1/beneficiaries/{id}', { params: { path: { id } }, body }))
}
