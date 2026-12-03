import { lessonRegistry } from './lesson-registry.mjs'

export function compareCourseProgressAccuracy(left, right) {
  if (left.correctRate === null && right.correctRate !== null) return 1
  if (left.correctRate !== null && right.correctRate === null) return -1
  if (left.correctRate === null || right.correctRate === null) return 0
  return left.correctCount * right.attemptCount - right.correctCount * left.attemptCount
}

export function sortCourseProgressByAccuracy(items) {
  return items.map((item, index) => ({ item, index }))
    .sort((left, right) => compareCourseProgressAccuracy(left.item, right.item) || left.index - right.index)
    .map(({ item }) => item)
}

export function hasCoursePractice(lessonId, registry = lessonRegistry) {
  return registry.lessons.some((lesson) => lesson.lessonId === lessonId && lesson.availability === 'included')
    && (registry.exerciseCatalog?.categories.some((category) => category.lessonId === lessonId) ?? false)
}

function deriveRate(attempts) {
  const correctCount = attempts.filter((attempt) => attempt.isCorrect).length
  const attemptCount = attempts.length
  return {
    attemptCount,
    correctCount,
    incorrectCount: attemptCount - correctCount,
    correctRate: attemptCount === 0 ? null : correctCount / attemptCount,
  }
}

export function deriveCourseProgress(learningState, practiceResults, registry = lessonRegistry) {
  const attempts = practiceResults?.attempts ?? []
  const categories = (registry.exerciseCatalog?.categories ?? []).map((category) => {
    const categoryAttempts = attempts.filter((attempt) => attempt.lessonId === category.lessonId
      && attempt.categoryId === category.categoryId)
    return {
      lessonId: category.lessonId,
      categoryId: category.categoryId,
      title: category.title,
      ...deriveRate(categoryAttempts),
    }
  })
  const lessons = registry.lessons.map((lesson) => {
    const lessonAttempts = attempts.filter((attempt) => attempt.lessonId === lesson.lessonId)
    return {
      lessonId: lesson.lessonId,
      completedAt: learningState?.lessons[lesson.lessonId]?.completedAt ?? null,
      hasPractice: categories.some((category) => category.lessonId === lesson.lessonId),
      categories: categories.filter((category) => category.lessonId === lesson.lessonId),
      ...deriveRate(lessonAttempts),
    }
  })
  return { lessons, categories }
}
