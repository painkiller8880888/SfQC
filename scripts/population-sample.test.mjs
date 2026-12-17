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
const ps = (section) => `population-sample#${section}`
const expectedChoiceTable = [
  {
    exerciseId: 'identify-population', index: 0, correctIndex: 1,
    correctText: '本日生産したロット M-12 の800本のボトル', reviewRefs: [ps('population')],
    wrong: [
      [0, '取り出して内容量を測った30本のボトル', 'この選択肢は、実際に調べた部分を母集団としています。30本は母集団から取り出した標本です。', [ps('population'), ps('sample-unit')]],
      [2, 'この工場で今後生産されるボトルすべて', 'この選択肢は、工程が今後作る製品を母集団としています。目的はロット M-12 の出荷判断なので、対象はそのロットです。', [ps('population')]],
      [3, '測った30本の内容量の測定値30個', 'この選択肢は、測定値の集まりを母集団としています。この例の母集団は、測定した値ではなく、知りたい対象であるボトルです。', [ps('population'), 'data-types#observation-unit']],
    ],
  },
  {
    exerciseId: 'identify-sampling-unit', index: 0, correctIndex: 2,
    correctText: '抽出単位は箱1つで、測定した部品は125個', reviewRefs: [ps('sample-unit')],
    wrong: [
      [0, '抽出単位は部品1個で、測定した部品は125個', 'この選択肢は、記録する単位（部品）を抽出単位としています。選ぶ操作は箱ごとに行っています。', [ps('sample-unit')]],
      [1, '抽出単位は箱1つで、測定した部品は5個', 'この選択肢は、選んだ箱の数を測定した部品の個数としています。各箱には25個の部品が入っています。', [ps('sample-unit')]],
      [3, '抽出単位は部品1個で、測定した部品は5個', 'この選択肢は、抽出単位と測定した部品の個数を両方取り違えています。選ぶ単位は箱で、測る個数は箱数と箱内の部品数から求めます。', [ps('sample-unit')]],
    ],
  },
  {
    exerciseId: 'parameter-or-statistic', index: 0, correctIndex: 2,
    correctText: '50.0 g は母数で4袋によらず変わらず、50.3 g は標本統計量で変わりうる', reviewRefs: [ps('parameter-statistic')],
    wrong: [
      [0, '50.0 g は標本統計量で4袋により変わりうる、50.3 g は母数で変わらない', 'この選択肢は母数と標本統計量を逆にしています。50.0 g はロット全数から決まり、50.3 g は4袋から計算しています。', [ps('parameter-statistic')]],
      [1, '50.0 g も 50.3 g も母数で、どちらも取り出す4袋によらず変わらない', 'この選択肢は、4袋から計算した50.3 gも母数としています。50.3 gは標本の測定値から計算した標本統計量です。', [ps('parameter-statistic')]],
      [3, '50.0 g も 50.3 g も標本統計量で、どちらも取り出す4袋により変わりうる', 'この選択肢は、ロット全数から決まる50.0 gも標本統計量としています。ロットが同じなら母平均は変わりません。', [ps('parameter-statistic')]],
    ],
  },
  {
    exerciseId: 'choose-estimation-target', index: 0, correctIndex: 3,
    correctText: '母集団：同じ条件で成形機が作るキャップ全体／推定対象：その全体の平均重量', reviewRefs: [ps('estimation-target')],
    wrong: [
      [0, '母集団：取り出した10個／推定対象：10個の平均重量', 'この選択肢は標本を母集団、標本統計量を推定対象としています。10個は標本で、知りたいのは成形機の製品全体の平均です。', [ps('sample-unit'), ps('estimation-target')]],
      [1, '母集団：ロット K-03 の400個／推定対象：ロット K-03 の平均重量', 'この選択肢は品質担当者の母集団と推定対象です。設備担当者は同じ条件で成形機が作る製品全体を対象にしています。', [ps('estimation-target')]],
      [2, '母集団：同じ条件で成形機が作るキャップ全体／推定対象：取り出した10個の平均重量', 'この選択肢は母集団を正しく定めていますが、推定対象を標本統計量にしています。推定対象は母集団全体の平均重量です。', [ps('parameter-statistic'), ps('estimation-target')]],
    ],
  },
  {
    exerciseId: 'role-identification', index: 0, correctIndex: 1,
    correctText: '今月入荷した2000個のおにぎりの平均重量', reviewRefs: [ps('parameter-statistic')],
    wrong: [
      [0, '選んだ20個のおにぎりの平均重量', 'この選択肢は標本統計量を推定対象としています。20個の平均は計算できる値で、見積もりたいのは今月入荷分全体の値です。', [ps('parameter-statistic')]],
      [2, '今後入荷するおにぎり全体の平均重量', 'この選択肢は今後の入荷分まで母集団に含めています。目的は今月入荷分なので、対象は今月の2000個です。', [ps('population'), ps('estimation-target')]],
    ],
  },
  {
    exerciseId: 'role-identification', index: 1, correctIndex: 2,
    correctText: '段ボール箱1つ', reviewRefs: [ps('sample-unit')],
    wrong: [
      [0, '検品した商品1点', 'この選択肢は記録の単位（商品）を抽出単位としています。選ぶ操作は600箱から12箱を選ぶことです。', [ps('sample-unit')]],
      [1, '1日に扱う600箱すべて', 'この選択肢は母集団を抽出単位としています。抽出単位は1回ごとに選ぶ単位で、ここでは箱1つです。', [ps('population'), ps('sample-unit')]],
    ],
  },
  {
    exerciseId: 'role-identification', index: 2, correctIndex: 0,
    correctText: '全数を測ったので、ロットの平均長さは計算で求めた値そのものである', reviewRefs: [ps('sample-unit'), ps('parameter-statistic')],
    wrong: [
      [1, '全数を測っても、ロットの平均長さは標本統計量のままである', 'この選択肢は全数調査で求めた値を標本統計量としています。母集団の全数を測ったため、求めた平均はロットの母数です。', [ps('sample-unit'), ps('parameter-statistic')]],
      [2, '全数を測っても、ロットの平均長さは測るたびに変わりうる', 'この選択肢は母数が標本のように変わるとしています。測定誤差を考えない設定では、同じロットの全数平均は1つに決まります。', [ps('parameter-statistic')]],
    ],
  },
  {
    exerciseId: 'role-identification', index: 3, correctIndex: 1,
    correctText: '母集団：今週作った300枚／標本：選んだ15枚', reviewRefs: [ps('population'), ps('sample-unit')],
    wrong: [
      [0, '母集団：選んだ15枚／標本：今週作った300枚', 'この選択肢は母集団と標本を逆にしています。知りたいのは今週作った300枚で、実際に測ったのが15枚です。', [ps('population'), ps('sample-unit')]],
      [2, '母集団：15枚の厚さの測定値／標本：選んだ15枚', 'この選択肢は測定値の集まりを母集団としています。この例の母集団は対象である今週作ったパネル300枚です。', [ps('population')]],
    ],
  },
  {
    exerciseId: 'role-identification', index: 4, correctIndex: 2,
    correctText: '80.0 g は母数、80.4 g は標本統計量', reviewRefs: [ps('parameter-statistic')],
    wrong: [
      [0, '80.0 g は標本統計量、80.4 g は母数', 'この選択肢は母数と標本統計量を逆にしています。80.0 gはロット全数から決まる値です。', [ps('parameter-statistic')]],
      [1, '80.0 g も 80.4 g も母数', 'この選択肢は8袋から計算した値も母数としています。80.4 gは標本から計算した標本統計量です。', [ps('parameter-statistic')]],
    ],
  },
  {
    exerciseId: 'role-identification', index: 5, correctIndex: 0,
    correctText: '品質担当者：本日のロット500個とその平均寸法／技術担当者：同じ条件で成形機が作る部品全体とその平均寸法',
    reviewRefs: [ps('population'), ps('estimation-target')],
    wrong: [
      [1, '品質担当者：同じ条件で成形機が作る部品全体とその平均寸法／技術担当者：本日のロット500個とその平均寸法', 'この選択肢は2人の目的を逆に結び付けています。本日のロットを知りたい品質担当者と、工程全体を知りたい技術担当者で対象が異なります。', [ps('population'), ps('estimation-target')]],
      [2, '品質担当者：取り出した20個とその平均寸法／技術担当者：同じ条件で成形機が作る部品全体とその平均寸法', 'この選択肢は品質担当者の母集団を標本にしています。取り出した20個は、本日のロット500個を知るために調べた標本です。', [ps('sample-unit'), ps('estimation-target')]],
      [3, '品質担当者：本日のロット500個とその平均寸法／技術担当者：本日のロット500個とその平均寸法', 'この選択肢は技術担当者の対象を観測元のロットに限っています。技術担当者が知りたいのは、同じ条件で成形機が作る部品全体です。', [ps('population'), ps('estimation-target')]],
    ],
  },
]

