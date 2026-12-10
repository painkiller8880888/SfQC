import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getExerciseGradingData,
  getExerciseQuestionDisplay,
  validateLessonRegistry,
} from '../src/lesson-contract.mjs'
import { generateLessonExercise, lessonExerciseGenerators } from '../src/lesson-exercise-adapters.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { samplingIndependentCategories, samplingInlineExerciseIds } from '../src/sampling-exercises.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'

const lesson = lessonRegistry.lessons.find(({ lessonId }) => lessonId === 'sampling')
const definitions = lessonRegistry.exerciseCatalog.definitions.filter(({ lessonId }) => lessonId === 'sampling')

const choiceOracles = [
  {
    exerciseId: 'error-cause-classification', index: 0, correctIndex: 2,
    correctText: '測定誤差のかたより：量る段階で、どの袋も同じ向きに同じだけずれたこと',
    reviewRefs: ['sampling#error'],
    promptIncludes: ['電子はかりの表示がどの袋でも実際より 0.4 g 小さい', '乱数で20袋'],
    wrong: [
      [0, '標本変動：どの袋が選ばれたかによって、標本平均が変わったこと', '袋の選び直しによる変化としています。ここで問われているずれは、はかりがどの袋にも同じ向きに表示することから生じています。', ['sampling#error']],
      [1, '抽出の偏り：選び方によって、一部の袋が選ばれやすかったこと', '選び方による誤差としています。問題では乱数で袋を選び、ずれの原因は測定器にあります。', ['sampling#error']],
      [3, '測定誤差のばらつき：量るたびに向きや大きさの違うずれが生じたこと', '測定のたびに散らばる誤差としています。問題で示したのは、どの袋でも同じだけ小さく表示されるずれです。', ['sampling#error']],
    ],
  },
  {
    exerciseId: 'sample-size-and-bias', index: 0, correctIndex: 1,
    correctText: '上段だけから選ぶ偏りは残るが、上段内の標本変動の広がりは小さくなる傾向がある',
    reviewRefs: ['sampling#error'],
    promptIncludes: ['上段だけに番号を付け', '非復元', '測定誤差は無視できます'],
    wrong: [
      [0, '上段だけから選ぶ偏りも、上段内の標本変動も小さくなる', '標本数を増やす効果を偏りにも広げています。下段は抽出枠に含まれず、上段と下段の違いによるずれは残ります。', ['sampling#error']],
      [2, '偏りは小さくなるが、上段内の標本変動の広がりは変わらない', '偏りと標本変動の効果を逆にしています。上段だけという選び方は変わらず、上段の中で乱数抽出する標本数が増えます。', ['sampling#error']],
      [3, '偏りも標本変動も変わらない', '上段だけを選ぶ偏りは残りますが、乱数で選ぶ標本数が増えると、上段内の標本変動は小さくなる傾向があります。', ['sampling#error']],
    ],
  },
  {
    exerciseId: 'systematic-sampling-periodicity', index: 0, correctIndex: 3,
    correctText: '標本には開始と同じ1つのキャビティだけが入る。開始を等確率で選べば偏りはないが、1回の標本平均は全体平均から大きく離れうる',
    reviewRefs: ['sampling#design'],
    promptIncludes: ['キャビティ1、2、3、4', '開始を1〜8番', '8個おき'],
    wrong: [
      [0, '標本には4つのキャビティが入るので、標本平均は全体平均から離れにくい', '間隔8は並びの周期4の倍数です。開始点が変わっても、1回の標本に入るキャビティは1種類です。', ['sampling#design']],
      [1, '標本には1つのキャビティだけが入るため、製品ごとの選ばれる確率が異なり、標本平均に偏りが生じる', '開始は1〜8から等確率で選びます。各製品の包含確率は等しく、開始全体で平均した標本平均に偏りはありません。', ['sampling#error', 'sampling#design']],
      [2, '標本には2つのキャビティが入り、標本平均は全体平均から離れにくい', '8個おきは4個周期と一致するため、開始と同じキャビティだけが選ばれます。', ['sampling#design']],
    ],
  },
  {
    exerciseId: 'sampling-error-causes', index: 0, correctIndex: 0,
    correctText: '測定誤差を無視できる条件で、どのボルトが選ばれたかによって標本平均が変わったこと（標本変動）',
    reviewRefs: ['sampling#error'],
    promptIncludes: ['ボルト2000本', '測定誤差を無視できる', '40.03 mm'],
    wrong: [
      [1, '抽出の偏り：選び方によって一部のボルトが選ばれやすかったこと', '乱数による抽出と、測定誤差を無視できる条件が示されています。この差は選び方の偏りや測定のずれからではありません。', ['sampling#error']],
      [2, '測定誤差：ボルトを測る段階で長さが本当の値からずれたこと', '問題では、測定誤差を無視できる精度を独立に確認しています。乱数で選んだ標本平均が母平均と異なるのは標本変動で起こりえます。', ['sampling#error']],
    ],
  },
  {
    exerciseId: 'sampling-error-causes', index: 1, correctIndex: 1,
    correctText: '件数だけでは代表性や精度は保証されず、回答者が自分で答えることによる偏りが残りうる',
    reviewRefs: ['sampling#error'],
    promptIncludes: ['回答400件', '自分で記入', '最も注意すべき'],
    wrong: [
      [0, '回答が400件と多いので、利用者全体を代表し、偏りの心配はない', '回答数だけでは、誰が回答しやすかったかは分かりません。回答するかどうかを利用者が選んでいます。', ['sampling#error']],
      [2, '回答を無作為に選んでいないので、標本変動だけが大きくなる', '無作為でない選び方では、回答しやすい利用者が多く含まれる偏りが起こりえます。回答数だけから標本変動の大きさも判断できません。', ['sampling#error']],
    ],
  },
  {
    exerciseId: 'sampling-error-causes', index: 2, correctIndex: 2,
    correctText: '測定誤差のばらつき：同じものを測っても測るたびに値が散らばった',
    reviewRefs: ['sampling#error'],
    promptIncludes: ['同じ基準ゲージ', '10回測り直し', '24.998〜25.003 mm'],
    wrong: [
      [0, '標本変動：10回でどのゲージが選ばれたかによって値が変わった', '測った対象は同じ1個のゲージです。標本に含まれる対象の違いはありません。', ['sampling#error']],
      [1, '抽出の偏り：選び方の手順によって特定のゲージが選ばれやすかった', '同じゲージを測り直しており、ゲージを選ぶ手順はありません。', ['sampling#error']],
    ],
  },
  {
    exerciseId: 'sampling-methods', index: 0, correctIndex: 1,
    correctText: '集落抽出',
    reviewRefs: ['sampling#design'],
    promptIncludes: ['1200個', '乱数で3箱', 'すべて検査'],
    wrong: [
      [0, '層別抽出', '層別抽出では各層の中から標本を選びます。この事例では、箱を選び、選ばれた箱の中をすべて調べています。', ['sampling#design']],
      [2, '二段抽出', '二段抽出では、選んだ箱などのまとまりの中から、さらに対象を選びます。この事例では箱の中を全数調べています。', ['sampling#design']],
    ],
  },
  {
    exerciseId: 'sampling-methods', index: 1, correctIndex: 0,
    correctText: 'このロットの母平均を見積もる手掛かりになる。別日や工程全体の平均まで述べるには、それらの変動を含む抽出計画が別に必要',
    reviewRefs: ['sampling#error', 'sampling#design'],
    promptIncludes: ['ロット T-05', '全24本', '述べる範囲'],
    wrong: [
      [1, '乱数で選んだので、同じ工程で作る別日や今後の製品も同じ平均だと結論できる', '乱数抽出は、このロット内での選び方を定めています。別日や今後の工程条件を抽出枠に含めていません。', ['sampling#error', 'sampling#design']],
      [2, '4本という標本数では、ロットについて何も見積もれず、全数調査だけが使える', '標本からロットの値を見積もることはできますが、1回の標本には標本変動があります。標本数だけで一般化可能性が決まるわけではありません。', ['sampling#error', 'sampling#design']],
    ],
  },
  {
    exerciseId: 'sampling-methods', index: 2, correctIndex: 0,
    correctText: '1回の標本には開始と同じヘッドの袋だけが入る。開始を等確率にすれば偏りはないが、この周期と間隔では標本平均が母平均から大きく離れうる',
    reviewRefs: ['sampling#error', 'sampling#design'],
    promptIncludes: ['2つのヘッド', '開始を1〜10番', '10袋おき'],
    wrong: [
      [1, '袋ごとに選ばれる確率が異なるので、必ず標本平均に偏りが生じる', '開始を1〜10から等確率で決めるため、各袋が選ばれる確率は同じです。この例の問題は1回の標本のばらつきです。', ['sampling#error', 'sampling#design']],
      [2, '両方のヘッドから交互に袋が入るため、標本平均は母平均に近くなる', '間隔10はヘッドの周期2の倍数です。1回の標本には一方のヘッドだけの袋が入ります。', ['sampling#design']],
    ],
  },
]

