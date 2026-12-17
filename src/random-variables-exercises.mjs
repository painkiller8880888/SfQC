/** @typedef {import('./lesson-contract.mjs').ExerciseDefinition} ExerciseDefinition */
/** @typedef {import('./lesson-contract.mjs').ExerciseGeneratorType} ExerciseGeneratorType */
/** @typedef {{ id: string, title: string, exerciseIds: string[] }} IndependentCategory */
/** @typedef {{ caption?: string, rowHeaderLabel?: string, columnLabels?: string[], rows: Array<{ label: string, values: Array<number | string> }> }} ExerciseTable */
/** @typedef {{ text: string, misconception: string }} ChoiceOption */
/** @typedef {{ prompt: string, sectionIds: string[], choices: ChoiceOption[], answer: number, steps: string[], solution: string, table?: ExerciseTable }} ChoiceSourceInput */
/** @typedef {{ type: 'choice', prompt: string, table?: ExerciseTable, choices: string[], answer: number, reviewSectionRefs: string[], steps: string[], solution: string, choiceFeedback: Array<{ choiceIndex: number, misconception: string, reviewSectionRefs: string[] }> }} ChoiceSource */
/** @typedef {{ prompt: string, sectionIds: string[], label: string, unit: string, answer: string, roundingDigits: number, steps: string[], solution: string, table?: ExerciseTable, numericErrorHint?: string }} NumericSourceInput */
/** @typedef {{ type: 'numeric', prompt: string, table?: ExerciseTable, reviewSectionRefs: string[], fields: Array<{ label: string, unit: string, roundingDigits: number }>, answers: string[], steps: string[], solution: string, numericErrorHint?: string }} NumericSource */
/** @typedef {ChoiceSource | NumericSource} ExerciseSource */
/** @typedef {{ values: number[], probabilities: number[], divisor: number, varianceHundredths: number }} KnownMeanVarianceCandidate */

const lessonId = 'random-variables'

/** @param {string} sectionId @returns {string} */
function reviewRef(sectionId) {
  return `${lessonId}#${sectionId}`
}

/** @param {ChoiceSourceInput} source @returns {ChoiceSource} */
function choiceSource({ prompt, sectionIds, choices, answer, steps, solution, table }) {
  const refs = sectionIds.map(reviewRef)
  return {
    type: 'choice',
    prompt,
    ...(table ? { table } : {}),
    choices: choices.map(({ text }) => text),
    answer,
    reviewSectionRefs: refs,
    steps,
    solution,
    choiceFeedback: choices.map(({ misconception }, choiceIndex) => ({
      choiceIndex,
      misconception,
      reviewSectionRefs: refs,
    })).filter(({ choiceIndex }) => choiceIndex !== answer),
  }
}

/** @param {NumericSourceInput} source @returns {NumericSource} */
function numericSource({ prompt, sectionIds, label, unit, answer, roundingDigits, steps, solution, table, numericErrorHint }) {
  return {
    type: 'numeric',
    prompt,
    ...(numericErrorHint !== undefined ? { numericErrorHint } : {}),
    ...(table ? { table } : {}),
    reviewSectionRefs: sectionIds.map(reviewRef),
    fields: [{ label, unit, roundingDigits }],
    answers: [String(answer)],
    steps,
    solution,
  }
}

