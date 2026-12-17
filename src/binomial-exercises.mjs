import { binomialEvent, exactDecimal, roundedProbability } from './binomial-distribution.mjs'

const lessonId = 'binomial-distribution'
const inlineIds = [
  ['model-conditions', 'binomial-model'], ['point-calculation', 'point-probability'],
  ['point-reasoning', 'point-probability'], ['tail-calculation', 'cumulative'],
  ['tail-reasoning', 'cumulative'], ['variance-calculation', 'mean-variance'],
  ['mean-reasoning', 'mean-variance'],
]

export const binomialCategories = [
  { id: 'binomial-judgment', title: '二項モデルの判断', exerciseIds: ['binomial-judgment'] },
  { id: 'binomial-calculation', title: '二項分布の計算', exerciseIds: ['binomial-point', 'binomial-below', 'binomial-above', 'binomial-mean', 'binomial-variance'] },
]

export const binomialTypes = [
  { typeId: 'binomial-judgment', mode: 'index', minimum: 0, maximum: 3 },
  ...binomialCategories[1].exerciseIds.map((typeId) => ({ typeId, mode: 'seed', minimum: 1, maximum: 65535 })),
]

function sectionRefs(section) {
  return section.map((id) => id.includes('#') ? id : lessonId + '#' + id)
}

function choice(prompt, choices, answer, steps, section, feedback) {
  const refs = sectionRefs(section)
  return {
    type: 'choice', prompt, choices, answer, steps, reviewSectionRefs: refs,
    solution: steps.join(' '),
    choiceFeedback: choices.flatMap((_, choiceIndex) => choiceIndex === answer ? [] : [{
      choiceIndex, misconception: feedback[choiceIndex][0], reviewSectionRefs: sectionRefs(feedback[choiceIndex][1]),
    }]),
  }
}

function numeric(prompt, answer, label, unit, steps, section, hint) {
  return {
    type: 'numeric', prompt, fields: [{ label, unit, roundingDigits: 4 }], answers: [answer],
    reviewSectionRefs: section.map((id) => id.includes('#') ? id : lessonId + '#' + id),
    steps, solution: steps.join(' '), numericErrorHint: hint,
  }
}

const inline = [
  choice('不適合回数を二項分布で表せる事例と理由を選んでください。',
    ['独立な20回の試行で、不適合確率が毎回0.05なので使える', '不適合品を戻さずに抽出しても、二値なので使える', '工具の摩耗で確率が変わっても、回数が固定なら使える', '検査を合格まで続けても、二値なので使える'], 0,
    ['20回に固定し、各回は独立で、不適合確率は0.05で一定です。'], ['binomial-model', 'probability-foundations#independence'],
    [
      null,
      ['戻さない抽出では、先に出た品によって残りの構成が変わります。条件付き確率を確認しましょう。', ['probability-foundations#independence']],
      ['回数が固定でも、摩耗によって各回の確率が変わる点を確認しましょう。', ['binomial-model']],
      ['合格まで続けると、試行回数があらかじめ決まっていません。モデルの条件を確認しましょう。', ['binomial-model']],
    ]),
  numeric('B(5, 0.2) の P(X＝2) を小数第5位を四捨五入して小数第4位まで答えてください。', '0.2048', 'P(X＝2)', '', ['5C2＝10です。', '10×0.2²×0.8³＝0.2048です。'], ['point-probability', 'math-counting#combination'], '並び方の数と1通りの確率を確認しましょう。'),
  choice('B(3, 0.4) で X＝2 を求めた人が、1通りの確率を0.4²×0.6＝0.144と計算し、点確率も0.144としました。修正する段階を選んでください。',
    ['1通りの確率を求める段階', '並びの数を掛ける段階', '注目する結果の回数を決める段階'], 1,
    ['2回が注目する結果となる位置は3C2＝3通りです。', '3×0.144＝0.432です。'], ['point-probability', 'math-counting#combination'], [
      ['示された1通りの確率は積の計算と一致します。点確率に必要な並びを確認しましょう。', ['point-probability']],
      null,
      ['注目する結果の回数と並びの数を区別しましょう。位置を選ぶ数を確認してください。', ['math-counting#combination']],
    ]),
  numeric('B(3, 0.3) の P(X≥1) を小数第5位を四捨五入して小数第4位まで答えてください。', '0.657', 'P(X≥1)', '', ['余事象はX＝0です。', '1−0.7³＝0.657です。'], ['cumulative', 'probability-foundations#complement-addition'], '「以上」の範囲と余事象を確認しましょう。'),
  choice('B(6, 0.2) の P(X≥3) の余事象を選んでください。', ['X≤2', 'X≤3', 'X≥4'], 0,
    ['3以上に含まれない整数は0、1、2です。'], ['cumulative'], [
      null,
      ['3は元の事象に含まれます。境界を両方に含めていないか確認しましょう。', ['cumulative']],
      ['選んだ範囲には元の事象と重なる整数があり、元の事象に含まれない整数も取りこぼしています。境界の前後を確認しましょう。', ['cumulative']],
    ]),
  numeric('B(50, 0.04) の分散を小数第5位を四捨五入して小数第4位まで答えてください。', '1.92', 'V[X]', '個²', ['50×0.04×0.96＝1.92です。'], ['mean-variance', 'random-variables#variance'], '分散に必要な回数と両方の確率を確認しましょう。'),
  choice('B(50, 0.04) の期待値が2個で、ある検査では4個でした。この結果の意味を選んでください。',
    ['期待値が2なので4は起こらない', '期待値は分布の中心を表し、1回の結果は4でもよい', '期待値は必ず4に変わる'], 1,
    ['50×0.04＝2個です。期待値と1回の観測値は一致しなくてもかまいません。'], ['mean-variance', 'random-variables#expectation'], [
      ['期待値は個々の観測値を固定しません。分布の中心と観測値を区別しましょう。', ['random-variables#expectation']],
      null,
      ['1回の観測で分布の期待値が変わるか確認しましょう。', ['mean-variance']],
    ]),
]

