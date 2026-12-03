import type { LessonRegistry } from './lesson-contract.mjs'

export const PRACTICE_RESULTS_KEY: 'sfqc:practice-results:v2'
export const PRACTICE_RESULTS_MAX_BYTES: 262_144
export const PRACTICE_RESULTS_MAX_RECORDS: 25
export type PracticeRecord = {
  judgementId: string
  lessonId: string
  categoryId: string
  isCorrect: boolean
  attemptedAt: string
}
export type PracticeResults = { schemaVersion: 2; attempts: PracticeRecord[] }
export type PracticeResultsStorage = { getItem(key: string): string | null; setItem(key: string, value: string): void }
export type PracticeResultsErrorCode = 'invalid-json' | 'invalid-schema' | 'unsupported-version' | 'too-large'
  | 'storage-unavailable' | 'storage-write-failed' | 'storage-result-unknown' | 'judgement-id-conflict'
export class PracticeResultsError extends Error { code: PracticeResultsErrorCode }
export type PracticeResultsReadResult =
  | { status: 'missing'; raw: null; results: PracticeResults }
  | { status: 'ok'; raw: string; results: PracticeResults }
  | { status: 'invalid' | 'unsupported'; raw?: string; error: PracticeResultsError }
  | { status: 'unreadable'; error: PracticeResultsError }
export type PracticeResultSaveResult = {
  status: 'saved' | 'not-written' | 'conflict' | 'unknown'
  expectedRaw: string | null
  candidateRaw: string | null
  latest: PracticeResultsReadResult
  attempt?: PracticeRecord
  error?: PracticeResultsError
}
export function getPracticeCategories(lessonId: string, registry?: LessonRegistry): import('./lesson-contract.mjs').ExerciseCategoryDefinition[]
export function parsePracticeResults(text: string, registry?: LessonRegistry): PracticeResults
export function serializePracticeResults(value: unknown, registry?: LessonRegistry): string
export function readPracticeResults(getStorage?: () => PracticeResultsStorage, registry?: LessonRegistry): PracticeResultsReadResult
export function appendPracticeResult(
  input: PracticeRecord,
  expectedRaw: string | null,
  getStorage?: () => PracticeResultsStorage,
  registry?: LessonRegistry,
): PracticeResultSaveResult
export function recheckPracticeResult(
  pending: PracticeResultSaveResult,
  getStorage?: () => PracticeResultsStorage,
  registry?: LessonRegistry,
): PracticeResultSaveResult