/** @param {string} exerciseId @param {string} sectionId @param {ExerciseSource} source @param {number} [revision] @returns {ExerciseDefinition} */
function fixedDefinition(exerciseId, sectionId, source, revision = 1) {
  if (source.type === 'choice') {
    return {
      lessonId,
      exerciseId,
      revision,
      placement: { kind: 'section', sectionId },
      generation: {
        kind: 'fixed',
        question: {
          display: {
            prompt: source.prompt,
            ...(source.table ? { table: source.table } : {}),
            response: {
              type: 'choice',
              choices: source.choices.map((text, index) => ({ id: `choice-${index}`, text })),
            },
            reviewSectionRefs: source.reviewSectionRefs,
          },
          evaluation: { type: 'choice', correctChoiceId: `choice-${source.answer}` },
          solution: {
            explanation: source.solution,
            steps: source.steps,
            choiceFeedback: source.choiceFeedback.map(({ choiceIndex, misconception, reviewSectionRefs }) => ({
              choiceId: `choice-${choiceIndex}`,
              misconception,
              reviewSectionRefs,
            })),
          },
        },
      },
    }
  }

  const fields = source.fields.map((field, index) => ({
    id: `answer-${index + 1}`,
    ...field,
  }))
  return {
    lessonId,
    exerciseId,
    revision,
    placement: { kind: 'section', sectionId },
    generation: {
      kind: 'fixed',
      question: {
        display: {
          prompt: source.prompt,
          ...(source.table ? { table: source.table } : {}),
          response: { type: 'numeric', fields },
          reviewSectionRefs: source.reviewSectionRefs,
        },
        evaluation: {
          type: 'numeric',
          answers: source.answers.map((expected, index) => ({
            fieldId: fields[index].id,
            expected,
            roundingDigits: fields[index].roundingDigits,
          })),
        },
        solution: { explanation: source.solution, steps: source.steps,
          ...(source.numericErrorHint !== undefined ? { numericErrorHint: source.numericErrorHint } : {}) },
      },
    },
  }
}

/** @param {string} caption @param {Array<number | string>} values @param {string} [rowLabel] @returns {ExerciseTable} */
function probabilityTable(caption, values, rowLabel = '確率') {
  return {
    caption,
    rowHeaderLabel: '値',
    columnLabels: values.map((_, index) => String(index)),
    rows: [{ label: rowLabel, values: values.map(String) }],
  }
}