const numericOracles = [
  {
    exerciseId: 'proportional-allocation-inline', index: 0, correct: '30',
    field: 'ライン1から選ぶ数', unit: '個', total: 50, allocations: ['ライン1 30 個', 'ライン2 20 個'],
  },
  {
    exerciseId: 'sampling-proportional-allocation', index: 0, correct: '16',
    field: 'ライン1から選ぶ数', unit: '個', total: 40, allocations: ['ライン1 16 個', 'ライン2 24 個'],
  },
  {
    exerciseId: 'sampling-proportional-allocation', index: 1, correct: '15',
    field: 'B棟から選ぶ数', unit: '個', total: 30, allocations: ['A棟 9 個', 'B棟 15 個', 'C棟 6 個'],
  },
  {
    exerciseId: 'sampling-proportional-allocation', index: 2, correct: '35',
    field: '昼勤から選ぶ数', unit: '袋', total: 50, allocations: ['昼勤 35 袋', '夜勤 15 袋'],
  },
]

function generate(exerciseId, index) {
  return generateLessonExercise('sampling', exerciseId, index)
}

test('sampling is included with the adopted sections, sources, prerequisites, and figures', () => {
  assert.equal(validateLessonRegistry(lessonRegistry), true)
  assert.equal(lesson.availability, 'included')
  assert.deepEqual(lesson.declaredSectionIds, ['error', 'design'])
  assert.deepEqual(lesson.commonPrerequisites, ['population-sample', 'descriptive-statistics'])
  assert.deepEqual(lesson.sourceItemIds, ['SRC-0004', 'SRC-0006'])
  assert.deepEqual(lesson.sourceRefs, ['jsa-l3', 'jsa-l4', 'jsa-l2'])
  assert.deepEqual(lesson.figures.map(({ figureId, rendererRef }) => [figureId, rendererRef]), [
    ['FIG-SAMPLING-ERROR', 'code:sampling-error'],
    ['FIG-SAMPLING-DESIGN', 'code:sampling-design'],
  ])
  assert.deepEqual(samplingInlineExerciseIds, [
    'error-cause-classification', 'sample-size-and-bias',
    'proportional-allocation-inline', 'systematic-sampling-periodicity',
  ])
  assert.deepEqual(samplingIndependentCategories.map(({ id, exerciseIds }) => [id, [...exerciseIds]]), [
    ['error-cause', ['sampling-error-causes']],
    ['sampling-method', ['sampling-methods']],
    ['proportional-allocation', ['sampling-proportional-allocation']],
  ])
  assert.equal(definitions.length, 7)
})

