export type SamplingDistribution = 't' | 'chi-square' | 'f'
export function samplingDensity(kind: SamplingDistribution, x: number, a: number, b?: number): number
export function samplingUpperTail(kind: SamplingDistribution, cut: number, a: number, b?: number): number
export function sampleMeans(n: number): number[]