/** @type {ExerciseDefinition[]} */
const inlineExercises = [
  fixedDefinition('random-variable-classification', 'random-variable', choiceSource({
    sectionIds: ['random-variable'],
    prompt: '次の4つの記録方法を確率変数のモデルとして考えます。連続確率変数として扱うものと、その理由の両方が正しいものを選んでください。',
    choices: [
      { text: '20個を検査したときの不適合品数。0〜20個を記録し、記録が多いので連続と考える', misconception: '記録の量や値の種類の多さだけでは連続と決まりません。不適合品数がとりうる値を1つずつ並べられるかを確かめてください。' },
      { text: '部品の重さを0.1 g単位に丸めた記録。重さを測っているので連続と考える', misconception: '元の重さと丸めた記録では、とりうる値が異なります。記録値をどの間隔で並べられるかを確かめてください。' },
      { text: '丸めない部品重量。5〜6 gの全実数をとり、値を数え上げられないので連続と考える', misconception: '' },
      { text: 'シートの気泡数。0個から上限を決めずに数え、上限がないので連続と考える', misconception: '上限がないことだけでは連続と決まりません。0, 1, 2, … と値を1つずつ並べられるかを確かめてください。' },
    ],
    answer: 2,
    steps: [
      '確率変数が離散か連続かは、モデルでとりうる値を1つずつ並べられるか、区間上の値をとるかで判断します。',
      '不適合品数、0.1 g単位に丸めた重さ、気泡数は値を1つずつ並べられます。上限がない個数でも離散です。',
      '丸めない重さは区間上のどの実数もとるモデルなので、連続確率変数です。',
    ],
    solution: '記録数や確率の値ではなく、確率変数そのものがモデルでとりうる値を調べます。数える量は離散、丸めず区間上の値をとる重さは連続として扱います。',
  }), 3),
  fixedDefinition('distribution-total-probability', 'distribution', numericSource({
    sectionIds: ['distribution'],
    prompt: 'ある包装ラインで、1箱に入る欠品の数 Y（個）は0, 1, 2, 3個のどれかで、それ以外の値はとらないものとします。P(Y＝0)＝0.55、P(Y＝1)＝0.25、P(Y＝2)＝0.05と分かっています。Yの確率分布が成り立つためのP(Y＝3)を求めてください。',
    label: 'P(Y＝3)', unit: '', answer: '0.15', roundingDigits: 2,
    steps: [
      '確率分布では、すべての値に対応する確率の総和が1です。',
      '残る確率は 1 − (0.55 ＋ 0.25 ＋ 0.05) ＝ 1 − 0.85 ＝ 0.15 です。',
      '0.15は0以上1以下なので、各確率の範囲条件も満たします。',
    ],
    solution: '確率分布の各確率は0以上1以下で、総和が1です。分かっている確率の合計を1から引けば、残りの値の確率が求まります。',
  })),
  fixedDefinition('distribution-point-probability', 'distribution', choiceSource({
    sectionIds: ['distribution'],
    prompt: 'ある設備の段取り替えにかかる時間 W（分）は、0〜5分のどこにも同じように起こりやすい一様な連続確率変数とします。密度の高さは0.2（1/分）です。P(W＝2)について、値と理由の両方が正しいものを選んでください。',
    choices: [
      { text: '0。幅0の区間の面積なので、密度0.2に幅0を掛けて0になる', misconception: '' },
      { text: '0.2。W＝2の位置の密度の高さが、その値をとる確率になる', misconception: '密度の高さを確率として読んでいます。確率は連続分布のグラフのどの部分で表されるか、また密度の単位を確かめてください。' },
      { text: '0.4。2分までの区間0〜2分の面積を、W＝2の確率とする', misconception: 'この面積はWが0から2までに入る確率です。W＝2という一点の事象と、区間の事象を区別してください。' },
      { text: '1/6。0〜5分を0, 1, …, 5の6通りとし、等確率で数える', misconception: '連続時間を整数だけの離散値として扱っています。Wが区間上の値をとるというモデルを確かめてください。' },
    ],
    answer: 0,
    steps: [
      '連続確率変数の確率は密度のグラフの下の面積で表します。',
      '一点だけを含む区間の幅は0なので、その面積は0です。密度の高さ0.2は一点の確率ではありません。',
      'したがって P(W＝2)＝0 です。これはWが2分になる可能性がない、という意味ではありません。',
    ],
    solution: '連続分布では一点に幅がないため、その点の確率は0です。確率を求めるときは区間の面積を使い、密度の高さを一点の確率として読みません。',
  })),
  fixedDefinition('expectation-weighted-sum', 'expectation', numericSource({
    sectionIds: ['expectation'],
    prompt: 'ある検査工程で、1ロットから見つかる不適合品の数 Z（個）の確率分布は次の表のとおりです。Zの期待値を求めてください。',
    table: probabilityTable('不適合品の数 Z（個）と確率', ['0.2', '0.5', '0.2', '0.1']),
    label: 'E[Z]', unit: '個', answer: '1.2', roundingDigits: 1,
    steps: [
      '各値にその値の確率を掛けます：0×0.2＝0、1×0.5＝0.5、2×0.2＝0.4、3×0.1＝0.3。',
      '確率を重みとする和は 0＋0.5＋0.4＋0.3＝1.2 です。',
      'E[Z]＝1.2個です。単純に4つの値を平均した1.5個とは異なります。',
    ],
    solution: '離散確率変数の期待値は、とりうる値にその確率を掛けて足した値です。確率を重みとして使います。',
  })),
  fixedDefinition('expectation-vs-sample-mean', 'expectation', choiceSource({
    sectionIds: ['expectation'],
    prompt: '1枚の鋼板の表面の傷の数 V（件）の期待値は、確率分布から0.8件と計算されています。その日に検査した10枚も同じ確率分布に従う工程で作られたものとして扱い、確率分布は見直さないものとします。10枚を検査すると、傷の数の平均は1.0件でした。この結果についての述べ方と理由の両方が正しいものを選んでください。',
    choices: [
      { text: '期待値は1.0件に変わった。今日の10枚から期待値を求め直すと平均になる', misconception: '10枚のデータの平均を、そのまま確率変数の期待値としています。期待値が何から決まる値かを確かめてください。' },
      { text: '確率分布が誤りである。期待値とデータの平均は、正しい分布なら必ず一致する', misconception: '有限個のデータの平均は期待値からずれることがあります。取り直すと平均がどうなりうるかを確かめてください。' },
      { text: '今後の鋼板では傷が減る。平均が期待値より大きかったので、次は小さくなる', misconception: '前の結果が次の結果を期待値に引き戻すとしています。確率分布から決まる期待値と次の観測を区別してください。' },
      { text: '期待値は0.8件のままである。10枚の平均は有限個のデータで、期待値からずれうる', misconception: '' },
    ],
    answer: 3,
    steps: [
      '期待値0.8件は確率分布から決まる値なので、この10枚を検査したことで変わりません。',
      '10枚の平均1.0件は有限個の観測データをまとめた値で、期待値からずれることがあります。',
      'したがって、期待値は0.8件のまま、今回のデータ平均は1.0件です。この差だけで確率分布が誤りとは判断できません。',
    ],
    solution: '期待値は確率分布から決まる値で、標本データの平均は実際に観測した有限個の値から計算します。両者は同じとは限りません。',
  })),
  fixedDefinition('variance-weighted-squared-deviations', 'variance', numericSource({
    sectionIds: ['variance'],
    numericErrorHint: '期待値からのずれを二乗し、それぞれの確率を重みとして使っているか確認しましょう。',
    prompt: 'ある部品箱に入る予備部品の数 U（個）の確率分布は次の表のとおりで、期待値は2個です。Uの分散を求めてください。',
    table: {
      caption: '予備部品の数 U（個）と確率',
      rowHeaderLabel: '値',
      columnLabels: ['0', '1', '2', '3', '4'],
      rows: [{ label: '確率', values: ['0.1', '0.2', '0.4', '0.2', '0.1'] }],
    },
    label: 'V[U]', unit: '個²', answer: '1.2', roundingDigits: 2,
    steps: [
      '期待値2個からのずれは −2, −1, 0, 1, 2個で、その二乗は4, 1, 0, 1, 4個²です。',
      '二乗したずれに確率を掛けると、4×0.1＋1×0.2＋0×0.4＋1×0.2＋4×0.1＝1.2個²です。',
      'したがって V[U]＝1.2個²です。',
    ],
    solution: '分散は、期待値からのずれを二乗し、その二乗に各値の確率を掛けて足したものです。二乗しているため単位も二乗になります。',
  }), 3),
  fixedDefinition('standard-deviation-unit', 'variance', choiceSource({
    sectionIds: ['variance'],
    prompt: '1台の検査機が1時間に出す誤警報の回数 R（回）の分散は0.64回²です。Rの標準偏差について、値と単位の両方が正しいものを選んでください。',
    choices: [
      { text: '0.32回。分散の半分を、散らばりの大きさとして使う', misconception: '分散を2で割った値を使っています。標準偏差の定義と、分散から求める操作を確かめてください。' },
      { text: '0.8回。分散の平方根をとり、単位も回²から回に戻る', misconception: '' },
      { text: '0.64回。分散の値をそのまま、元の単位で読む', misconception: '分散の値をそのまま標準偏差として読んでいます。平方根をとる操作を確認してください。' },
      { text: '0.8回²。分散の平方根をとり、単位は分散と同じにする', misconception: '平方根をとると数値だけでなく単位も平方根に対応して変わります。単位を確かめてください。' },
    ],
    answer: 1,
    steps: [
      '標準偏差は分散の平方根です。√0.64＝0.8です。',
      '平方根をとると、分散の単位回²から元の量の単位回に戻ります。',
      'したがって標準偏差は0.8回です。',
    ],
    solution: '標準偏差は分散の平方根で、確率変数と同じ単位で表します。分散の値と二乗単位をそのまま使いません。',
  }), 2),
]