test('population-sample is included with its approved curriculum references', () => {
  assert.equal(validateLessonRegistry(lessonRegistry), true)
  assert.equal(lesson.availability, 'included')
  assert.equal(lesson.revision, 3)
  assert.deepEqual(lesson.declaredSectionIds, ['population', 'sample-unit', 'parameter-statistic', 'estimation-target'])
  assert.deepEqual(lesson.commonPrerequisites, ['data-types#observation-unit'])
  assert.deepEqual(lesson.sourceItemIds, ['SRC-0003'])
  assert.deepEqual(lesson.sourceRefs, ['jsa-l3', 'jsa-l4'])
  assert.deepEqual(lesson.optionalReviews, [{
    fromRef: 'population-sample#parameter-statistic',
    targetRef: 'descriptive-statistics#variance',
    context: '母数と標本統計量の分散を区別する例を読み直す場合。',
  }])
  assert.equal(lessonRegistry.lessons.filter(({ availability }) => availability === 'included').length, 13)
  assert.equal(lessonRegistry.lessons.filter(({ availability }) => availability === 'planned').length, 21)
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

test('the sample-mean figure states its explanatory full-measurement setting before the figure', () => {
  const section = lesson.sections.find(({ sectionId }) => sectionId === 'parameter-statistic')
  const settingIndex = section.blocks.findIndex((block) => block.kind === 'paragraph'
    && block.parts.some((part) => part.kind === 'text' && /説明のためにロット L-07 の20本すべて/u.test(part.text)))
  const figureIndex = section.blocks.findIndex((block) => block.kind === 'figureRef' && block.figureId === 'FIG-PS-SAMPLE-MEAN')
  assert.ok(settingIndex >= 0 && settingIndex < figureIndex)
  const introduction = section.blocks.find((block) => block.kind === 'paragraph'
    && block.parts.some((part) => part.kind === 'text' && /母平均や母分散/u.test(part.text))).parts
    .map((part) => part.text ?? '').join('')
  assert.match(introduction, /母集団と対象の変量が決まれば/u)
  assert.match(introduction, /対象とする母数の値が定まります/u)
  assert.doesNotMatch(introduction, /母集団が決まると母数は1つ/u)
  const explanatoryVariance = section.blocks.find((block) => block.kind === 'details'
    && /基本統計量で学んだ3つの分散/u.test(block.summary))
  assert.match(explanatoryVariance.blocks[0].parts[0].text,
    /母分散は母集団と対象の変量が決まれば定まり、全数を誤差なく測れば計算できる母数/u)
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

test('the independent expected table checks all ten choice answers, distractor reasons, and review links', () => {
  const questionRefs = new Map([
    ['identify-population:0', [ps('population')]],
    ['identify-sampling-unit:0', [ps('sample-unit')]],
    ['parameter-or-statistic:0', [ps('parameter-statistic')]],
    ['choose-estimation-target:0', [ps('estimation-target')]],
    ['role-identification:0', [ps('parameter-statistic')]],
    ['role-identification:1', [ps('sample-unit')]],
    ['role-identification:2', [ps('sample-unit'), ps('parameter-statistic')]],
    ['role-identification:3', [ps('population'), ps('sample-unit')]],
    ['role-identification:4', [ps('parameter-statistic')]],
    ['role-identification:5', [ps('population'), ps('estimation-target')]],
  ])
  assert.equal(expectedChoiceTable.length, 10)
  for (const expected of expectedChoiceTable) {
    const instance = generateLessonExercise(lesson.lessonId, expected.exerciseId, expected.index)
    const display = getExerciseQuestionDisplay(instance)
    const grading = getExerciseGradingData(instance)
    assert.equal(display.response.type, 'choice', `${expected.exerciseId} index ${expected.index}`)
    assert.deepEqual(display.reviewSectionRefs, expected.reviewRefs, `${expected.exerciseId} root review refs`)
    assert.deepEqual(expected.reviewRefs, questionRefs.get(`${expected.exerciseId}:${expected.index}`))
    const correctId = grading.evaluation.correctChoiceId
    const correctIndex = display.response.choices.findIndex(({ id }) => id === correctId)
    assert.equal(correctIndex, expected.correctIndex, `${expected.exerciseId} index ${expected.index} answer position`)
    assert.equal(display.response.choices[correctIndex].text, expected.correctText,
      `${expected.exerciseId} index ${expected.index} independently expected answer`)

    const actualWrong = display.response.choices.flatMap((choice, index) => {
      if (choice.id === correctId) return []
      const feedback = grading.solution.choiceFeedback.find(({ choiceId }) => choiceId === choice.id)
      assert.ok(feedback, `feedback exists for ${expected.exerciseId} index ${expected.index} choice ${index}`)
      return [[index, choice.text, feedback.misconception, feedback.reviewSectionRefs]]
    })
    assert.deepEqual(actualWrong, expected.wrong, `${expected.exerciseId} index ${expected.index} distractor table`)
  }
})
