import type { ExerciseDefinition } from './lesson-contract.mjs'
export const normalInlineDefinitions: ExerciseDefinition[]
export const normalCategories: { id: string; title: string; exerciseIds: string[] }[]
export const normalTypes: { typeId: string; mode: 'index' | 'seed'; minimum: number; maximum: number }[]
export function generateNormalExercise(typeId: string, input: number): any
export function normalCandidates(typeId: string): { a: number; b: number }[]
export function normalLookup(zs: number[], area?: string): any