/** @type {readonly ExerciseDefinition[]} */
export const randomVariablesInlineExerciseDefinitions = Object.freeze(inlineExercises)

/** @type {ChoiceSourceInput[]} */
const judgmentCases = [
  {
    prompt: 'ある検査員が、1日に見つける異常の件数 N（件、0〜3件のどれか）について、次の表を確率分布として作りました。この表が確率分布として使えるかどうかについて、結論と理由の両方が正しいものを選んでください。',
    table: {
      caption: '異常の件数 N と、検査員が書いた確率',
      rowHeaderLabel: '値',
      columnLabels: ['0', '1', '2', '3'],
      rows: [{ label: '確率', values: ['0.4', '0.3', '0.2', '0.2'] }],
    },
    choices: [
      { text: '使える。どの確率も0以上1以下に収まっている', misconception: '確率が0以上1以下であることだけを確かめています。確率分布に必要なもう1つの条件を確かめてください。' },
      { text: '使える。確率が値の大きい方ほど小さくなっている', misconception: '確率の大小の並び方は条件ではありません。確率分布として必要な条件を確認してください。' },
      { text: '使えない。確率の総和が1.1で、1になっていない', misconception: '' },
      { text: '使えない。2件と3件の確率が同じ0.2になっている', misconception: '異なる値に同じ確率を割り当ててもかまいません。確率分布の条件と照らしてください。' },
    ],
    answer: 2,
    sectionIds: ['distribution'],
    steps: [
      '確率分布の条件は、各確率が0以上1以下であることと、総和が1であることです。',
      '各確率は0以上1以下ですが、総和は0.4＋0.3＋0.2＋0.2＝1.1です。',
      '総和が1ではないので、この表は確率分布として使えません。',
    ],
    solution: '値ごとの確率が非負であることに加え、すべての値の確率を足すと1になる必要があります。',
  },
  {
    prompt: 'ある部品の長さ L（mm）は、12.1〜12.5 mmのどこにも同じように起こりやすい一様な連続確率変数とします。密度の高さは2.5（1/mm）です。この密度の高さについての述べ方と理由の両方が正しいものを選んでください。',
    choices: [
      { text: '誤りである。確率は1を超えないので、密度も1以下でなければならない', misconception: '密度を確率と同じものとして扱っています。全体の面積がいくつになるか、密度に何を掛けるかを確かめてください。' },
      { text: '正しい。密度は確率ではなく、幅0.4 mmを掛けた全体の面積が1になる', misconception: '' },
      { text: '正しい。L＝12.3のような1つの値をとる確率が2.5であることを表す', misconception: '密度の高さを一点の確率として読んでいます。連続確率変数で一点をとる確率を確かめてください。' },
      { text: '誤りである。区間の長さが0.4 mmなので、密度は0.4になる', misconception: '区間の幅と密度の高さを取り違えています。幅と高さを掛けた全体の面積を確認してください。' },
    ],
    answer: 1,
    sectionIds: ['distribution'],
    steps: [
      '一様分布では密度の高さに区間の幅を掛けると、全体の面積になります。',
      '0.4 mm × 2.5（1/mm）＝1なので、この密度は全体の確率1と整合します。',
      '密度は確率そのものではないため、1を超えることがあります。',
    ],
    solution: '密度は確率ではなく、区間確率を求めるための高さです。一様分布なら幅との積が区間の確率になります。',
  },
  {
    prompt: 'ある包装機で1時間に起こる詰まりの回数 J（回）の確率分布から、期待値は1.5回と計算されています。同じ確率分布に従う状態のまま4時間運転すると、詰まりの回数は2, 0, 3, 1回で、平均は1.5回でした。この結果についての述べ方と理由の両方が正しいものを選んでください。',
    choices: [
      { text: '期待値は1.5回のままである。4時間の平均がたまたま期待値と同じ値になった', misconception: '' },
      { text: '期待値が正しいと証明された。平均が一致したので、確率分布も正しいと言える', misconception: '有限個のデータの平均が一致したことだけで、確率分布の正しさは証明できません。取り直すと平均がどうなりうるかを確かめてください。' },
      { text: '次の1時間は1.5回になる。期待値は次の1回の結果を表している', misconception: '期待値を次の1回の結果として扱っています。Jがとりうる値と期待値の意味を確認してください。' },
      { text: '次の4時間の平均も1.5回になる。同じ分布なら平均は毎回同じになる', misconception: '有限個の観測データの平均は標本ごとに変わりえます。確率分布とデータ平均を区別してください。' },
    ],
    answer: 0,
    sectionIds: ['expectation'],
    steps: [
      '期待値1.5回は確率分布から決まる値で、観測データによって変わりません。',
      '4時間のデータ平均1.5回は有限個の観測値の平均で、取り直すと変わりえます。',
      '今回は両者が一致していますが、それだけで確率分布の正しさを証明したことにはなりません。',
    ],
    solution: '期待値と有限個の観測データの平均は異なる量です。たまたま同じ値になることはあります。',
  },
]

