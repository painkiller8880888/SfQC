import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import {
  getExerciseGradingData,
  getExerciseQuestionDisplay,
  validateLessonRegistry,
} from '../src/lesson-contract.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { shaftDiameters, shaftSamples, shaftSampleMean } from '../src/population-sample-data.mjs'

const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === 'population-sample')
const exerciseIds = [
  'identify-population',
  'identify-sampling-unit',
  'sample-mean',
  'parameter-or-statistic',
  'choose-estimation-target',
  'role-identification',
]

test('population-sample is included with its approved curriculum references', () => {
  assert.equal(validateLessonRegistry(lessonRegistry), true)
  assert.equal(lesson.availability, 'included')
  assert.equal(lesson.revision, 2)
  assert.deepEqual(lesson.declaredSectionIds, ['population', 'sample-unit', 'parameter-statistic', 'estimation-target'])
  assert.deepEqual(lesson.commonPrerequisites, ['data-types#observation-unit'])
  assert.deepEqual(lesson.sourceItemIds, ['SRC-0003'])
  assert.deepEqual(lesson.sourceRefs, ['jsa-l3', 'jsa-l4'])
  assert.deepEqual(lesson.optionalReviews, [{
    fromRef: 'population-sample#parameter-statistic',
    targetRef: 'descriptive-statistics#variance',
    context: '母数と標本統計量の分散を区別する例を読み直す場合。',
  }])
  assert.equal(lessonRegistry.lessons.filter(({ availability }) => availability === 'included').length, 7)
  assert.equal(lessonRegistry.lessons.filter(({ availability }) => availability === 'planned').length, 27)
})

test('the shaft samples reproduce the adopted figure values and averages', () => {
  assert.equal(shaftDiameters.length, 20)
  assert.equal(shaftSamples.length, 5)
  assert.ok(shaftSamples.every((sample) => sample.length === 4 && new Set(sample).size === 4))
  assert.ok(shaftSamples.flat().every((shaftId) => Number.isInteger(shaftId) && shaftId >= 1 && shaftId <= 20))
  assert.deepEqual(shaftSamples.map((sample) => shaftSampleMean(sample).toFixed(2)), [
    '10.02', '9.99', '10.00', '9.98', '10.01',
  ])
  assert.equal(shaftDiameters.reduce((sum, value) => sum + value, 0).toFixed(2), '200.00')
})

test('the five section exercises and six independent cases are reproducible and fully explained', () => {
  const definitions = lessonRegistry.exerciseCatalog.definitions.filter(({ lessonId }) => lessonId === lesson.lessonId)
  assert.deepEqual(definitions.map(({ exerciseId }) => exerciseId), exerciseIds)
  assert.deepEqual(lessonRegistry.exerciseCatalog.categories.filter(({ lessonId }) => lessonId === lesson.lessonId), [{
    lessonId: 'population-sample',
    categoryId: 'role-identification',
    title: '役割の同定',
    exerciseIds: ['role-identification'],
  }])

  const independentPrompts = []
  const independentReviewSections = new Set()
  for (const exerciseId of exerciseIds) {
    const maximum = exerciseId === 'role-identification' ? 5 : 0
    for (let index = 0; index <= maximum; index += 1) {
      const instance = generateLessonExercise(lesson.lessonId, exerciseId, index)
      const repeatedInstance = generateLessonExercise(lesson.lessonId, exerciseId, index)
      assert.deepEqual(instance, repeatedInstance, `${exerciseId} index ${index} must be repeatable`)

      const display = getExerciseQuestionDisplay(instance)
      const grading = getExerciseGradingData(instance)
      assert.ok(display.prompt.length > 0)
      assert.ok(display.reviewSectionRefs.length > 0)
      if (exerciseId === 'role-identification') {
        independentPrompts.push(display.prompt)
        display.reviewSectionRefs.forEach((reference) => independentReviewSections.add(reference))
      }

      if (display.response.type === 'choice') {
        const correctChoiceId = grading.evaluation.correctChoiceId
        const incorrectChoiceIds = display.response.choices
          .filter(({ id }) => id !== correctChoiceId).map(({ id }) => id).sort()
        assert.ok(display.response.choices.some(({ id }) => id === correctChoiceId))
        assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId }) => choiceId).sort(), incorrectChoiceIds)
        assert.ok(grading.solution.choiceFeedback.every(({ misconception, reviewSectionRefs }) =>
          misconception.length > 0 && reviewSectionRefs.length > 0))
      } else {
        assert.equal(exerciseId, 'sample-mean')
        assert.deepEqual(grading.evaluation.answers.map(({ expected, integer }) => [expected, integer]), [['101', true]])
        const [field] = display.response.fields
        const [expected] = grading.evaluation.answers
        assert.equal(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { [field.id]: '101' }).isCorrect, true)
        assert.equal(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { [field.id]: '100' }).isCorrect, false)
        assert.equal(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { [field.id]: '101.0' }).isCorrect, true)
        assert.equal(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, { [field.id]: '101.1' }).status, 'invalid')
        assert.equal(expected.integer, true)
      }
    }
  }

  assert.equal(new Set(independentPrompts).size, 6)
  assert.deepEqual([...independentReviewSections].sort(), [
    'population-sample#estimation-target',
    'population-sample#parameter-statistic',
    'population-sample#population',
    'population-sample#sample-unit',
  ])
  assert.throws(() => generateLessonExercise(lesson.lessonId, 'role-identification', -1), RangeError)
  assert.throws(() => generateLessonExercise(lesson.lessonId, 'role-identification', 6), RangeError)
  assert.throws(() => generateLessonExercise(lesson.lessonId, 'identify-population', 1), RangeError)
})