test('the lesson distinguishes sample variation, selection bias, and measurement error', () => {
  const errorSection = lesson.sections.find(({ sectionId }) => sectionId === 'error')
  const designSection = lesson.sections.find(({ sectionId }) => sectionId === 'design')
  assert.ok(errorSection)
  assert.ok(designSection)
  assert.ok(errorSection.blocks.some((block) => block.kind === 'details'
    && /非復元抽出と不偏分散/u.test(block.summary)))
  const varianceDetails = errorSection.blocks.find((block) => block.kind === 'details'
    && /非復元抽出と不偏分散/u.test(block.summary))
  const varianceText = varianceDetails.blocks.flatMap((block) => block.parts?.map((part) => part.text) ?? []).join(' ')
  assert.match(varianceText, /N > 1/u)
  assert.match(varianceText, /2 ≤ n ≤ N/u)
  assert.match(varianceText, /N ÷ \(N − 1\) 倍/u)
  assert.match(varianceText, /独立に選ぶ条件/u)
  assert.ok(varianceDetails.blocks.some((block) => block.kind === 'lessonRef'
    && block.targetRef === 'descriptive-statistics#variance'))
  const generalizationDetails = designSection.blocks.find((block) => block.kind === 'details'
    && /一般化の範囲/u.test(block.summary))
  assert.ok(generalizationDetails)
  assert.match(generalizationDetails.blocks.map((block) => block.parts?.map((part) => part.text).join(' ') ?? '').join(' '),
    /別日や工程全体の平均を述べるには/u)
})