/** @type {Array<[number, number, number, number]>} */
const expectationCoefficients = []
for (let a = 1; a <= 7; a += 1) {
  for (let b = 1; b <= 8 - a; b += 1) {
    for (let c = 1; c <= 9 - a - b; c += 1) {
      const d = 10 - a - b - c
      if (d < 1) continue
      if ([[3, 4, 2, 1], [5, 1, 2, 2], [2, 5, 2, 1], [1, 3, 4, 2]].some((excluded) =>
        excluded[0] === a && excluded[1] === b && excluded[2] === c && excluded[3] === d)) continue
      expectationCoefficients.push([a, b, c, d])
    }
  }
}

/** @type {KnownMeanVarianceCandidate[]} */
const knownMeanVarianceCandidates = []
for (let k = 1; k <= 50; k += 1) {
  knownMeanVarianceCandidates.push({
    values: [-1, 0, 1],
    probabilities: [k, 100 - 2 * k, k],
    divisor: 100,
    varianceHundredths: 2 * k,
  })
}
for (let k = 1; k <= 33; k += 1) {
  knownMeanVarianceCandidates.push({
    values: [-2, 0, 1],
    probabilities: [k, 100 - 3 * k, 2 * k],
    divisor: 100,
    varianceHundredths: 6 * k,
  })
}

