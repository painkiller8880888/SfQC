import type { LearningState } from './learning-state.mjs'
import type { LessonRegistry } from './lesson-contract.mjs'
import type { PracticeResults } from './practice-results.mjs'

export type CourseProgressRate = { correctCount: number; attemptCount: number; correctRate: number | null }
export type CourseCategoryProgress = CourseProgressRate & {
  lessonId: string
  categoryId: string
  title: string
  incorrectCount: number
}
export type CourseLessonProgress = CourseProgressRate & {
  lessonId: string
  completedAt: string | null
  incorrectCount: number
  hasPractice: boolean
  categories: CourseCategoryProgress[]
}
export type CourseProgress = { lessons: CourseLessonProgress[]; categories: CourseCategoryProgress[] }
export function hasCoursePractice(lessonId: string, registry?: LessonRegistry): boolean
export function compareCourseProgressAccuracy(left: CourseProgressRate, right: CourseProgressRate): number
export function sortCourseProgressByAccuracy<T extends CourseProgressRate>(items: readonly T[]): T[]
export function deriveCourseProgress(
  learningState: LearningState | null,
  practiceResults: PracticeResults | null,
  registry?: LessonRegistry,
): CourseProgress
