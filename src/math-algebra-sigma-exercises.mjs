// @ts-nocheck
/** @typedef {{ type: 'choice', prompt: string, sections: string[], choices: Array<string | { text: string }>, answer: number, steps: string[], solution: string, choiceFeedback?: Array<{ choiceIndex: number, misconception: string, sections: string[] }>, calculation?: string[] }} ChoiceQuestionSource */
/** @typedef {{ type: 'numeric', prompt: string, sections: string[], table: object, fields: Array<{ label: string, unit: string, roundingDigits: number, integer?: true }>, answers: string[], steps: string[], solution: string }} NumericQuestionSource */

const summationCases = [
  { values: [4, -1, 2, 3], start: 2, end: 4, answer: 4 },
  { values: [2, -3, 1, 2], start: 2, end: 4, answer: 0 },
  { values: [6, -4, 1, -2], start: 2, end: 4, answer: -5 },
  { values: [-2, 3, 1, 4], start: 1, end: 3, answer: 2 },
]

const squareOrderCases = [
  { values: [4, 6, 9], reference: 5, answers: [18, 16] },
  { values: [4, 5, 7], reference: 3, answers: [21, 49] },
  { values: [5, 14, 14], reference: 8, answers: [81, 81] },
  { values: [4, 9, 11], reference: 8, answers: [26, 0] },
]

function choiceQuestion(sections, prompt, choices, answer, steps, solution, choiceFeedback) {
  return { type: 'choice', sections, prompt, choices, answer, steps, solution, choiceFeedback }
}

function summationQuestion({ values, start, end, answer }) {
  const selected = values.slice(start - 1, end)
  return {
    type: 'numeric',
    sections: ['sigma'],
    prompt: `次の表の測定値について、Σ_{i=${start}}^{${end}} x_i を展開して計算してください。`,
    table: {
      caption: '測定値 x_i',
      rowHeaderLabel: '添字 i',
      columnLabels: ['測定値（mm）'],
      rows: values.map((value, index) => ({ label: String(index + 1), values: [value] })),
    },
    fields: [{ label: '合計', unit: 'mm', roundingDigits: 0, integer: true }],
    answers: [String(answer)],
    steps: [
      `開始位置 i=${start} から終了位置 i=${end} までの項を順に書きます。`,
      `Σ_{i=${start}}^{${end}} x_i = ${selected.map((_, index) => `x_${start + index}`).join(' + ')}`,
      `${selected.join(' + ')} = ${answer} mm です。`,
    ],
    solution: '上下限は、足し始める添字と最後の添字を示します。両端を含めて、間の項もすべて足します。',
  }
}

function squareOrderQuestion({ values, reference, answers }) {
  const differences = values.map((value) => value - reference)
  const squares = differences.map((value) => value ** 2)
  const signed = (value) => value > 0 ? `+${value}` : String(value).replace('-', '−')
  const sumTerm = (value) => value < 0 ? `(${signed(value)})` : String(value)
  return {
    type: 'numeric',
    sections: ['square-order'],
    prompt: `3つの測定値は ${values.join('、')} mm、基準値は c=${reference} mm です。Σ_{i=1}^{3}(w_i−c)^2 と (Σ_{i=1}^{3}(w_i−c))^2 の値をそれぞれ求めてください。`,
    table: {
      caption: '基準値と比べる測定値',
      rowHeaderLabel: '測定値',
      columnLabels: ['w_1（mm）', 'w_2（mm）', 'w_3（mm）'],
      rows: [{ label: '値', values }],
    },
    fields: [
      { label: '二乗してから合計', unit: 'mm²', roundingDigits: 0, integer: true },
      { label: '合計してから二乗', unit: 'mm²', roundingDigits: 0, integer: true },
    ],
    answers: answers.map(String),
    steps: [
      `各差は ${differences.map(signed).join('、')} mm です。`,
      `二乗してから合計：${squares.join(' + ')} = ${answers[0]} mm² です。`,
      `合計してから二乗：(${differences.map(sumTerm).join(' + ')})² = ${answers[1]} mm² です。`,
    ],
    solution: '最初の式は各差を二乗してから足し、二つ目の式は差をすべて足してから全体を一度だけ二乗します。差は mm、二乗後の値は mm² です。',
  }
}