/** @type {Array<[number, number, number]>} */
const deriveVarianceCoefficients = []
for (let a = 1; a <= 8; a += 1) {
  for (let b = 1; b <= 9 - a; b += 1) {
    const c = 10 - a - b
    if (c >= 1) deriveVarianceCoefficients.push([a, b, c])
  }
}
deriveVarianceCoefficients.push([0, 10, 0])

/** @type {readonly IndependentCategory[]} */
export const randomVariablesIndependentCategories = Object.freeze([
  Object.freeze({ id: 'distribution-judgment', title: '確率分布の判断', exerciseIds: ['distribution-judgment'] }),
  Object.freeze({ id: 'expectation-variance-calculation', title: '期待値・分散の計算', exerciseIds: ['expectation-calculation', 'known-mean-variance', 'derive-variance'] }),
])

/** @type {readonly ExerciseGeneratorType[]} */
export const randomVariablesGeneratorTypes = Object.freeze([
  Object.freeze({ typeId: 'distribution-judgment', mode: 'index', minimum: 0, maximum: 2 }),
  Object.freeze({ typeId: 'expectation-calculation', mode: 'seed', minimum: 1, maximum: 65535 }),
  Object.freeze({ typeId: 'known-mean-variance', mode: 'seed', minimum: 1, maximum: 65535 }),
  Object.freeze({ typeId: 'derive-variance', mode: 'seed', minimum: 1, maximum: 65535 }),
])

