export type UniformDensityIntervalResult = {
  aTick: number
  bTick: number
  lowerTick: number
  upperTick: number
  widthTicks: number
  widthMinutes: number
  probability: number
}

export type ProcessId = 'A' | 'B' | 'C'

export type ProcessDistribution = {
  id: ProcessId
  title: string
  values: readonly number[]
  probabilities: readonly number[]
}

export type ProcessStatistics = {
  expectation: number
  variance: number
  standardDeviation: number
}

export const UNIFORM_DENSITY_MAX_TICK: number
export const uniformDensityDefaultTicks: Readonly<{ a: number; b: number }>
export function getUniformDensityIntervalResult(aTick: number, bTick: number): UniformDensityIntervalResult
export function formatUniformProbability(widthTicks: number): string
export const processDistributions: readonly ProcessDistribution[]
export function calculateProcessStatistics(
  probabilities: readonly number[],
  values?: readonly number[],
): ProcessStatistics
