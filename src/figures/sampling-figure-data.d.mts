export type SamplingPin = Readonly<{
  id: number
  machine: 'A' | 'B'
  tray: number
  valueCentiMm: number
}>

export type SamplingMean = Readonly<{
  sumCentiMm: number
  sampleSize: number
  pinIds?: readonly number[]
}>

export type SamplingDesign = Readonly<{
  id: 'srs' | 'stratified' | 'systematic' | 'cluster' | 'two-stage'
  label: string
  condition: string
  expectation: string
}>

export type SamplingDesignDraw = Readonly<{
  selectedIds: number[]
  selectedTrayNumbers: number[]
  systematicStart: number | null
}>

export const samplingLot: readonly SamplingPin[]
export const samplingLotMeanCentiMm: number
export const samplingDesigns: readonly SamplingDesign[]
export function createSamplingRandom(seed: number): () => number
export function sampleWithoutReplacement<T>(population: readonly T[], size: number, random: () => number): T[]
export function sampleMeanCentiMm(sample: readonly SamplingPin[], offsetCentiMm?: number): number
export function roundMeanCentiMm(sumCentiMm: number, sampleSize: number): number
export function formatCentiMm(valueCentiMm: number): string
export function formatMeanMm(sumCentiMm: number, sampleSize: number): string
export function drawSamplingDesign(designId: SamplingDesign['id'], random: () => number): SamplingDesignDraw
export function summarizeSampleMeans(results: readonly SamplingMean[]): {
  count: number
  minimum: SamplingMean | null
  maximum: SamplingMean | null
  meanSumCentiMm: number
  meanDenominator: number
}
export function buildSampleMeanHistogram(results: readonly SamplingMean[], options?: {
  minimum?: number
  maximum?: number
  capacity?: number
}): {
  bins: { valueCentiMm: number; count: number }[]
  outsideRangeCount: number
  overflowCount: number
}
export function limitHistogramDots<T>(results: readonly T[], capacity?: number): T[]
export function placeHistogramLabels(bins: readonly { valueCentiMm: number; count: number }[], options?: {
  minimum?: number
  maximum?: number
  capacity?: number
  width?: number
  left?: number
  rightInset?: number
  characterWidth?: number
  minimumGap?: number
}): { valueCentiMm: number; label: string; x: number; row: number; width: number }[]
export function createSampleMeanPlotLayout(results: readonly SamplingMean[], width: number): {
  bins: { valueCentiMm: number; count: number }[]
  outsideRangeCount: number
  overflowCount: number
  capacity: number
  dots: { valueCentiMm: number; x: number; y: number; radius: number; isLast: boolean }[]
  labels: { valueCentiMm: number; label: string; x: number; row: number; width: number; y: number }[]
  marker: { valueCentiMm: number; x: number; top: number; bottom: number } | null
  plotTop: number
  baseline: number
  chartHeight: number
  tickValues: number[]
  left: number
  right: number
  dotPitch: number
  dotGap: number
  dotStrokeWidth: number
}