export const binomialInlineDefinitions = inline.map((source, index) => {
  const { type, prompt, reviewSectionRefs, steps, solution } = source
  const response = type === 'choice'
    ? { type, choices: source.choices.map((text, i) => ({ id: 'choice-' + i, text })) }
    : { type, fields: source.fields.map((field, i) => ({ id: 'answer-' + (i + 1), ...field })) }
  const evaluation = type === 'choice'
    ? { type, correctChoiceId: 'choice-' + source.answer }
    : { type, answers: source.answers.map((expected, i) => ({ fieldId: 'answer-' + (i + 1), expected, roundingDigits: 4 })) }
  const solutionData = { explanation: solution, steps,
    ...(source.choiceFeedback ? { choiceFeedback: source.choiceFeedback.map(({ choiceIndex, ...rest }) => ({ choiceId: 'choice-' + choiceIndex, ...rest })) } : {}),
    ...(source.numericErrorHint ? { numericErrorHint: source.numericErrorHint } : {}),
  }
  return { lessonId, exerciseId: inlineIds[index][0], revision: 1,
    placement: { kind: 'section', sectionId: inlineIds[index][1] },
    generation: { kind: 'fixed', question: { display: { prompt, response, reviewSectionRefs }, evaluation, solution: solutionData } } }
})

const judgments = [
  choice('12個中3個が不適合のロットから5個を戻さず抽出します。二項分布をそのまま使えるか選んでください。',
    ['各回の周辺確率が同じなので使える', '前の結果を知ると次の確率が変わるので使えない', '5回に固定されているので使える'], 1,
    ['1個目が不適合なら次は2/11、適合なら3/11です。'], ['binomial-model', 'probability-foundations#independence'], [
      ['各回の周辺確率と、前の結果を条件とした確率を区別しましょう。', ['probability-foundations#independence']],
      null,
      ['回数の固定だけで独立性が満たされるか、残りのロットを確認しましょう。', ['binomial-model']],
    ]),
  choice('工具が摩耗し、加工ごとに寸法外れの確率が0.02から0.2へ変化します。二項分布の条件について選んでください。',
    ['確率が一定でないためそのまま使えない', '平均の確率を使えば二項分布になる', '二値の結果なので使える'], 0,
    ['各回の確率が変化しており、一定確率の条件を満たしません。'], ['binomial-model'], [
      null,
      ['平均の確率を使っても各回の確率は一定になりません。条件を確認しましょう。', ['binomial-model']],
      ['二値であることに加え、各回の確率の条件を確認しましょう。', ['binomial-model']],
    ]),
  choice('B(10, 0.25) の期待値について選んでください。',
    ['毎回2.5個を観測する', '整数でないため期待値は定義できない', '分布の中心を表し、観測値は異なり得る'], 2,
    ['10×0.25＝2.5個です。期待値は長期的な平均を表します。'], ['mean-variance', 'random-variables#expectation'], [
      ['期待値と1回の観測値を区別しましょう。', ['random-variables#expectation']],
      ['個数が整数でも、長期的な平均は整数とは限りません。期待値の意味を確認しましょう。', ['random-variables#expectation']],
      null,
    ]),
  choice('「不適合品が4個未満」の確率を余事象で表す式を選んでください。',
    ['1−P(X≥4)', '1−P(X≥3)', 'P(X＝4)'], 0,
    ['4個未満に含まれる整数は0〜3で、余事象は4個以上です。'], ['cumulative', 'probability-foundations#complement-addition'], [
      null,
      ['3は元の事象に含まれます。境界の前後を確認しましょう。', ['cumulative']],
      ['4個ちょうどの確率は、4個未満の事象の余事象全体を含むか確認しましょう。', ['probability-foundations#complement-addition']],
    ]),
]

