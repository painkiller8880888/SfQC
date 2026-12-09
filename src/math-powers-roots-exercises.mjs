// @ts-nocheck
/** @typedef {{ type: 'choice', prompt: string, sections: string[], choices: Array<{ text: string, misconception: string }>, answer: number, steps: string[], solution: string }} ChoiceQuestionSource */
/** @typedef {{ type: 'numeric', prompt: string, sections: string[], fields: Array<{ label: string, unit: string, roundingDigits: number, integer?: true }>, answers: string[], steps: string[], solution: string }} NumericQuestionSource */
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
        { text: '√3.61 = 1.9、x² = 3.61 の解は 1.9 のみ', misconception: '二乗方程式の解と、平方根記号が表す値を分けて確認してください。' },
        { text: '√3.61 = −1.9、x² = 3.61 の解は −1.9 と 1.9', misconception: '平方根記号が表す値の条件（実数かつ非負）を確かめてください。' },
        { text: '√3.61 = 1.9、x² = 3.61 の解は −1.9 と 1.9' },
        { text: '√3.61 = ±1.9、x² = 3.61 の解は −1.9 と 1.9', misconception: '平方根記号は方程式の複数の解をまとめて表しません。両者を区別してください。' },
      ],
      2,
      ['1.9² = 3.61 なので、3.61 の非負の平方根は 1.9 です。', '−1.9 も二乗すると 3.61 になるため、方程式 x² = 3.61 の実数解は2つです。'],
      '平方根の記号 √ は非負の主平方根を表し、二乗方程式の解すべてを表す記号ではありません。',
    )
  }

  if (index === 1) {
    return choiceQuestion(
      ['square-roots'],
      'ある生徒は、√0 = 0 だが、y² = 0 の実数解は −0 と 0 の2つだと考えています。正しい説明を選んでください。',
      [
        { text: '正しい。−0 と 0 は異なる実数なので、y² = 0 の解は2つ', misconception: '符号の書き方ではなく、それぞれが異なる実数値かを確かめてください。' },
        { text: '誤り。−0 と 0 は同じ値なので、y² = 0 の実数解は0だけ' },
        { text: '誤り。√0 は定義されず、y² = 0 にも実数解はない', misconception: '平方根記号が扱う実数の範囲と、主平方根が非負であることを確かめてください。' },
      ],
      1,
      ['√0 は非負の主平方根なので 0 です。', '−0 と 0 は同じ実数です。y² = 0 の異なる実数解は0だけです。'],
      '負号の表記が違っても −0 と 0 は同じ値です。0 の主平方根と方程式の解を分けて確かめます。',
    )
  }

  return choiceQuestion(
    ['square-roots'],
    '実数の範囲で、√(−4) の定義と z² = −4 の解について正しい記述を選んでください。',
    [
      { text: '√(−4) = −2、z² = −4 の実数解は −2', misconception: '実数を二乗したときの符号と、平方根記号の値の条件を分けて確認してください。' },
      { text: '√(−4) = 2、z² = −4 の実数解は 2', misconception: '二乗した値の符号が方程式の右辺と一致するか確かめてください。' },
      { text: '√(−4) = ±2、z² = −4 の実数解は ±2', misconception: '平方根記号の意味と、二乗方程式を満たす値を別々に確認してください。' },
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
        { text: '(−5)² = −25、−5² = −25', misconception: '括弧内の符号まで二乗の対象かを、積の形に直して確かめてください。' },
        { text: '(−5)² = 25、−5² = 25', misconception: '負号が指数の外にあるかを先に確かめてください。' },
        { text: '(−5)² = −25、−5² = 25', misconception: '括弧の範囲を式ごとに書き直し、積にして評価してください。' },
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
        { text: '−a = −4、(−a)² = 16', misconception: 'a の値を代入した後、外側の負号と二乗の対象を括弧で区別してください。' },
        { text: '−a = 4、(−a)² = −16', misconception: '式を評価する順序と、二乗する範囲を確認してください。' },
        { text: '−a = −4、(−a)² = −16', misconception: '−a の値を先に求め、それから括弧全体を二乗してください。' },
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
        { text: '0.49 mm² と 0.49 mm²' },
        { text: '−0.49 mm² と +0.49 mm²', misconception: '負号が二乗の範囲に入るかを式で示し、符号がどう変わるか確かめてください。' },
        { text: '0.49 mm と 0.49 mm', misconception: '長さの値と単位を一緒に二乗し、面積の単位を確認してください。' },
        { text: '0.49 mm² と −0.49 mm²', misconception: 'それぞれを積にして二乗した値の符号を比べてください。' },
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
      { text: '−1.8 mm²', misconception: '平方根記号が表す値の符号と、数量の単位を別に確認してください。' },
      { text: '−1.8 mm', misconception: '二乗した量に平方根を適用してから、元の数量の符号を別の情報として考えてください。' },
      { text: '1.8 mm' },
      { text: '1.8 mm²', misconception: '次元を確認し、二乗と平方根の各段階で単位を追ってください。' },
    ],
    2,
    ['(−1.8 mm)² は 3.24 mm² です。', '√(3.24 mm²) は非負の 1.8 mm です。'],
    '二乗前の値が負でも、平方根は元の符号を戻しません。平方根の結果は非負で、単位は元の長さに戻ります。',
  )
}

function unitsQuestion(index) {
  if (index < 3) {
    if (index === 2) {
      return {
        type: 'numeric',
        sections: ['units'],
        prompt: '偏差の二乗が 0 mm² と 9 mm² でした。それぞれの場合、元の偏差として可能な実数値はいくつありますか。候補の個数を整数で答えてください。',
        fields: [
          { label: '0 mm² のとき', unit: '個', roundingDigits: 0, integer: true },
          { label: '9 mm² のとき', unit: '個', roundingDigits: 0, integer: true },
        ],
        answers: ['1', '2'],
        steps: [
          '0 mm² の平方根は 0 mm だけなので、元の偏差の候補は 1 個です。',
          '9 mm² の平方根は 3 mm です。元の偏差は −3 mm または +3 mm なので、候補は 2 個です。',
        ],
        solution: '二乗結果が0なら元の偏差は0だけです。二乗結果が正なら、絶対値が等しく符号が反対の2つの偏差が候補になります。',
      }
    }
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
