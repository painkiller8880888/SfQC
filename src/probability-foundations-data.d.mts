export type ProbabilityProduct = {
  id: string
  line: 'L1' | 'L2'
  defective: boolean
}

export type ProbabilityEventId = 'A' | 'D' | 'A-intersection-D' | 'A-union-D' | 'D-complement'
export type ProbabilityConditionId = 'none' | 'A' | 'D' | 'L1'
export type ConditionalEventId = 'D' | 'A' | 'L1'

export const probabilityDefectiveProductIds: readonly number[]
export const probabilitySimulationSeed: 20261215
export const probabilityProducts: readonly ProbabilityProduct[]
export const probabilityEventDefinitions: readonly { id: ProbabilityEventId; label: string }[]
export const conditionalEventDefinitions: readonly { id: ConditionalEventId; label: string }[]
export const probabilityConditionDefinitions: readonly { id: ProbabilityConditionId; label: string }[]
export function probabilityEventCount(eventId: ProbabilityEventId): number
export function probabilityEventProductIds(eventId: ProbabilityEventId | ConditionalEventId): string[]
export function probabilityConditionProductIds(conditionId: ProbabilityConditionId): string[]
export function conditionalProbabilityCounts(eventId: ConditionalEventId, conditionId: ProbabilityConditionId): {
  conditionCount: number
  eventCount: number
}
export function probabilityOverviewRows(): string[][]
export function formatProbabilityRatio(numerator: number, denominator: number): string
export function simulateProbabilitySample(trialCount: number, seed?: number): readonly {
  trial: number
  defectiveCount: number
  observedRate: number
}[]
