import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type Inbox = components['schemas']['Notifications']
export type Notification = Inbox['notifications'][number]

export function getInbox(): Promise<Inbox> {
  return unwrap(api.GET('/v1/notifications'))
}

export async function readAll(): Promise<void> {
  await unwrap(api.POST('/v1/notifications/read'))
}
