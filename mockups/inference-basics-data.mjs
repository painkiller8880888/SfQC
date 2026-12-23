import { createSamplingRandom } from '../src/figures/sampling-figure-data.mjs'

/** @typedef {import('../src/lesson-contract.d.mts').ExerciseQuestion} ExerciseQuestion */
/** @typedef {{ text: string, hint?: string, refs?: string[] }} Choice */
/** @typedef {{ id: string, category: 'section' | 'hypothesis-conclusion', prompt: string, choices: Choice[], correct: number, explanation: string, refs: string[] }} Question */

export const reviewNotes = {
  estimation: {
    title: '点推定と区間推定',
    text: '点推定は母数を一つの値で見積もります。信頼区間は標本から区間を作る手続きです。母数を固定して抽出を繰り返すと、同じ手続きで作った区間の所定の割合が母数を含みます。',
  },
  testing: {
    title: '仮説と p 値',
    text: '帰無仮説の下で、観測した統計量と同程度以上に対立仮説に沿って極端な結果が出る確率が p 値です。両側では両方の裾を考えます。対立仮説と裾は観測前に定めます。',
  },
  errors: {
    title: '判断と誤り',
    text: '帰無仮説が真なのに棄却するのが第 I 種の誤りです。指定した対立値が真なのに棄却しないのが第 II 種の誤りです。非棄却だけでは同等性は証明できません。',
  },
  'population-sample': {
    title: '母集団と標本',
    text: '母集団は調べたい対象全体、標本はそこから取り出した一部です。母平均は母集団の性質を表し、標本平均は抽出ごとに変わりえます。',
  },
  'probability-foundations': {
    title: '確率と独立',
    text: '確率は事象の起こりやすさを表します。独立な試行では、一方の結果を知っても他方の確率は変わりません。条件を置いた確率では、その条件の下で起こる事象を考えます。',
  },
}

/** @type {Question[]} */
export const questions = [
  {
    id: 'interval', category: 'section',
    prompt: '同じ手続きで多数の標本を取り、95%信頼区間を作ります。信頼水準は何を表しますか。',
    choices: [
      { text: '作った区間が母平均を含む割合の長期的な性質' },
      { text: '今回の母平均が区間内を移動する割合', hint: '母平均と抽出ごとに変わる量を整理しましょう。', refs: ['estimation', 'population-sample'] },
      { text: '個々の製品の95%が入る範囲', hint: '製品の値と母平均の推定を区別しましょう。', refs: ['estimation', 'population-sample'] },
    ],
    correct: 0,
    explanation: '母平均は固定されています。同じ手続きで区間を作り続けると、母平均を含む割合は信頼水準に近づきます。',
    refs: ['estimation', 'population-sample'],
  },
  {
    id: 'p-value', category: 'section',
    prompt: 'ある検定で p 値が 0.08 でした。p 値の意味として適切なものを選んでください。',
    choices: [
      { text: '帰無仮説が正しい確率は8%', hint: '何を仮定して確率を求めたか確認しましょう。', refs: ['testing', 'probability-foundations'] },
      { text: '帰無仮説の下で観測値以上に極端な結果が出る確率が8%' },
      { text: '今回の判断が誤る確率は8%', hint: '結果の確率と判断の誤りを区別しましょう。', refs: ['testing', 'errors'] },
    ],
    correct: 1,
    explanation: 'p 値は帰無仮説を仮定したときの統計量の裾の確率です。帰無仮説自体の確率を表しません。',
    refs: ['testing', 'probability-foundations'],
  },
  {
    id: 'upper-example', category: 'section',
    prompt: '上側を事前に選び、p = 0.0359、有意水準5%でした。母平均50 gについてどう判断しますか。',
    choices: [
      { text: '帰無仮説を棄却する' },
      { text: '帰無仮説を棄却できない', hint: 'p 値と事前の有意水準を比較しましょう。', refs: ['testing'] },
      { text: '母平均が50 gであることを証明した', hint: '検定が示せる結論の範囲を確認しましょう。', refs: ['errors'] },
    ],
    correct: 0,
    explanation: '上側の p 値は0.05より小さいので、帰無仮説を棄却します。',
    refs: ['testing', 'errors'],
  },
  {
    id: 'two-sided-example', category: 'section',
    prompt: '両側を事前に選び、p = 0.0719、有意水準5%でした。母平均50 gについてどう判断しますか。',
    choices: [
      { text: '帰無仮説を棄却する', hint: '両側の p 値と有意水準を比較しましょう。', refs: ['testing'] },
      { text: '帰無仮説を棄却できない' },
      { text: '上側に変更して棄却する', hint: '検定の方向を決める時点を確認しましょう。', refs: ['testing', 'errors'] },
    ],
    correct: 1,
    explanation: '両側の p 値は0.05より大きいので棄却できません。両側95%信頼区間も50 gを含みます。',
    refs: ['testing', 'estimation', 'errors'],
  },
  {
    id: 'non-rejection', category: 'section',
    prompt: '有意水準5%で帰無仮説を棄却できませんでした。どの結論が適切ですか。',
    choices: [
      { text: '基準値と同等であることが証明された', hint: '証拠が不足した場合に言える範囲を確認しましょう。', refs: ['errors', 'testing'] },
      { text: '対立仮説が誤りであることが証明された', hint: '仮説を棄却できない場合の限界を確認しましょう。', refs: ['errors'] },
      { text: '帰無仮説を棄却するだけの証拠が得られなかった' },
    ],
    correct: 2,
    explanation: '非棄却は同等性の証明を意味しません。検出力が低い場合にも差を検出できないことがあります。',
    refs: ['errors', 'testing'],
  },
  {
    id: 'upper-test', category: 'hypothesis-conclusion',
    prompt: '充填量が基準の80 gより多いかを調べると事前に決めました。上側検定で p = 0.03、有意水準5%です。適切な判断を選んでください。',
    choices: [
      { text: '母平均が80 gより多いという証拠がある' },
      { text: '母平均が80 gである確率は3%', hint: 'p 値が何の確率か確かめましょう。', refs: ['testing'] },
      { text: '基準値との差は検出できない', hint: '事前に決めた有意水準と p 値を比べましょう。', refs: ['testing'] },
    ],
    correct: 0,
    explanation: '上側の p 値は有意水準より小さいので帰無仮説を棄却し、増加を示す証拠があると判断します。',
    refs: ['testing'],
  },
  {
    id: 'two-sided', category: 'hypothesis-conclusion',
    prompt: '部品の平均径が10 mmと異なるかを両側で調べます。p = 0.07、有意水準5%です。適切な判断を選んでください。',
    choices: [
      { text: '平均径は10 mmと等しいと証明できた', hint: '非棄却から同等性を判断できるか確認しましょう。', refs: ['errors'] },
      { text: '両側の差を示す十分な証拠は得られなかった' },
      { text: '片側に変更して有意と判断する', hint: '裾を決める時点を確認しましょう。', refs: ['testing'] },
    ],
    correct: 1,
    explanation: '両側の p 値が有意水準を上回るため棄却できません。結果を見て検定の方向を変更しません。',
    refs: ['testing', 'errors'],
  },
  {
    id: 'error-type', category: 'section',
    prompt: '帰無仮説が真のときに棄却することを何と呼びますか。',
    choices: [
      { text: '第 II 種の誤り', hint: '仮説が真かどうかと判断の組合せを確認しましょう。', refs: ['errors'] },
      { text: '第 I 種の誤り' },
      { text: '正しい判断', hint: '帰無仮説が真の場合の棄却を考えましょう。', refs: ['errors'] },
    ],
    correct: 1,
    explanation: '帰無仮説が真なのに棄却する誤りが第 I 種です。指定した対立値が真なのに非棄却なら第 II 種です。',
    refs: ['errors'],
  },
]

