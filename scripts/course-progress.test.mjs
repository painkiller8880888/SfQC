import assert from 'node:assert/strict'
import test from 'node:test'
import { deriveCourseProgress, hasCoursePractice, sortCourseProgressByAccuracy } from '../src/course-progress.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'

const registryWithSameCategoryId = structuredClone(lessonRegistry)
const sourceDefinition = registryWithSameCategoryId.exerciseCatalog.definitions.find((item) =>
  item.lessonId === 'data-types' && item.exerciseId === 'defect-aggregation')
registryWithSameCategoryId.exerciseCatalog.categories.push({
  lessonId: 'data-types', categoryId: 'mean-deviation', title: '別教材の同名カテゴリ', exerciseIds: ['shared-category-fixture'],
})
registryWithSameCategoryId.exerciseCatalog.definitions.push({
  ...structuredClone(sourceDefinition), exerciseId: 'shared-category-fixture', revision: 1,
  placement: { kind: 'category', categoryId: 'mean-deviation' },
})

function attempt(index, lessonId, categoryId, isCorrect = index % 2 === 0) {
  return {
    judgementId: `00000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`,
    lessonId, categoryId, isCorrect,
    attemptedAt: `2026-11-${String((index % 28) + 1).padStart(2, '0')}T00:00:00.000Z`,
  }
}

test('course progress uses registry categories, separates教材, and leaves manual completion independent', () => {
  const learningState = {
    schemaVersion: 2,
    lessons: {
      'descriptive-statistics': { completedAt: '2026-11-12T10:00:00.000Z' },
      'data-types': { completedAt: null },
    },
  }
  const statisticsAttempts = Array.from({ length: 14 }, (_, index) => attempt(index, 'descriptive-statistics',
    index < 3 ? 'mean-deviation' : index < 6 ? 'data-transformation' : index < 8 ? 'unbiased-variance' : 'comprehensive', index < 2 || index === 3 || index === 8 || index === 9))
  const otherAttempts = [
    attempt(20, 'data-types', 'mean-deviation', false),
    attempt(21, 'data-types', 'mean-deviation', true),
  ]
  const practiceResults = { schemaVersion: 2, attempts: [...statisticsAttempts, ...otherAttempts] }
  const progress = deriveCourseProgress(learningState, practiceResults, registryWithSameCategoryId)
  const descriptive = progress.lessons.find((item) => item.lessonId === 'descriptive-statistics')
  const dataTypes = progress.lessons.find((item) => item.lessonId === 'data-types')
  const ratios = progress.lessons.find((item) => item.lessonId === 'math-ratios-percentages')

  assert.equal(descriptive.completedAt, '2026-11-12T10:00:00.000Z')
  assert.equal(descriptive.attemptCount, 14)
  assert.equal(descriptive.correctCount, 5)
  assert.equal(descriptive.correctRate, 5 / 14)
  assert.equal(dataTypes.attemptCount, 2)
  assert.equal(dataTypes.correctRate, 0.5)
  assert.equal(dataTypes.categories[0].attemptCount, 2)
  assert.equal(dataTypes.categories[0].correctRate, 0.5)
  assert.equal(descriptive.categories[0].attemptCount, 3)
  assert.notEqual(dataTypes.categories[0].correctRate, descriptive.categories[0].correctRate)
  assert.equal(ratios.hasPractice, true)
  assert.equal(ratios.correctRate, null)
  assert.deepEqual(ratios.categories.map(({ categoryId, title }) => ({ categoryId, title })), [
    { categoryId: 'ratio', title: '分母と比の意味' },
    { categoryId: 'reverse', title: '割合からの逆算' },
    { categoryId: 'comparing', title: '件数と率の比較' },
    { categoryId: 'rate-units', title: '単位率と換算' },
    { categoryId: 'rounding-zero', title: '計算条件と報告' },
  ])
  assert.deepEqual(progress.lessons.map((item) => item.lessonId), registryWithSameCategoryId.lessons.map((item) => item.lessonId))
  assert.equal(hasCoursePractice('descriptive-statistics', registryWithSameCategoryId), true)
  assert.equal(hasCoursePractice('math-ratios-percentages', registryWithSameCategoryId), true)
})

test('low-accuracy sort uses exact cross multiplication and stable ties, with unrated entries last', () => {
  const items = [
    { categoryId: 'first-tie', correctCount: 1, attemptCount: 3, correctRate: 1 / 3 },
    { categoryId: 'second-tie', correctCount: 2, attemptCount: 6, correctRate: 2 / 6 },
    { categoryId: 'half', correctCount: 1, attemptCount: 2, correctRate: 0.5 },
    { categoryId: 'unrated-a', correctCount: 0, attemptCount: 0, correctRate: null },
    { categoryId: 'unrated-b', correctCount: 0, attemptCount: 0, correctRate: null },
  ]
  assert.deepEqual(sortCourseProgressByAccuracy(items).map((item) => item.categoryId), [
    'first-tie', 'second-tie', 'half', 'unrated-a', 'unrated-b',
  ])
})

test('registered categories with no attempts differ from zero percent and do not complete a lesson', () => {
  const progress = deriveCourseProgress(null, { schemaVersion: 2, attempts: [
    attempt(31, 'descriptive-statistics', 'variance-standard-deviation', false),
  ] })
  const descriptive = progress.lessons.find((item) => item.lessonId === 'descriptive-statistics')
  const unrated = descriptive.categories.find((item) => item.categoryId === 'mean-deviation')
  const incorrect = descriptive.categories.find((item) => item.categoryId === 'variance-standard-deviation')
  assert.equal(descriptive.completedAt, null)
  assert.equal(unrated.correctRate, null)
  assert.equal(incorrect.correctRate, 0)
})

test('category names follow registry display order and absence of catalog means no independent practice', () => {
  const reorderedRegistry = structuredClone(lessonRegistry)
  reorderedRegistry.exerciseCatalog.categories.reverse()
  const normal = deriveCourseProgress(null, null)
  const reordered = deriveCourseProgress(null, null, reorderedRegistry)
  assert.deepEqual(reordered.categories.filter((item) => item.lessonId === 'descriptive-statistics')
    .map(({ categoryId, title }) => ({ categoryId, title })),
  [...normal.categories.filter((item) => item.lessonId === 'descriptive-statistics')].reverse()
    .map(({ categoryId, title }) => ({ categoryId, title })))
  const registryWithoutCatalog = structuredClone(lessonRegistry)
  delete registryWithoutCatalog.exerciseCatalog
  const noCatalog = deriveCourseProgress(null, null, registryWithoutCatalog)
  assert.equal(noCatalog.categories.length, 0)
  assert.ok(noCatalog.lessons.every((lesson) => !lesson.hasPractice))
})
