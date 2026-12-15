import type { ExerciseDefinition, ExerciseGeneratorType } from './lesson-contract.mjs'

type ProbabilityChoiceSource = {
  type: 'choice'
  prompt: string
  choices: string[]
  answer: number
  sections: string[]
  steps: string[]
  solution: string
  choiceFeedback: { choiceIndex: number; misconception: string; reviewSectionRefs: string[] }[]
}

type ProbabilityNumericSource = {
  type: 'numeric'
  prompt: string
  reviewSectionRefs: string[]
  fields: { label: string; unit: string; roundingDigits: number }[]
  answers: string[]
  steps: string[]
  solution: string
}

export const probabilityFoundationsGeneratorTypes: readonly ExerciseGeneratorType[]
export const probabilityFoundationsFixedExerciseDefinitions: readonly ExerciseDefinition[]
export function generateProbabilityFoundationsExercise(typeId: string, input: number): ProbabilityChoiceSource | ProbabilityNumericSource
