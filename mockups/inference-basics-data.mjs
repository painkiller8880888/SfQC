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

// Local sections exist only in this mock. Prerequisite references resolve to published sections.
export const reviewRefs = {
  estimation: 'inference-basics#estimation',
  testing: 'inference-basics#testing',
  errors: 'inference-basics#errors',
  'population-sample': 'population-sample#parameter-statistic',
  'probability-foundations': 'probability-foundations#conditional',
}

/** @type {Question[]} */
export const questions = [
  {
    id: 'interval', category: 'section',
    prompt: '工程から100回独立に標本を取り、同じ方法で95%信頼区間を作ると92区間が真の母平均を含みました。結果の解釈を選んでください。',
    choices: [
      { text: '92区間という結果は有限回の抽出の変動で起こりうる' },
      { text: '母平均が各回で変化したため8区間が外れた', hint: '反復抽出で固定する量と変わる量を確認しましょう。', refs: ['estimation', 'population-sample'] },
      { text: '95%信頼区間なら必ず95区間が母平均を含むはずだ', hint: '長期的な割合と100回で観測する割合の違いを確認しましょう。', refs: ['estimation'] },
    ],
    correct: 0,
    explanation: '母平均は固定されています。同じ手続きで区間を作り続けると、母平均を含む割合は信頼水準に近づきます。',
    refs: ['estimation', 'population-sample'],
  },
  {
    id: 'p-value', category: 'section',
    prompt: '工程の基準値を検定したところ p = 0.08 でした。担当者が「基準値が正しい確率は8%」と述べました。この説明をどう評価しますか。',
    choices: [
      { text: '適切である。観測結果をもとに基準値が正しい確率を表している', hint: '帰無仮説を条件にした確率と、結果を条件に仮説を考える向きを区別しましょう。', refs: ['testing', 'probability-foundations'] },
      { text: '不適切である。帰無仮説の下で観測結果と同程度以上に極端な結果が出る確率を表す' },
      { text: '不適切である。今回の検定で下した判断が誤る確率を表している', hint: '統計量の裾の確率と判断の誤りの確率を区別しましょう。', refs: ['testing', 'errors'] },
    ],
    correct: 1,
    explanation: 'p 値は帰無仮説を仮定したときの統計量の裾の確率です。帰無仮説自体の確率を表しません。',
    refs: ['testing', 'probability-foundations'],
  },
  {
    id: 'upper-example', category: 'section',
    prompt: '別工程の充填量が基準65 gを超えるか、事前に上側検定を選びました。p = 0.0446、有意水準5%です。どう判断しますか。',
    choices: [
      { text: '帰無仮説を棄却する' },
      { text: '帰無仮説を棄却できない', hint: '0.0446と5%を同じ尺度で比べ、棄却域との位置を確認しましょう。', refs: ['testing'] },
      { text: '母平均が65 gであることを証明した', hint: '棄却・非棄却の判断から母平均の等しさを証明できるか確認しましょう。', refs: ['errors'] },
    ],
    correct: 0,
    explanation: '上側の p 値は0.05より小さいので、帰無仮説を棄却します。',
    refs: ['testing', 'errors'],
  },
  {
    id: 'two-sided-example', category: 'section',
    prompt: '同じ別工程で基準65 gとの差を調べる両側検定を事前に選んだ場合、p = 0.0891、有意水準5%です。どう判断しますか。',
    choices: [
      { text: '帰無仮説を棄却する', hint: '両側の0.0891が0.05を下回るか確認しましょう。', refs: ['testing'] },
      { text: '帰無仮説を棄却できない' },
      { text: '上側に変更して棄却する', hint: '結果を見て両側から上側へ変更すると事前の判断基準がどう変わるか確認しましょう。', refs: ['testing', 'errors'] },
    ],
    correct: 1,
    explanation: '両側の p 値は0.05より大きいので棄却できません。対応する両側95%信頼区間は65 gを含みます。',
    refs: ['testing', 'estimation', 'errors'],
  },
  {
    id: 'boundary', category: 'section',
    prompt: '検定の判断規則を p ≤ α で棄却と事前に定めました。p = 0.05、α = 0.05 のときの判断を選んでください。',
    choices: [
      { text: '帰無仮説を棄却する' },
      { text: '等しいので必ず棄却できない', hint: '事前の規則に等号が含まれるか確認しましょう。', refs: ['testing'] },
      { text: '帰無仮説が5%の確率で正しい', hint: 'p 値と仮説自体の確率を区別しましょう。', refs: ['testing', 'probability-foundations'] },
    ],
    correct: 0,
    explanation: 'ここで定めた規則は p ≤ α です。境界の等号を含むので棄却します。',
    refs: ['testing'],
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
    prompt: '充填量が基準の80 gより多いかを調べると事前に決めました。対応する上側検定で p = 0.03、有意水準5%でした。対立仮説と結論の組を選んでください。',
    choices: [
      { text: 'μ > 80 g。増加を示す十分な証拠がある' },
      { text: 'μ ≠ 80 g。差を示す十分な証拠がある', hint: '調べたい方向と、指定した対立仮説の方向を確認しましょう。', refs: ['testing'] },
      { text: 'μ > 80 g。増加を示す証拠は十分でない', hint: '事前に決めた有意水準と p 値を比べましょう。', refs: ['testing'] },
    ],
    correct: 0,
    explanation: '上側の p 値は有意水準より小さいので帰無仮説を棄却し、増加を示す証拠があると判断します。',
    refs: ['testing'],
  },
  {
    id: 'two-sided', category: 'hypothesis-conclusion',
    prompt: '部品の平均径が10 mmと異なるかを調べます。対応する両側検定で p = 0.07、有意水準5%です。対立仮説と結論の組を選んでください。',
    choices: [
      { text: 'μ = 10 mm。平均径が等しいと証明できた', hint: '非棄却から同等性を判断できるか確認しましょう。', refs: ['errors'] },
      { text: 'μ ≠ 10 mm。差を示す十分な証拠は得られなかった' },
      { text: 'μ > 10 mm。増加を示す十分な証拠がある', hint: '調べたい方向と裾を決める時点を確認しましょう。', refs: ['testing'] },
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
    display: { prompt: question.prompt, response: { type: 'choice', choices }, reviewSectionRefs: question.refs.map(ref => reviewRefs[/** @type {keyof typeof reviewRefs} */ (ref)]) },
    evaluation: { type: 'choice', correctChoiceId: String(question.correct) },
    solution: {
      explanation: question.explanation,
      choiceFeedback: question.choices.flatMap((choice, index) => choice.hint
        ? [{ choiceId: String(index), misconception: choice.hint, reviewSectionRefs: (choice.refs ?? question.refs).map(ref => reviewRefs[/** @type {keyof typeof reviewRefs} */ (ref)]) }]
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
