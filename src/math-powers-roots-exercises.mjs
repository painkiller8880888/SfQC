// @ts-nocheck
/** @typedef {{ type: 'choice', prompt: string, sections: string[], choices: Array<{ text: string, misconception: string }>, answer: number, steps: string[], solution: string }} ChoiceQuestionSource */
/** @typedef {{ type: 'numeric', prompt: string, sections: string[], fields: Array<{ label: string, unit: string, roundingDigits: number }>, answers: string[], steps: string[], solution: string }} NumericQuestionSource */
/** @typedef {ChoiceQuestionSource | NumericQuestionSource} QuestionSource */

const squareCases = [
  { side: '1.3', area: '1.69' },
  { side: '2.1', area: '4.41' },
  { side: '1.7', area: '2.89' },
  { side: '2.4', area: '5.76' },
]

function squareQuestion({ side, area }) {
  return {
    type: 'numeric',
    sections: ['powers-roots'],
    prompt: `一辺が ${side} mm の正方形の面積を求めてください。`,
    fields: [{ label: '面積', unit: 'mm²', roundingDigits: 2 }],
    answers: [area],
    steps: [
      `${side} mm × ${side} mm を計算します。`,
      `${side} × ${side} = ${area} なので、面積は ${area} mm² です。`,
    ],
    solution: '正方形の面積は一辺×一辺です。長さを掛けると単位も mm × mm となり、面積の単位 mm² になります。',
  }
}

function choiceQuestion(sections, prompt, choices, answer, steps, solution) {
  return {
    type: 'choice',
    sections,
    prompt,
    choices,
    answer,
    steps,
    solution,
    choiceFeedback: choices.flatMap((choice, choiceIndex) => choiceIndex === answer ? [] : [{
      choiceIndex,
      misconception: choice.misconception,
      sections: choice.sections ?? sections,
    }]),
  }
}

function squareRootQuestion(index) {
  if (index === 0) {
    return choiceQuestion(
      ['square-roots'],
      '√3.61 の値と、x² = 3.61 のすべての実数解を正しく示す組を選んでください。',
      [
        { text: '√3.61 = 1.9、x² = 3.61 の解は 1.9 のみ', misconception: 'x² = 3.61 には 1.9 だけでなく −1.9 も解になります。' },
        { text: '√3.61 = −1.9、x² = 3.61 の解は −1.9 と 1.9', misconception: '√ は非負の値を表すため、√3.61 = 1.9 です。' },
        { text: '√3.61 = 1.9、x² = 3.61 の解は −1.9 と 1.9' },
        { text: '√3.61 = ±1.9、x² = 3.61 の解は −1.9 と 1.9', misconception: '二乗方程式の解は2つですが、√3.61 は非負の値1つを表します。' },
      ],
      2,
      ['1.9² = 3.61 なので、3.61 の非負の平方根は 1.9 です。', '−1.9 も二乗すると 3.61 になるため、方程式 x² = 3.61 の実数解は2つです。'],
      '平方根の記号 √ は非負の主平方根を表し、二乗方程式の解すべてを表す記号ではありません。',
    )
  }

  if (index === 1) {
    return choiceQuestion(
      ['square-roots'],
      '√0 の主平方根と、y² = 0 の実数解を正しく示すものを選んでください。',
      [
        { text: '√0 は定義されず、y² = 0 にも実数解はない', misconception: '0 は平方根記号の中に入れられ、√0 = 0 です。y² = 0 の解も0です。' },
        { text: '√0 = 0、y² = 0 の実数解は 0 のみ' },
        { text: '√0 = 0、y² = 0 の実数解は −1 と 1', misconception: '−1 と 1 を二乗すると1です。y² = 0 の実数解は0だけです。' },
      ],
      1,
      ['0 は 0² なので、√0 は 0 です。', 'y² = 0 を満たす実数も 0 だけです。'],
      '0 の平方根は1つで、その値は0です。平方根記号の値と方程式の解を分けて確認します。',
    )
  }

  return choiceQuestion(
    ['square-roots'],
    '実数の範囲で、√(−4) の定義と z² = −4 の解について正しい記述を選んでください。',
    [
      { text: '√(−4) = −2、z² = −4 の実数解は −2', misconception: '実数を二乗した値は0以上なので、−4の実数平方根はありません。' },
      { text: '√(−4) = 2、z² = −4 の実数解は 2', misconception: '2² は4なので、z² = −4 を満たしません。' },
      { text: '√(−4) = ±2、z² = −4 の実数解は ±2', misconception: '平方根の中が負の数なら、実数の範囲では平方根も方程式の実数解もありません。' },
      { text: '√(−4) は定義されず、z² = −4 にも実数解はない' },
    ],
    3,
    ['実数を二乗すると0以上になるため、z² が −4 になる実数 z はありません。', 'したがって、実数の範囲では √(−4) も定義されません。'],
    'この単元では実数を扱います。負の数の平方根や、それを解にもつ二乗方程式は実数の範囲では定義・解決できません。',
  )
}

