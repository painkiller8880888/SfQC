import { poissonEvent } from './poisson-distribution.mjs'
import { gradeDecimalAnswer } from './question-grading.mjs'

const lessonId = 'poisson-distribution'
/** @param {string[]} ids */
const refs = (ids) => ids.map(id => id.includes('#') ? id : lessonId + '#' + id)
/** @typedef {{type: string, prompt: string, choices?: string[], answer?: number, fields?: {label: string, unit: string, roundingDigits: number}[], answers?: string[], steps: string[], solution: string, reviewSectionRefs: string[], choiceFeedback?: {choiceIndex: number, misconception: string, reviewSectionRefs: string[]}[], numericErrorHint?: string}} Question */
/** @param {string} prompt @param {string[]} choices @param {number} answer @param {string[]} steps @param {string[]} sections @param {([string,string[]]|null)[]} feedback @returns {Question} */
const choice = (prompt, choices, answer, steps, sections, feedback) => ({
  type: 'choice', prompt, choices, answer, steps, solution: steps.join(' '), reviewSectionRefs: refs(sections),
  choiceFeedback: choices.flatMap((_, choiceIndex) => choiceIndex === answer ? [] : [{
    choiceIndex, misconception: feedback[choiceIndex]?.[0] ?? '', reviewSectionRefs: refs(feedback[choiceIndex]?.[1] ?? []),
  }]),
})
/** @param {string} prompt @param {string} answer @param {string} label @param {string} unit @param {string[]} steps @param {string[]} sections @param {string} numericErrorHint @returns {Question} */
const numeric = (prompt, answer, label, unit, steps, sections, numericErrorHint) => ({
  type: 'numeric', prompt, fields: [{ label, unit, roundingDigits: 4 }], answers: [String(answer)],
  steps, solution: steps.join(' '), reviewSectionRefs: refs(sections), numericErrorHint,
})
const inlineIds = [
  ['count-or-product', 'poisson-model'], ['exposure-mean', 'poisson-model'],
  ['point-calculation', 'point-probability'], ['factorial-reasoning', 'point-probability'],
  ['complement-calculation', 'cumulative'], ['outside-table', 'cumulative'],
  ['exposure-variance', 'mean-variance'], ['moment-reasoning', 'mean-variance'],
  ['approximation-judgment', 'binomial-approximation'],
]
/** @type {Question[]} */
const inline = [
  choice('傷の記録が製品Aに3件、製品Bに1件あります。傷の件数と不適合品数を選んでください。',
    ['4件と2個', '2件と4個', '4件と4個'], 0, ['傷は3＋1＝4件、傷のある製品は2個です。'], ['poisson-model'], [null,
      ['傷の行と製品の数を区別しましょう。', ['poisson-model']], ['同じ製品に複数の傷があります。', ['poisson-model']]]),
  numeric('6 m²あたりの傷の発生率が0.4件/m²です。期待件数λを求めてください。小数第4位まで答えてください。', '2.4', 'λ', '件',
    ['0.4件/m²×6 m²＝2.4件です。'], ['poisson-model'], '率と曝露量の単位を確認しましょう。'),
  numeric('Po(1) の P(X＝2) を求めてください。e^(−1)≈0.367879 を使い、小数第4位まで答えてください。', '0.1839', 'P(X＝2)', '',
    ['e^(−1)×1²/2!＝0.183939…です。最後に丸めます。'], ['point-probability'], '階乗と指数の位置を確認しましょう。'),
  choice('Po(3) の P(X＝3) を e^(−3)×3³ と計算しました。最初に直す箇所を選んでください。',
    ['指数の符号', '3!で割る操作', 'λの値'], 1, ['点確率には3!による割り算が必要です。'], ['point-probability'], [
      ['指数は−λです。', ['point-probability']], null, ['この例のλは3です。', ['point-probability']]]),
  numeric('Po(1) の P(X≥2) を求めてください。e^(−1)≈0.367879 を使い、小数第4位まで答えてください。', '0.2642', 'P(X≥2)', '',
    ['余事象はX≤1です。1−2e^(−1)＝0.264241…です。'], ['cumulative', 'probability-foundations#complement-addition'], '以上の境界と余事象を確認しましょう。'),
  choice('表がX＝0から7までを示しています。Po(2) の表外に残る確率について選んでください。',
    ['X≥8に正の確率が残る', 'X＝7より先は確率0', '表外の確率は必ず1'], 0, ['λが正ならどの有限の整数にも正の点確率があります。'], ['cumulative'], [null,
      ['表の終わりは分布の終わりを表しません。', ['cumulative']], ['表内にも正の確率があります。', ['cumulative']]]),
  numeric('一定率0.3件/m²で、検査面積を10 m²から20 m²に増やします。Poissonモデルの分散を求めてください。', '6', 'V[X]', '件²',
    ['λ＝0.3×20＝6です。ポアソン分布の分散はλです。'], ['mean-variance'], '変更後の曝露量と分散の関係を確認しましょう。'),
  choice('Po(9) の平均、分散、標準偏差の組を選んでください。',
    ['9件、9件²、3件', '9件、3件²、9件', '3件、9件²、9件'], 0, ['平均と分散はλ、標準偏差は√λです。'], ['mean-variance'], [null,
      ['分散と標準偏差の関係を確認しましょう。', ['mean-variance']], ['平均と標準偏差を区別しましょう。', ['mean-variance']]]),
  choice('独立な製品100個の不適合確率が各0.02です。少なくとも2個の確率を近似する際の確認を選んでください。',
    ['λ＝npを対応させ、目的の裾確率の差を確かめる', '点確率の最大差が裾の誤差上限になる', 'nだけで常に十分な精度を保証できる'], 0,
    ['λ＝2です。目的の裾確率を両モデルで比較します。'], ['binomial-approximation'], [null,
      ['点ごとの差と和の差は異なります。', ['binomial-approximation']], ['pと目的の確率も確認しましょう。', ['binomial-approximation']]]),
]
/** @type {import('./lesson-contract.mjs').ExerciseDefinition[]} */
export const poissonInlineDefinitions = inline.map((source, index) => {
  const { type, prompt, reviewSectionRefs, steps, solution } = source
  const response = type === 'choice' ? { type, choices: source.choices?.map((text, i) => ({ id: 'choice-' + i, text })) }
    : { type, fields: source.fields?.map((field, i) => ({ id: 'answer-' + (i + 1), ...field })) }
  const evaluation = type === 'choice' ? { type, correctChoiceId: 'choice-' + source.answer }
    : { type, answers: source.answers?.map((expected, i) => ({ fieldId: 'answer-' + (i + 1), expected, roundingDigits: 4 })) }
  const solutionData = { explanation: solution, steps,
    ...(source.choiceFeedback ? { choiceFeedback: source.choiceFeedback.map(({ choiceIndex, ...rest }) => ({ choiceId: 'choice-' + choiceIndex, ...rest })) } : {}),
    ...(source.numericErrorHint ? { numericErrorHint: source.numericErrorHint } : {}),
  }
  return /** @type {import('./lesson-contract.mjs').ExerciseDefinition} */ (/** @type {unknown} */ ({ lessonId, exerciseId: inlineIds[index][0], revision: 1, placement: { kind: 'section', sectionId: inlineIds[index][1] },
    generation: { kind: 'fixed', question: { display: { prompt, response, reviewSectionRefs }, evaluation, solution: solutionData } } }))
})
const judgments = [
  choice('重ならない区画の傷の件数は独立で、単位面積あたりの率は一定です。十分小さい区画で複数の傷が生じる確率は区画の面積に比べて無視できるとします。モデルを選んでください。',
    ['ポアソンモデルの条件に合う', '必ず二項分布になる', '面積だけから件数が確定する'], 0, ['一定率、独立な増分、微小区画で複数件が生じる確率を無視できる条件を満たします。'], ['poisson-model'], [null,
      ['傷の件数には固定した二値試行が与えられていません。', ['poisson-model']], ['期待件数は観測件数を固定しません。', ['poisson-model']]]),
  choice('検査時間が3倍で発生率が一定です。期待件数について選んでください。',
    ['3倍になる', '変わらない', '9倍になる'], 0, ['λ＝率×曝露量なので3倍です。'], ['poisson-model'], [null,
      ['曝露量の変化を確認しましょう。', ['poisson-model']], ['期待件数は曝露量に比例します。', ['poisson-model']]]),
  choice('1製品に傷が複数あります。不適合品数と傷の件数について選んでください。',
    ['傷の件数は不適合品数より多くなり得る', '必ず等しい', '傷は製品数を超えない'], 0, ['傷と製品は異なる単位です。'], ['poisson-model'], [null,
      ['1製品に複数の傷がある場合を確認しましょう。', ['poisson-model']], ['一つの製品に複数の傷を数えられます。', ['poisson-model']]]),
  choice('各区画の周辺分布がPo(1.2)と分かりました。区画ごとの不適合の有無の合計は必ず二項分布ですか。',
    ['必ず二項分布', '独立性を確認する必要がある', '平均だけで決まる'], 1, ['各区画の周辺分布だけでは区画間の独立性を保証できません。'], ['binomial-approximation', 'probability-foundations#independence'], [
      ['周辺分布から独立性は分かりません。', ['probability-foundations#independence']], null,
      ['平均だけで試行間の関係は決まりません。', ['binomial-approximation']]]),
]
export const poissonCategories = [
  { id: 'poisson-judgment', title: 'ポアソンモデルの判断', exerciseIds: ['poisson-judgment'] },
  { id: 'poisson-calculation', title: 'ポアソン分布の計算', exerciseIds: ['poisson-point', 'poisson-below', 'poisson-above', 'poisson-mean'] },
]
export const poissonTypes = [
  { typeId: 'poisson-judgment', mode: 'index', minimum: 0, maximum: 3 },
  ...poissonCategories[1].exerciseIds.map(typeId => ({ typeId, mode: 'seed', minimum: 1, maximum: 65535 })),
]
/** @param {string} typeId */
export function poissonCandidates(typeId) {
  const mode = /** @type {Record<string,string>} */ ({ 'poisson-point': 'eq', 'poisson-below': 'le', 'poisson-above': 'ge', 'poisson-mean': 'mean' })[typeId]
  if (!mode) throw new RangeError('Invalid type')
  const candidates = []
  for (let half = 1; half <= 12; half++) {
    const lambda = half / 2
    if ([1, 2, 3].includes(lambda) || (mode === 'mean' && lambda === 0.5)) continue
    for (let k = mode === 'mean' ? 0 : 1; k <= (mode === 'mean' ? 0 : 8); k++) {
      const value = mode === 'mean' ? lambda : poissonEvent(lambda, k, mode)
      if (mode !== 'mean') {
        if (value < 0.0001 || value > 0.9999) continue
        if (gradeDecimalAnswer(String(Math.exp(-lambda).toFixed(6)), String(value.toFixed(4)), 4).isCorrect) continue
        const exp = Math.exp(-lambda).toFixed(6)
        let approx = Number(exp)
        let sum = mode === 'eq' && k === 0 ? approx : 0
        for (let i = 1; i <= k; i++) {
          approx *= lambda / i
          if (mode === 'eq' ? i === k : mode === 'le' || i < k) sum += approx
        }
        if (mode === 'le') sum += Number(exp)
        if (mode === 'ge') sum = 1 - (sum + Number(exp))
        if (!gradeDecimalAnswer(String(Number(sum.toFixed(4))), String(Number(value.toFixed(4))), 4).isCorrect) continue
      }
      candidates.push({ lambda, k, mode })
    }
  }
  return candidates
}
/** @param {string} typeId @param {number} input */
export function generatePoissonExercise(typeId, input) {
  if (typeId === 'poisson-judgment') {
    if (!Number.isInteger(input) || input < 0 || input >= judgments.length) throw new RangeError('Invalid index')
    return structuredClone(judgments[input])
  }
  if (!Number.isInteger(input) || input < 1 || input > 65535) throw new RangeError('Invalid seed')
  const candidates = poissonCandidates(typeId)
  const { lambda, k, mode } = candidates[(input - 1) % candidates.length]
  const label = mode === 'mean' ? 'E[X]' : 'P(X' + (/** @type {Record<string,string>} */ ({ eq: '＝', le: '≤', ge: '≥' }))[mode] + k + ')'
  const value = mode === 'mean' ? lambda : poissonEvent(lambda, k, mode)
  const answer = String(Number(value.toFixed(4)))
  const prompt = (mode === 'mean' ? '発生率が0.5件/m²、検査面積が' + (lambda * 2) + ' m²です。期待件数を求めてください。' : 'X は Po(' + lambda + ') に従います。' + label + ' を求めてください。')
    + (mode === 'mean' ? '' : ' e^(−' + lambda + ')≈' + Math.exp(-lambda).toFixed(6) + ' を使ってください。')
    + ' 小数第5位を四捨五入して小数第4位まで答えてください。'
  const terms = Array.from({ length: mode === 'eq' ? 1 : mode === 'le' ? k + 1 : k }, (_, i) => mode === 'eq' ? k : i)
  const factorial = (/** @type {number} */ i) => { let f = 1; for (let j = 2; j <= i; j++) f *= j; return f }
  const expression = terms.map(i => '(' + lambda + '^' + i + '/' + factorial(i) + ')').join('＋') || '0'
  const steps = mode === 'mean' ? ['λ＝発生率×曝露量です。', 'E[X]＝0.5×' + (lambda * 2) + '＝' + lambda + '件です。']
    : ['P(X＝i)＝e^(−λ)×λ^i/i! を使います。', mode === 'eq' ? '指定した点を計算します。' : mode === 'le' ? '0から境界までの点確率を足します。' : '境界未満の点確率の和を1から引きます。',
      'e^(−' + lambda + ')×[' + expression + '] を計算します。' + (mode === 'ge' ? 'この値を1から引きます。' : ''),
      '途中値を丸めず、最後に丸めると ' + label + '≈' + answer + ' です。']
  return numeric(prompt, answer, label, mode === 'mean' ? '件' : '', steps, [mode === 'eq' ? 'point-probability' : mode === 'mean' ? 'mean-variance' : 'cumulative'],
    mode === 'mean' ? '期待件数と率の関係を確認しましょう。' : '境界に含まれる整数と階乗を確認しましょう。')
}
