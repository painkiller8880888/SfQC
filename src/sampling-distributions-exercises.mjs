const id = 'sampling-distributions'
const ref = (...sections) => sections.map(section => section.includes('#') ? section : id + '#' + section)

function choice(prompt, choices, answer, solution, sections, mistakes, previewSections = sections) {
  return {
    type: 'choice', prompt, choices, answer, solution, steps: [solution], reviewSectionRefs: ref(...previewSections),
    choiceFeedback: choices.flatMap((_, choiceIndex) => choiceIndex === answer ? [] : [{
      choiceIndex, misconception: mistakes[choiceIndex], reviewSectionRefs: ref(...sections),
    }]),
  }
}

function numeric(prompt, answer, label, digits, steps, sections, hint, explanation) {
  return {
    type: 'numeric', prompt, fields: [{ label, unit: '', roundingDigits: digits, ...(digits === 0 ? { integer: true } : {}) }],
    answers: [String(answer)], steps, solution: explanation,
    reviewSectionRefs: ref(...sections), numericErrorHint: hint + '「確認する節」から関連する説明を開けます。',
  }
}

const judgments = [
  choice('同じ母集団から独立に n 個ずつ繰り返し抽出し、各回の平均を記録しました。記録の分布を選んでください。',
    ['母集団の個々の値の分布', '標本平均の標本分布', '一回の標本内の値の分布'], 1,
    '各回から得た平均を一つずつ記録した分布です。', ['common'],
    ['個々の値と各回の平均を区別しましょう。', '', '一回の標本内にある値と、複数回の平均を区別しましょう。'], ['random-variables#distribution']),
  choice('独立な正規標本が n＝9 個あります。母標準偏差が未知で、標本標準偏差は正です。平均の標準化に使う分布を選んでください。',
    ['自由度9の t 分布', '自由度8の t 分布', '自由度8のカイ二乗分布'], 1,
    '標本標準偏差で平均を標準化すると、自由度 n−1＝8 の t 分布になります。', ['t'],
    ['平均を求めた後の偏差の制約を確認しましょう。', '', 'カイ二乗統計量は偏差平方和を使います。'], ['common']),
  choice('独立な正規標本 n＝12、母分散は正です。偏差平方和を母分散で割った量の分布を選んでください。',
    ['自由度11のカイ二乗分布', '自由度12のカイ二乗分布', '自由度11の t 分布'], 0,
    '偏差平方和は (n−1)S² なので、自由度 n−1＝11 のカイ二乗分布です。', ['chi-square'],
    ['', '偏差の和が0になる制約を確認しましょう。', '平均の標準化と偏差平方和を区別しましょう。'], ['common']),
  choice('独立なカイ二乗変数から F 統計量を作ります。分子の自由度は4、分母は10です。表に指定する順序を選んでください。',
    ['10、4', '4、10', '14、14'], 1,
    'F 分布は分子、分母の自由度をこの順で指定します。', ['f'],
    ['分子と分母の順序を確認しましょう。', '', '二つの自由度はそれぞれ使います。']),
  choice('母集団の二つの値は0と2です。両方を非復元抽出したとき、標本平均の分散を選んでください。',
    ['0', '母分散の半分', '母分散と同じ'], 0,
    '全数を取り出すので平均は常に1で、分散は0です。', ['common'],
    ['', '独立同分布の式を非復元抽出に使えるか確認しましょう。', '全数抽出で平均が変わるか確認しましょう。']),
]