function signQuestion(index) {
  if (index === 0) {
    return choiceQuestion(
      ['sign-parens'],
      '(−5)² と −5² の値の組み合わせを選んでください。',
      [
        { text: '(−5)² = 25、−5² = −25' },
        { text: '(−5)² = −25、−5² = −25', misconception: '(−5)² は負の数全体を二乗するので、25 になります。' },
        { text: '(−5)² = 25、−5² = 25', misconception: '−5² は −(5²) なので、−25 になります。' },
        { text: '(−5)² = −25、−5² = 25', misconception: '2つの式では括弧の範囲が異なり、符号の結果も異なります。' },
      ],
      0,
      ['(−5)² = (−5) × (−5) = 25 です。', '−5² = −(5 × 5) = −25 です。'],
      '括弧が負号を二乗の範囲に含めるかを確認します。',
    )
  }

  if (index === 1) {
    return choiceQuestion(
      ['sign-parens'],
      'a = −4 のとき、−a と (−a)² の値の組み合わせを選んでください。',
      [
        { text: '−a = −4、(−a)² = 16', misconception: 'a が −4 なら、−a は符号を反転した 4 です。' },
        { text: '−a = 4、(−a)² = −16', misconception: '(−a)² は括弧内の 4 を二乗するので、16 です。' },
        { text: '−a = −4、(−a)² = −16', misconception: '−a は 4 で、(−a)² も正の 16 になります。' },
        { text: '−a = 4、(−a)² = 16' },
      ],
      3,
      ['−a は a の符号を反転した値なので、−(−4) = 4 です。', '(−a)² = 4² = 16 です。'],
      '文字の値を代入するときは、負号がどの値にかかるかを括弧で確かめます。',
    )
  }

  if (index === 2) {
    return choiceQuestion(
      ['sign-parens'],
      '偏差 −0.7 mm と +0.7 mm をそれぞれ二乗した値の組を選んでください。',
      [
        { text: 'どちらも 0.49 mm²' },
        { text: '−0.49 mm² と +0.49 mm²', misconception: '負の偏差も二乗すると正になり、2つの値はどちらも0.49 mm²です。' },
        { text: '−0.7 mm² と +0.7 mm²', misconception: '偏差の数値0.7を二乗し、単位も mm² にします。' },
        { text: 'どちらも 0.49 mm', misconception: '長さを二乗するので、単位も mm から mm² に変わります。' },
      ],
      0,
      ['(−0.7)² = 0.49、(+0.7)² = 0.49 です。', 'どちらも mm × mm なので、単位は mm² です。'],
      '正負の偏差は二乗すると同じ正の値になり、長さの単位は平方単位になります。',
    )
  }

  return choiceQuestion(
    ['sign-parens', 'units'],
    '√((−1.8 mm)²) を値と単位の組で表してください。',
    [
      { text: '−1.8 mm²', misconception: '平方根の値は非負です。また平方根を取ると単位は mm に戻ります。' },
      { text: '−1.8 mm', misconception: '平方根の値は二乗前の符号を保たず、非負になります。' },
      { text: '1.8 mm' },
      { text: '1.8 mm²', misconception: '平方根を取ると、二乗された単位 mm² は mm に戻ります。' },
    ],
    2,
    ['(−1.8 mm)² は 3.24 mm² です。', '√(3.24 mm²) は非負の 1.8 mm です。'],
    '二乗前の値が負でも、平方根は元の符号を戻しません。平方根の結果は非負で、単位は元の長さに戻ります。',
  )
}

function unitsQuestion(index) {
  if (index < 3) {
    const deviations = ['+2.3', '−2.3', '0']
    const deviation = deviations[index]
    const area = index === 2 ? '0' : '5.29'
    const root = index === 2 ? '0' : '2.3'
    return {
      type: 'numeric',
      sections: ['units'],
      prompt: `偏差 ${deviation} mm を二乗した値と、その主平方根をそれぞれ求めてください。`,
      fields: [
        { label: '二乗した値', unit: 'mm²', roundingDigits: 2 },
        { label: '主平方根', unit: 'mm', roundingDigits: 1 },
      ],
      answers: [area, root],
      steps: [
        `(${deviation} mm)² = ${area} mm² です。`,
        `√(${area} mm²) = ${root} mm です。`,
      ],
      solution: '二乗した値は正または0になり、単位は mm² です。主平方根は非負で、単位は mm に戻ります。',
    }
  }

  return {
    type: 'numeric',
    sections: ['units'],
    prompt: '2 mm² の平方根は何 mm ですか。小数で入力してください。採点は小数第2位の精度で行います。',
    fields: [{ label: '主平方根', unit: 'mm', roundingDigits: 2 }],
    answers: ['1.41'],
    steps: ['√(2 mm²) = √2 mm です。', '√2 ≈ 1.41 なので、結果は約 1.41 mm です。'],
    solution: '√2 の近似表示は約 1.41 です。共通採点は小数第2位の精度で値を比べるため、同じ精度で一致する追加桁も受け付けます。この演習では丸め操作自体を評価しません。',
  }
}

const exerciseBuilders = {
  'squares-check': squareCases.map((item) => () => squareQuestion(item)),
  'square-roots-check': [0, 1, 2].map((index) => () => squareRootQuestion(index)),
  'sign-parens-check': [0, 1, 2, 3].map((index) => () => signQuestion(index)),
  'units-review-check': [0, 1, 2, 3].map((index) => () => unitsQuestion(index)),
}

export const mathPowersRootsExerciseDefinitions = Object.freeze(Object.fromEntries(
  Object.entries(exerciseBuilders).map(([exerciseId, questions]) => [exerciseId, { count: questions.length }]),
))

/** @param {string} exerciseId @param {number} index @returns {QuestionSource} */
export function generateMathPowersRootsExercise(exerciseId, index) {
  const questions = exerciseBuilders[exerciseId]
  if (!questions || !Number.isSafeInteger(index) || index < 0 || index >= questions.length) {
    throw new RangeError(`Unknown math-powers-roots exercise or index: ${exerciseId}:${index}`)
  }
  return questions[index]()
}