test('all choice cases have independent fixed answers, complete error feedback, and stable review links', () => {
  assert.equal(choiceOracles.length, 9)
  for (const oracle of choiceOracles) {
    const instance = generate(oracle.exerciseId, oracle.index)
    const repeated = generate(oracle.exerciseId, oracle.index)
    const display = getExerciseQuestionDisplay(instance)
    const grading = getExerciseGradingData(instance)
    assert.deepEqual(display, getExerciseQuestionDisplay(repeated), `${oracle.exerciseId} ${oracle.index} display is reproducible`)
    assert.deepEqual(grading, getExerciseGradingData(repeated), `${oracle.exerciseId} ${oracle.index} grading is reproducible`)
    assert.equal(grading.evaluation.type, 'choice')
    assert.equal(grading.evaluation.correctChoiceId, `choice-${oracle.correctIndex}`)
    assert.equal(display.response.choices[oracle.correctIndex].text, oracle.correctText)
    assert.deepEqual(display.reviewSectionRefs, oracle.reviewRefs)
    for (const included of oracle.promptIncludes) assert.ok(display.prompt.includes(included), included)
    for (const [choiceIndex, text] of oracle.wrong) {
      assert.equal(display.response.choices[choiceIndex].text, text)
    }
    assert.deepEqual(grading.solution.choiceFeedback.map(({ choiceId, misconception, reviewSectionRefs }) =>
      [choiceId, misconception, reviewSectionRefs]),
    oracle.wrong.map(([choiceIndex, , misconception, refs]) => [`choice-${choiceIndex}`, misconception, refs]))
    assert.equal(oracle.wrong.length, display.response.choices.length - 1)
    assert.ok(grading.solution.steps.length >= 2)
  }

  const boltCase = getExerciseQuestionDisplay(generate('sampling-error-causes', 0))
  const boltFeedback = getExerciseGradingData(generate('sampling-error-causes', 0)).solution.choiceFeedback
  assert.match(boltCase.prompt, /測定誤差を無視できること/u)
  assert.ok(boltFeedback.every(({ misconception }) => !/測定器にずれがない/u.test(misconception)))
  assert.ok(boltFeedback.some(({ misconception }) => /測定誤差を無視できる精度/u.test(misconception)))
  const inlineBias = getExerciseGradingData(generate('sample-size-and-bias', 0)).solution.steps.join(' ')
  assert.match(inlineBias, /n = 10でもn = 100でも同じ/u)
  assert.match(inlineBias, /上段の母平均/u)
})

test('proportional allocation cases conserve totals and grade their independently computed integer answers', () => {
  for (const oracle of numericOracles) {
    const instance = generate(oracle.exerciseId, oracle.index)
    const repeated = generate(oracle.exerciseId, oracle.index)
    const display = getExerciseQuestionDisplay(instance)
    const grading = getExerciseGradingData(instance)
    const field = display.response.fields[0]
    assert.deepEqual(display, getExerciseQuestionDisplay(repeated))
    assert.deepEqual(grading, getExerciseGradingData(repeated))
    assert.equal(display.response.type, 'numeric')
    assert.equal(field.label, oracle.field)
    assert.equal(field.unit, oracle.unit)
    assert.equal(field.integer, true)
    assert.deepEqual(grading.evaluation.answers, [{
      fieldId: field.id, expected: oracle.correct, roundingDigits: 0, integer: true,
    }])
    for (const allocation of oracle.allocations) assert.ok(grading.solution.steps[2].includes(allocation))
    assert.match(grading.solution.steps[2], new RegExp(`合計は ${oracle.total} ${oracle.unit}`))
    assert.equal(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, {
      [field.id]: oracle.correct,
    }).isCorrect, true)
    assert.equal(gradeNumericExerciseAnswers(display.response.fields, grading.evaluation.answers, {
      [field.id]: String(Number(oracle.correct) + 1),
    }).isCorrect, false)
  }
})

test('all declared generation ranges reject inputs outside their contracts', () => {
  for (const exerciseId of samplingInlineExerciseIds) {
    assert.throws(() => generate(exerciseId, 1), RangeError)
  }
  for (const { exerciseIds } of samplingIndependentCategories) {
    assert.throws(() => generate(exerciseIds[0], 3), RangeError)
  }
  assert.throws(() => lessonExerciseGenerators['sampling-independent']({
    generation: { typeId: 'unknown' },
  }, 0), RangeError)
})
