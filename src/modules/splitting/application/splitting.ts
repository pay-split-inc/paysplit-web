import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  type Allocation,
  type NewSplitRule,
  type SplitRuleDetails,
  type SplitPreview,
  type SplitRule,
  type SplitRun,
  type SplitStep,
  activateRule,
  createRule,
  getRuleHistory,
  getRun,
  listRules,
  listRuns,
  pauseRule,
  previewRun,
  removeRule,
  runNow,
  updateRule,
} from '../infrastructure/splitting-api'
import { naira, percent } from '@/shared/money/naira'

export type { Allocation, SplitPreview, SplitRule, SplitRun, SplitStep }

const RULES = ['split-rules'] as const
const RUNS = ['split-runs'] as const

export function useRules() {
  return useQuery({ queryKey: RULES, queryFn: listRules })
}

/** Any change to rules. */
function useRuleChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({ mutationFn: change, onSuccess: () => client.invalidateQueries({ queryKey: RULES }) })
}

export const useCreateRule = () => useRuleChange((rule: NewSplitRule) => createRule(rule))
export const useUpdateRule = () =>
  useRuleChange(({ id, details }: { id: string; details: SplitRuleDetails }) => updateRule(id, details))
export const useActivateRule = () => useRuleChange(activateRule)
export const usePauseRule = () => useRuleChange(pauseRule)
export const useRemoveRule = () => useRuleChange(removeRule)

/** Checked every few seconds while a transfer is on its way. */
export function useRuns() {
  return useQuery({
    queryKey: RUNS,
    queryFn: listRuns,
    refetchInterval: (query) => (query.state.data?.some((run) => run.status === 'pending') ? 5000 : false),
  })
}

export function useRun(id: string) {
  return useQuery({ queryKey: [...RUNS, id], queryFn: () => getRun(id) })
}

export function usePreview(enabled: boolean) {
  return useQuery({ queryKey: [...RUNS, 'preview'], queryFn: previewRun, enabled, staleTime: 0, gcTime: 0 })
}

/** Moving money changes every balance on the page. */
export function useRunNow() {
  const client = useQueryClient()
  return useMutation({ mutationFn: runNow, onSuccess: () => client.invalidateQueries() })
}

export function describe(allocation: Allocation): string {
  return allocation.method === 'fixed' ? naira(allocation.amount_kobo) : percent(allocation.basis_points)
}

const stepWords: Record<SplitStep['status'], string> = {
  allocated: 'In wallet',
  pending: 'Sending',
  sent: 'Sent',
  failed: 'Failed, returned',
  insufficient_funds: 'Skipped: not enough left',
  too_small: 'Skipped: too small',
}

export function stepStatus(status: SplitStep['status']) {
  const tone = status === 'allocated' || status === 'sent' ? 'green' : status === 'pending' ? 'amber' : status === 'failed' ? 'red' : 'gray'
  return { words: stepWords[status], tone } as const
}

const runWords: Record<SplitRun['status'], string> = {
  pending: 'Pending',
  successful: 'Successful',
  partially_completed: 'Partially completed',
  failed: 'Failed',
}

export function runStatus(status: SplitRun['status']) {
  const tone = status === 'successful' ? 'green' : status === 'pending' ? 'amber' : status === 'failed' ? 'red' : 'blue'
  return { words: runWords[status], tone } as const
}

export function useRuleHistory(id: string) {
  return useQuery({ queryKey: [...RULES, id, 'history'], queryFn: () => getRuleHistory(id) })
}