const solveForMeasurementCases = [
  {
    reference: 10, difference: -3, choices: [-3, 13, -13, 7], answer: 3,
    feedback: [
      '差だけを答えています。測定値を求めるには、両辺に基準値 c を足します。',
      '差の符号を反転して基準値に足しています。差は −3 g なので、そのまま基準値に加えます。',
      '−13 g は差 −3 g から基準値 10 g を引いた値です。測定値を求めるには、等式の両辺に c を足します。',
      null,
    ],
  },
  {
    reference: 8, difference: 4, choices: [12, 4, -4, 8], answer: 0,
    feedback: [
      null,
      '差だけを答えています。測定値を求めるには、両辺に基準値 c を足します。',
      '差の符号を反転しています。両辺に c を足してください。',
      '基準値だけを答えており、差を加えていません。',
    ],
  },
  {
    reference: 9, difference: 0, choices: [0, -9, 9, 18], answer: 2,
    feedback: [
      '差だけを答えています。測定値を求めるには、両辺に基準値 c を足します。',
      '基準値の符号を反転しています。差は0なので、基準値をそのまま使います。',
      null,
      '基準値を2回足しています。差が0の場合、測定値は基準値と等しくなります。',
    ],
  },
  {
    reference: 12, difference: -4, choices: [12, 8, -4, 16], answer: 1,
    feedback: [
      '基準値だけを答えており、差を反映していません。',
      null,
      '差だけを答えています。測定値を求めるには、両辺に基準値 c を足します。',
      '差の符号を反転して基準値に足しています。差は −4 g なので、そのまま基準値に加えます。',
    ],
  },
]

function solveForMeasurementQuestion({ reference, difference, choices, answer, feedback }) {
  const signed = (value) => value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0'
  const result = reference + difference
  return choiceQuestion(
    ['expressions'],
    `基準値 c=${reference} g、ある測定値 z_i について z_i−c=${signed(difference)} g です。z_i の値として正しいものを選んでください。`,
    choices.map((value) => `z_i = ${signed(value)} g`),
    answer,
    [
      `z_i−c=${signed(difference)} g の両辺に c を足すと、z_i=${signed(difference)} g+c です。`,
      `c=${reference} g を代入すると、z_i=${signed(difference)} g+${reference} g=${result} g です。`,
    ],
    '等式の両辺に同じ c を足すと、左辺は z_i になります。',
    feedback.flatMap((misconception, choiceIndex) => misconception ? [{
      choiceIndex, misconception, sections: ['expressions'],
    }] : []),
  )
}

