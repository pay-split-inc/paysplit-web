import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type AccountEvent = components['schemas']['AccountActivity']['events'][number]

export async function getActivity(): Promise<AccountEvent[]> {
  return (await unwrap(api.GET('/v1/me/activity'))).events
}