const fixed = [
  ['sampling-mean-judgment', 'common', choice('母集団から同じ数ずつ3回抽出し、各回の平均を求めました。平均のばらつきを考えるときに見る対象を選んでください。',
    ['3回の標本平均', '1回目の個々の値', '母集団の個々の値'], 0,
    '各回の平均を並べると、標本平均のばらつきを調べられます。', ['common'],
    ['', '一回の標本内の値を見ています。', '母集団の値と各回の平均を区別しましょう。'], ['random-variables#distribution'])],
  ['sampling-mean-se', 'common', numeric('独立同分布の測定値の母標準偏差が10 g、標本数が25です。標準誤差をgで整数で求めてください。',
    2, '標準誤差（g）', 0, ['√25＝5です。', '10/5＝2 gです。'], ['common'], '母標準偏差と標本数の平方根を確認しましょう。',
    '独立な観測の平均の標準誤差を、母標準偏差と標本数から求める問題です。')],
  ['sampling-t-judgment', 't', choice('独立な正規標本 n＝6 で母標準偏差が未知です。標本標準偏差は正です。平均の標準化で使う自由度を選んでください。',
    ['6', '5', '4'], 1, '偏差の和が0なので、t 分布の自由度は n−1＝5 です。', ['t'],
    ['偏差の和の制約を確認しましょう。', '', '偏差の制約がいくつあるか確認しましょう。'])],
  ['sampling-t-probability', 't', numeric('自由度1の t 分布で P(T>√3) を小数第3位まで求めてください。累積確率は 1/2＋arctan(x)/π です。arctan(√3)＝π/3 を使えます。',
    '0.16666666666666666', '上側確率', 3, ['累積確率は 1/2＋1/3＝5/6 です。', '上側確率は 1−5/6＝1/6 ≈ 0.167 です。'], ['t'], '累積と上側の関係を確認しましょう。',
    '自由度1の t 分布で、累積確率の補集合から上側確率を求める問題です。')],
  ['sampling-chi-probability', 'chi-square', numeric('自由度2のカイ二乗分布で P(Q>5) を小数第3位まで求めてください。exp(−x/2) を使えます。',
    '0.0820849986238988', '上側確率', 3, ['指数に −5/2 を代入します。', 'exp(−2.5) ≈ 0.082です。'], ['chi-square'], '上側領域と境界値を確認しましょう。',
    '自由度2のカイ二乗分布の上側確率を、指数式で求める問題です。')],
  ['sampling-f-judgment', 'f', choice('F 統計量の分子の自由度は5、分母は13です。表に指定する順序を選んでください。',
    ['13、5', '5、13', '18、18'], 1, '分子、分母の順に自由度を指定します。', ['f'],
    ['分子と分母の順序を確認しましょう。', '', '二つの自由度は別々に指定します。'])],
  ['sampling-f-probability', 'f', numeric('自由度 (2, 2) の F 分布で P(F≤4) を小数第3位まで求めてください。累積確率は x/(1+x) です。',
    '0.8', '累積確率', 3, ['x＝4 を累積確率の式に代入します。', '4/(1+4)＝0.800です。'], ['f'], '累積確率と境界値を確認しましょう。',
    '自由度 (2, 2) の F 分布で、境界までの累積確率を求める問題です。')],
]

function fixedDefinition([exerciseId, sectionId, question]) {
  const isChoice = question.type === 'choice'
  const response = isChoice
    ? { type: 'choice', choices: question.choices.map((text, i) => ({ id: 'choice-' + i, text })) }
    : { type: 'numeric', fields: question.fields.map((field, i) => ({ id: 'answer-' + (i + 1), ...field })) }
  const evaluation = isChoice
    ? { type: 'choice', correctChoiceId: 'choice-' + question.answer }
    : { type: 'numeric', answers: question.answers.map((expected, i) => ({
      fieldId: 'answer-' + (i + 1), expected, roundingDigits: question.fields[i].roundingDigits,
      ...(question.fields[i].integer ? { integer: true } : {}),
    })) }
  const solution = {
    explanation: question.solution, steps: question.steps,
    ...(question.numericErrorHint ? { numericErrorHint: question.numericErrorHint } : {}),
    ...(question.choiceFeedback ? { choiceFeedback: question.choiceFeedback.map(({ choiceIndex, ...feedback }) => ({
      choiceId: 'choice-' + choiceIndex, ...feedback,
    })) } : {}),
  }
  return { lessonId: id, exerciseId, revision: isChoice ? (exerciseId === 'sampling-mean-judgment' ? 2 : 1) : 4,
    ...(!isChoice ? { answerEditPolicy: 'clear-feedback' } : {}),
    placement: { kind: 'section', sectionId }, generation: { kind: 'fixed', question: {
      display: { prompt: question.prompt, response, reviewSectionRefs: question.reviewSectionRefs }, evaluation, solution,
    } } }
}

