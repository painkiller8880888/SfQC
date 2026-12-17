import type { ExerciseDefinition } from './lesson-contract.mjs'
export const poissonInlineDefinitions: ExerciseDefinition[]
export const poissonCategories: { id: string; title: string; exerciseIds: string[] }[]
export const poissonTypes: { typeId: string; mode: 'index' | 'seed'; minimum: number; maximum: number }[]
export function poissonCandidates(typeId: string): { lambda: number; k: number; mode: string }[]
export function generatePoissonExercise(typeId: string, input: number): any
