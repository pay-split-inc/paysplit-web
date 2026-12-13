import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type SplitRule = components['schemas']['SplitRule']
export type NewSplitRule = components['schemas']['NewSplitRule']
export type SplitRuleDetails = components['schemas']['SplitRuleDetails']
export type Allocation = components['schemas']['Allocation']
export type SplitRun = components['schemas']['SplitRun']
export type SplitStep = components['schemas']['SplitStep']
export type SplitRunDetail = components['schemas']['SplitRunDetail']
export type SplitPreview = components['schemas']['SplitPreview']
export type RuleHistory = components['schemas']['RuleHistory']

const one = (id: string) => ({ params: { path: { id } } })

export async function listRules(): Promise<SplitRule[]> {
  return (await unwrap(api.GET('/v1/split-rules'))).split_rules
}

export function createRule(body: NewSplitRule): Promise<SplitRule> {
  return unwrap(api.POST('/v1/split-rules', { body }))
}

export function updateRule(id: string, body: SplitRuleDetails): Promise<SplitRule> {
  return unwrap(api.PUT('/v1/split-rules/{id}', { ...one(id), body }))
}

export function activateRule(id: string): Promise<SplitRule> {
  return unwrap(api.POST('/v1/split-rules/{id}/activate', one(id)))
}

export function pauseRule(id: string): Promise<SplitRule> {
  return unwrap(api.POST('/v1/split-rules/{id}/pause', one(id)))
}

export async function removeRule(id: string): Promise<void> {
  await unwrap(api.DELETE('/v1/split-rules/{id}', one(id)))
}

export async function listRuns(): Promise<SplitRun[]> {
  return (await unwrap(api.GET('/v1/split-runs'))).split_runs
}

export function getRun(id: string): Promise<SplitRunDetail> {
  return unwrap(api.GET('/v1/split-runs/{id}', one(id)))
}

export function previewRun(): Promise<SplitPreview> {
  return unwrap(api.GET('/v1/split-runs/preview'))
}

export function runNow(expected_available_kobo: number): Promise<SplitRunDetail> {
  return unwrap(api.POST('/v1/split-runs', { body: { expected_available_kobo } }))
}

export function getRuleHistory(id: string): Promise<RuleHistory> {
  return unwrap(api.GET('/v1/split-rules/{id}/history', one(id)))
}
