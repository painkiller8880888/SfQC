import type { ExerciseDefinition } from './lesson-contract.mjs'
export const samplingDistributionInlineDefinitions: ExerciseDefinition[]
export const samplingDistributionCategories: { id: string; title: string; exerciseIds: string[] }[]
export const samplingDistributionTypes: { typeId: string; mode: 'index' | 'seed'; minimum: number; maximum: number }[]
export function generateSamplingDistributionExercise(typeId: string, input: number): any
