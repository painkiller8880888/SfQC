import type { ExerciseCategoryDefinition, ExerciseDefinition, ExerciseGeneratorType } from './lesson-contract.mjs'
export declare const binomialCategories: Array<{ id: string; title: string; exerciseIds: string[] }>
export declare const binomialInlineDefinitions: ExerciseDefinition[]
export declare const binomialTypes: ExerciseGeneratorType[]
export declare function binomialCandidates(typeId: string): Array<{ n: number; tenths: number; mode: string; k: number }>
export declare function generateBinomialExercise(typeId: string, input: number): {
  type: 'choice' | 'numeric'
  prompt: string
  reviewSectionRefs: string[]
  steps: string[]
  solution: string
  choices?: string[]
  answer?: number
  choiceFeedback?: Array<{ choiceIndex: number; misconception: string; reviewSectionRefs: string[] }>
  fields?: Array<{ label: string; unit: string; roundingDigits: number }>
  answers?: string[]
  numericErrorHint?: string
}