/** @param {number} input @param {number} count @param {string} typeName @returns {number} */
function candidateIndex(input, count, typeName) {
  if (!Number.isSafeInteger(input) || input < 1 || input > 65535) {
    throw new RangeError(`${typeName} seed must be an integer from 1 to 65535`)
  }
  return (input - 1) % count
}

/** @param {number} value @returns {string} */
function formatTenths(value) {
  const scaled = Math.round(value * 10)
  const sign = scaled < 0 ? '−' : ''
  const absolute = Math.abs(scaled)
  return `${sign}${Math.floor(absolute / 10)}.${absolute % 10}`
}

/** @param {NumericSourceInput} source @returns {NumericSource} */
function numericIndependent({ prompt, answer, roundingDigits, sectionIds, label, unit, steps, solution, table, numericErrorHint }) {
  return {
    type: 'numeric',
    prompt,
    ...(numericErrorHint !== undefined ? { numericErrorHint } : {}),
    ...(table ? { table } : {}),
    reviewSectionRefs: sectionIds.map(reviewRef),
    fields: [{ label, unit, roundingDigits }],
    answers: [answer],
    steps,
    solution,
  }
}

/** @param {number} input @returns {ChoiceSource} */
function generateJudgment(input) {
  if (!Number.isSafeInteger(input) || input < 0 || input >= judgmentCases.length) {
    throw new RangeError('Random variables judgment index must be an integer from 0 to 2')
  }
  const item = judgmentCases[input]
  return choiceSource(item)
}

/** @param {number} input @returns {NumericSource} */
function generateExpectation(input) {
  const [a, b, c, d] = expectationCoefficients[candidateIndex(input, expectationCoefficients.length, 'Random variables expectation exercise')]
  const probabilities = [a, b, c, d].map((value) => value / 10)
  const expectedTenths = b + 2 * c + 3 * d
  const answer = formatTenths(expectedTenths / 10)
  const terms = [0, 1, 2, 3].map((value, index) => `${value}×${probabilities[index].toFixed(1)}`).join('＋')
  const contributionTerms = [0, b, 2 * c, 3 * d].map((value) => formatTenths(value / 10))
  const sum = formatTenths(expectedTenths / 10)
  return numericIndependent({
    prompt: 'ある工程で1時間に停止する回数 K（回）の確率分布は次の表のとおりです。Kの期待値を求め、小数第2位を四捨五入して小数第1位まで答えてください。',
    table: probabilityTable('1時間の停止回数 K と確率', probabilities.map((value) => value.toFixed(1))),
    answer,
    roundingDigits: 1,
    sectionIds: ['expectation'],
    label: 'E[K]', unit: '回',
    steps: [
      `確率は0以上で、総和は${probabilities.map((value) => value.toFixed(1)).join('＋')}＝1です。`,
      `各値に確率を掛けます：${terms}。各項は${contributionTerms.join('＋')}です。`,
      `足すとE[K]＝${sum}回です。`,
    ],
    solution: '離散確率変数の期待値は、とりうる値に対応する確率を重みとして掛け、すべてを足して求めます。',
  })
}