const choiceQuestions = {
  'expression-reading': choiceQuestion(
    ['expressions'],
    '式 Σ_{i=2}^{4}(x_i−c) が表す操作として、最も適切なものを選んでください。',
    [
      '2番目から4番目の測定値を足した合計から、基準値 c を1回だけ引く。',
      '1番目から4番目までの各測定値から、基準値 c を引いて足す。',
      '2番目から4番目までの各測定値から、基準値 c を引いて足す。',
      '2番目と4番目の測定値から、基準値 c を引いて足す。',
    ],
    2,
    [
      '下限 i=2 から上限 i=4 まで、i=2, 3, 4 の3項を足します。',
      '括弧の中は x_i−c なので、各測定値から同じ c を1回ずつ引きます。',
    ],
    'Σ の下限と上限で対象の項を決め、括弧の中の式を各項で計算します。',
    [
      { choiceIndex: 0, misconception: 'この選択肢は c を合計の外に置いています。c は括弧の中にあるので、各測定値から1回ずつ引きます。', sections: ['expressions'] },
      { choiceIndex: 1, misconception: 'この選択肢は下限を i=1 としています。式の下にある i=2 が開始位置です。', sections: ['sigma'] },
      { choiceIndex: 3, misconception: 'この選択肢は i=3 の項を含めていません。開始位置から終了位置まで、間の項もすべて足します。', sections: ['sigma'] },
    ],
  ),
  'first-error': choiceQuestion(
    ['square-order'],
    'x_1=2、x_2=4、x_3=6 のとき、次の式を上から順に計算します。直前の行から最初に誤って変形された行を選んでください。',
    ['① Σ_{i=1}^{3}(x_i−3)^2 = (2−3)^2+(4−3)^2+(6−3)^2', '② = (−1+1+3)^2', '③ = 3^2', '④ = 9'],
    1,
    [
      '①は、Σ の範囲を i=1, 2, 3 として各項を書き出しています。',
      '②では、各差を二乗してから足す式が、差を足してから二乗する式に置き換わっています。',
    ],
    '各差を二乗してから足すことと、差を足してから全体を二乗することは別の計算です。',
    [
      { choiceIndex: 0, misconception: '①は総和記号を i=1, 2, 3 の項に展開した行です。各項の括弧内を置き換えており、この変形は正しいです。', sections: ['sigma'] },
      { choiceIndex: 2, misconception: '③は直前の行にある括弧内の和 −1+1+3 を3に計算しています。それより前の行を確認します。', sections: ['square-order'] },
      { choiceIndex: 3, misconception: '④は直前の行の 3² を9に計算しています。それより前の行を確認します。', sections: ['square-order'] },
    ],
  ),
  'mean-deviation-sum': choiceQuestion(
    ['descriptive-statistics-bridge'],
    '4つの測定値 3、5、6、10 mm の平均値は6 mmです。c=6 mm のとき、Σ_{i=1}^{4}(x_i−c) の値と理由の組として正しいものを選んでください。',
    [
      '0 mm。平均6 mmをはさんで差が左右対称なので、偏差の和は0 mmになる。',
      '0 mm。測定値の合計24 mmから、基準値6 mmを4回引くので、24−4×6=0 mmになる。',
      '24 mm。偏差の和は測定値の合計24 mmそのもので、基準値は引かない。',
      '18 mm。測定値の合計24 mmから、基準値6 mmを1回だけ引く。',
    ],
    1,
    [
      'Σ(x_i−c)=Σx_i−4c です。',
      '測定値の合計は3+5+6+10=24 mm、4c=4×6=24 mm なので、偏差の和は0 mmです。',
    ],
    '平均値を基準値にすると、測定値の合計と個数×平均値が等しいため、偏差の和は0になります。',
    [
      { choiceIndex: 0, misconception: '値は合っていますが、理由は成り立ちません。3、5、6、10 mm は平均6 mmをはさんで左右対称には並んでいません。', sections: ['descriptive-statistics-bridge'] },
      { choiceIndex: 2, misconception: 'この選択肢は偏差ではなく、測定値の合計だけを求めています。各値から基準値を引きます。', sections: ['expressions'] },
      { choiceIndex: 3, misconception: 'この選択肢は基準値を1回だけ引いています。Σ の4項それぞれから c を引くため、合計で4cを引きます。', sections: ['expressions'] },
    ],
  ),
}

const exerciseBuilders = {
  'summation-range': summationCases.map((item) => () => summationQuestion(item)),
  'expression-reading': [() => choiceQuestions['expression-reading']],
  'solve-for-measurement': solveForMeasurementCases.map((item) => () => solveForMeasurementQuestion(item)),
  'square-order': squareOrderCases.map((item) => () => squareOrderQuestion(item)),
  'first-error': [() => choiceQuestions['first-error']],
  'mean-deviation-sum': [() => choiceQuestions['mean-deviation-sum']],
}

export const mathAlgebraSigmaExerciseDefinitions = Object.freeze(Object.fromEntries(
  Object.entries(exerciseBuilders).map(([exerciseId, questions]) => [exerciseId, { count: questions.length }]),
))

/** @param {string} exerciseId @param {number} index @returns {ChoiceQuestionSource | NumericQuestionSource} */
export function generateMathAlgebraSigmaExercise(exerciseId, index) {
  const questions = exerciseBuilders[exerciseId]
  if (!questions || !Number.isSafeInteger(index) || index < 0 || index >= questions.length) {
    throw new RangeError(`Unknown math-algebra-sigma exercise or index: ${exerciseId}:${index}`)
  }
  return questions[index]()
}
