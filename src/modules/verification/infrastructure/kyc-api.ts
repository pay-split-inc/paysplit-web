import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type Verification = components['schemas']['Verification']
export type IdType = components['schemas']['IdentityNumber']['id_type']

export function getVerification(): Promise<Verification> {
  return unwrap(api.GET('/v1/verification'))
}

export function submitIdentity(id_type: IdType, number: string): Promise<Verification> {
  return unwrap(api.POST('/v1/verification/identity', { body: { id_type, number } }))
}

/** `image`: a JPEG as a data URL or plain base64. */
export function submitSelfie(image: string): Promise<Verification> {
  return unwrap(api.POST('/v1/verification/selfie', { body: { image } }))
}