export const samplingDistributionInlineDefinitions = fixed.map(fixedDefinition)
export const samplingDistributionCategories = [
  { id: 'sampling-distribution-judgment', title: '条件と分布の判断', exerciseIds: ['sampling-distribution-judgment'] },
  { id: 'sampling-distribution-error', title: '標準誤差', exerciseIds: ['sampling-distribution-se'] },
  { id: 'sampling-distribution-probability', title: '分布の確率', exerciseIds: ['sampling-distribution-chi', 'sampling-distribution-f'] },
]
export const samplingDistributionTypes = [
  { typeId: 'sampling-distribution-judgment', mode: 'index', minimum: 0, maximum: judgments.length - 1 },
  ...['sampling-distribution-se', 'sampling-distribution-chi', 'sampling-distribution-f']
    .map(typeId => ({ typeId, mode: 'seed', minimum: 1, maximum: 65535 })),
]

export function generateSamplingDistributionExercise(typeId, input) {
  if (typeId === 'sampling-distribution-judgment') {
    if (!Number.isInteger(input) || input < 0 || input >= judgments.length) throw new RangeError('invalid index')
    return structuredClone(judgments[input])
  }
  if (!Number.isInteger(input) || input < 1 || input > 65535) throw new RangeError('invalid seed')
  if (typeId === 'sampling-distribution-se') {
    const sigma = [3, 6, 9, 12, 15][(input - 1) % 5]
    const root = [2, 3, 5, 6][Math.floor((input - 1) / 5) % 4]
    const se = sigma / root
    return numeric('独立同分布の母標準偏差は ' + sigma + ' g、標本数は ' + root ** 2 + ' です。標準誤差を小数第3位まで求めてください。',
      se, '標準誤差（g）', 3, ['平方根は ' + root + ' です。', sigma + '/' + root + '＝' + se.toFixed(3) + ' gです。'],
      ['common'], '母標準偏差と標本数の平方根を確認しましょう。',
      '独立な測定値の平均がどの程度ばらつくかを標準誤差で表す問題です。')
  }
  if (typeId === 'sampling-distribution-chi') {
    // Avoid the worked example x=3 and the inline exercise x=5.
    const x = [1, 2, 4, 6, 7, 8, 9, 10][(input - 1) % 8]
    const value = Math.exp(-x / 2)
    return numeric('自由度2のカイ二乗分布で P(Q>' + x + ') を小数第3位まで求めてください。上側確率は exp(−x/2) です。',
      String(value), '上側確率', 3, ['境界を指数に代入します。', 'exp(−' + x + '/2) ≈ ' + value.toFixed(3) + 'です。'],
      ['chi-square'], '上側領域と指数に代入する境界を確認しましょう。',
      '自由度2のカイ二乗分布の上側確率を、指数式で求める問題です。')
  }
  if (typeId === 'sampling-distribution-f') {
    const x = [1, 2, 5, 6, 7, 8, 9][(input - 1) % 7]
    const value = x / (1 + x)
    return numeric('自由度 (2, 2) の F 分布で P(F≤' + x + ') を小数第3位まで求めてください。累積確率は x/(1+x) です。',
      String(value), '累積確率', 3, ['境界を累積確率の式に代入します。', x + '/(1+' + x + ') ≈ ' + value.toFixed(3) + 'です。'],
      ['f'], '累積確率の式に代入する境界を確認しましょう。',
      '自由度 (2, 2) の F 分布で、境界までの累積確率を求める問題です。')
  }
  throw new RangeError('unknown type')
}