export function binomialCandidates(typeId) {
  const mode = { 'binomial-point': 'eq', 'binomial-below': 'le', 'binomial-above': 'ge', 'binomial-mean': 'mean', 'binomial-variance': 'variance' }[typeId]
  if (!mode) throw new RangeError('Unknown binomial type')
  const candidates = []
  for (let n = 2; n <= 10; n += 1) {
    for (const tenths of [1, 2, 5]) {
      if (n === 4 && tenths === 1) continue
      if (n === 5 && tenths === 2) continue
      if (mode === 'mean' || mode === 'variance') {
        candidates.push({ n, tenths, mode, k: 0 })
        continue
      }
      for (let k = mode === 'ge' ? 1 : 0; k <= (mode === 'le' ? n - 1 : n); k += 1) {
        if (mode !== 'eq' && (k === 0 || k === n)) continue
        const { sum, denominator } = binomialEvent(n, tenths, k, mode)
        if (sum * 10000n < denominator || sum * 10000n > 9999n * denominator) continue
        candidates.push({ n, tenths, mode, k })
      }
    }
  }
  return candidates
}

export function generateBinomialExercise(typeId, input) {
  if (typeId === 'binomial-judgment') {
    if (!Number.isInteger(input) || input < 0 || input >= judgments.length) throw new RangeError('Invalid judgment index')
    return structuredClone(judgments[input])
  }
  if (!Number.isInteger(input) || input < 1 || input > 65535) throw new RangeError('Invalid seed')
  const candidates = binomialCandidates(typeId)
  const { n, tenths, mode, k } = candidates[(input - 1) % candidates.length]
  const p = tenths / 10
  const prompt = 'X は B(' + n + ', ' + p + ') に従います。'
  const rounding = ' 小数第5位を四捨五入して小数第4位まで答えてください。'
  if (mode === 'mean' || mode === 'variance') {
    const numerator = mode === 'mean' ? n * tenths * 10 : n * tenths * (10 - tenths)
    const answer = exactDecimal(BigInt(numerator), 100n)
    const label = mode === 'mean' ? 'E[X]' : 'V[X]'
    const expression = mode === 'mean' ? n + '×' + p : n + '×' + p + '×' + (1 - p).toFixed(1)
    return numeric(prompt + (mode === 'mean' ? '期待値' : '分散') + 'を求めてください。' + rounding, answer, label, mode === 'mean' ? '個' : '個²',
      [label + '＝' + expression + '＝' + answer + 'です。'], ['mean-variance'], '期待値と分散のどちらを求めるか確認しましょう。')
  }
  const { numerators, denominator, sum, selected } = binomialEvent(n, tenths, k, mode)
  const label = 'P(X' + ({ eq: '＝', le: '≤', ge: '≥' })[mode] + k + ')'
  const terms = numerators.flatMap((value, index) => {
    if (!selected[index]) return []
    const combinations = value / (BigInt(tenths) ** BigInt(index) * BigInt(10 - tenths) ** BigInt(n - index))
    return ['P(X＝' + index + ')＝' + n + 'C' + index + '×' + p + '^' + index
      + '×' + (1 - p).toFixed(1) + '^' + (n - index) + '＝' + combinations + '×'
      + exactDecimal(BigInt(tenths) ** BigInt(index) * BigInt(10 - tenths) ** BigInt(n - index), denominator)
      + '＝' + exactDecimal(value, denominator)]
  })
  const answer = roundedProbability(sum, denominator)
  return numeric(prompt + label + ' を求めてください。' + rounding, answer, label, '',
    [terms.join('、') + 'です。', '該当する点確率の和は ' + exactDecimal(sum, denominator) + ' です。', '最後に丸めると ' + answer + ' です。'],
    ['cumulative', 'point-probability'], '事象に含まれる整数の範囲と、並び方の数を確認しましょう。')
}
