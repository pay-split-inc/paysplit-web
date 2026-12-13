import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type Inbox, type Notification, getInbox, readAll } from '../infrastructure/notifications-api'

export type { Inbox, Notification }

const INBOX = ['notifications'] as const

/** Checked every half minute, so news of a split or transfer shows without a reload. */
export function useInbox() {
  return useQuery({ queryKey: INBOX, queryFn: getInbox, refetchInterval: 30_000 })
}

export function useReadAll() {
  const client = useQueryClient()
  return useMutation({ mutationFn: readAll, onSuccess: () => client.invalidateQueries({ queryKey: INBOX }) })
}