// The mock questions follow the existing display, evaluation and solution contract.
/** @param {Question} question @returns {ExerciseQuestion} */
export function toExerciseQuestion(question) {
  const choices = question.choices.map((choice, index) => ({ id: String(index), text: choice.text }))
  return {
    display: { prompt: question.prompt, response: { type: 'choice', choices }, reviewSectionRefs: question.refs },
    evaluation: { type: 'choice', correctChoiceId: String(question.correct) },
    solution: {
      explanation: question.explanation,
      choiceFeedback: question.choices.flatMap((choice, index) => choice.hint
        ? [{ choiceId: String(index), misconception: choice.hint, reviewSectionRefs: choice.refs ?? question.refs }]
        : []),
    },
  }
}

/** @param {number} size @param {number} repetitions @param {number} seed */
export function drawSampleMeans(size, repetitions = 20, seed = 191) {
  if (!Number.isSafeInteger(size) || size < 1 || !Number.isSafeInteger(repetitions) || repetitions < 1) {
    throw new RangeError('標本サイズと反復回数は正の整数にしてください。')
  }
  const random = createSamplingRandom(seed)
  return Array.from({ length: repetitions }, () => {
    let total = 0
    for (let index = 0; index < size; index++) {
      const radius = Math.sqrt(-2 * Math.log(1 - random()))
      total += 50 + 4 * radius * Math.cos(2 * Math.PI * random())
    }
    return total / size
  })
}

/** @param {number} size @param {number} confidence */
export function confidenceIntervals(size, confidence) {
  const criticalValues = new Map([[90, 1.644853627], [95, 1.959963985], [99, 2.575829304]])
  const critical = criticalValues.get(confidence)
  if (critical === undefined) throw new RangeError('信頼水準は90、95、99から選んでください。')
  const standardError = 4 / Math.sqrt(size)
  const intervals = drawSampleMeans(size).map((mean) => {
    const lower = mean - critical * standardError
    const upper = mean + critical * standardError
    return { mean, lower, upper, covers: lower <= 50 && 50 <= upper }
  })
  return { standardError, intervals, covered: intervals.filter((interval) => interval.covers).length }
}