/** @param {number} input @returns {NumericSource} */
function generateKnownMeanVariance(input) {
  const candidate = knownMeanVarianceCandidates[candidateIndex(input, knownMeanVarianceCandidates.length, 'Random variables known-mean variance exercise')]
  const probabilities = candidate.probabilities.map((value) => value / candidate.divisor)
  const answer = (candidate.varianceHundredths / 100).toFixed(2)
  const terms = candidate.values.map((value, index) =>
    `(${value}−0)²×${probabilities[index].toFixed(2)}`).join('＋')
  const products = candidate.values.map((value, index) =>
    `${value * value}×${probabilities[index].toFixed(2)}`).join('＋')
  return numericIndependent({
    prompt: 'ある部品の寸法の基準からのずれ D（mm）は、次の表の値をとり、期待値は0 mmです。Dの分散を求め、小数第3位を四捨五入して小数第2位まで答えてください。',
    table: {
      caption: '寸法のずれ D（mm）と確率',
      rowHeaderLabel: '値',
      columnLabels: candidate.values.map(String),
      rows: [{ label: '確率', values: probabilities.map((value) => value.toFixed(2)) }],
    },
    answer,
    roundingDigits: 2,
    sectionIds: ['variance'],
    numericErrorHint: '期待値からのずれを二乗し、それぞれの確率を重みとして使っているか確認しましょう。',
    label: 'V[D]', unit: 'mm²',
    steps: [
      `確率の総和は${probabilities.map((value) => value.toFixed(2)).join('＋')}＝1で、期待値は0 mmです。`,
      `期待値からのずれを二乗し、確率を掛けます：${terms}＝${answer} mm²。`,
      `二次モーメントでもE[D²]＝${products}＝${answer} mm²、E[D]²＝0なのでV[D]＝${answer} mm²です。`,
    ],
    solution: '分散は期待値からのずれの二乗を確率で重み付けした和です。二次モーメントから計算する方法でも同じ値になります。',
  })
}

/** @param {number} input @returns {NumericSource} */
function generateDerivedVariance(input) {
  const [a, b, c] = deriveVarianceCoefficients[candidateIndex(input, deriveVarianceCoefficients.length, 'Random variables derived-variance exercise')]
  const probabilities = [a / 10, b / 10, c / 10]
  const expectedNumerator = -a + 2 * c
  const expected = expectedNumerator / 10
  const varianceHundredths = 10 * a + 40 * c - expectedNumerator * expectedNumerator
  const answer = (varianceHundredths / 100).toFixed(2)
  const meanText = formatTenths(expected)
  const terms = [-1, 0, 2].map((value, index) =>
    `(${value}−${meanText})²×${probabilities[index].toFixed(1)}`).join('＋')
  const secondMoment = (a + 4 * c) / 10
  return numericIndependent({
    prompt: 'ある充填工程で、充填量の基準からの差 G（g）の確率分布は次の表のとおりです。期待値を自分で求めてから、Gの分散を求め、小数第3位を四捨五入して小数第2位まで答えてください。',
    table: {
      caption: '充填量の基準からの差 G（g）と確率',
      rowHeaderLabel: '値',
      columnLabels: ['−1', '0', '2'],
      rows: [{ label: '確率', values: probabilities.map((value) => value.toFixed(1)) }],
    },
    answer,
    roundingDigits: 2,
    sectionIds: ['expectation', 'variance'],
    numericErrorHint: '期待値からのずれを二乗し、それぞれの確率を重みとして使っているか確認しましょう。',
    label: 'V[G]', unit: 'g²',
    steps: [
      `期待値はE[G]＝(−1)×${probabilities[0].toFixed(1)}＋0×${probabilities[1].toFixed(1)}＋2×${probabilities[2].toFixed(1)}＝${meanText} gです。`,
      `期待値からのずれの二乗に確率を掛けると${terms}＝${answer} g²です。`,
      `検算するとE[G²]＝${secondMoment.toFixed(1)} g²、E[G]²＝${(expected * expected).toFixed(2)} g²なので、E[G²]−E[G]²＝${answer} g²です。`,
    ],
    solution: 'まず各値に確率を掛けて期待値を求めます。次に期待値からのずれを二乗し、確率を掛けて足します。期待値と分散を求める二段階の計算です。',
  })
}

/** @param {string} typeId @param {number} input @returns {ChoiceSource | NumericSource} */
export function generateRandomVariablesExercise(typeId, input) {
  if (typeId === 'distribution-judgment') return generateJudgment(input)
  if (typeId === 'expectation-calculation') return generateExpectation(input)
  if (typeId === 'known-mean-variance') return generateKnownMeanVariance(input)
  if (typeId === 'derive-variance') return generateDerivedVariance(input)
  throw new RangeError(`Unknown random-variables exercise type: ${typeId}`)
}
