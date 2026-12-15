const unionDenominators = Object.freeze([50, 100])
const unionEquipmentCounts = Object.freeze([15, 20, 25, 30])
const unionDefectiveCounts = Object.freeze([3, 5, 8, 10])
const stageRateHundredths = Object.freeze([5, 10, 15, 20, 25])

const unionCandidates = []
for (const denominator of unionDenominators) {
  for (const equipmentCount of unionEquipmentCounts) {
    for (const defectiveCount of unionDefectiveCounts) {
      for (let overlap = 0; overlap <= defectiveCount; overlap += 1) {
        const numerator = equipmentCount + defectiveCount - overlap
        if (numerator / denominator === 0.5) continue
        unionCandidates.push(Object.freeze({ denominator, equipmentCount, defectiveCount, overlap, numerator }))
      }
    }
  }
}

const stageCandidates = []
for (const firstRate of stageRateHundredths) {
  for (const secondRate of stageRateHundredths) {
    const probabilityTenThousandths = firstRate * 100 + secondRate * 100 - firstRate * secondRate
    stageCandidates.push(Object.freeze({ firstRate, secondRate, probabilityTenThousandths }))
  }
}

function inputIndex(input, candidateCount, typeName) {
  if (!Number.isSafeInteger(input) || input < 1 || input > 65535) {
    throw new RangeError(`${typeName} seed must be an integer from 1 to 65535`)
  }
  return (input - 1) % candidateCount
}

function formatUnionAnswer(numerator, denominator) {
  const scaled = Math.floor((2 * numerator * 100 + denominator) / (2 * denominator))
  return `${Math.floor(scaled / 100)}.${String(scaled % 100).padStart(2, '0')}`
}

function makeNumericQuestion(prompt, answer, roundingDigits, reviewSectionRefs, steps, explanation) {
  return {
    type: 'numeric',
    prompt,
    reviewSectionRefs,
    fields: [{ label: '確率', unit: '', roundingDigits }],
    answers: [answer],
    steps,
    solution: explanation,
  }
}

const judgmentCases = Object.freeze([
  Object.freeze({
    prompt: 'A社の検査記録では、ラインL1が12個（不適合品1個）、ラインL2が8個（不適合品3個）でした。検査した製品が不適合品だと分かった条件で、その製品がL2製である条件付き確率を求めます。どの読み方を選びますか。',
    choices: [
      '不適合品の集合を分母にする。求めるのは「不適合品である条件のもとでL2製」なので3/4。',
      'L2製の集合を分母にする。求めるのは「L2製である条件のもとで不適合品」なので3/8。',
      '全製品を分母にする。求めるのはL2製かつ不適合品なので3/20。',
      'L1製を分母にする。求めるのはL1製でない確率なので8/12。',
    ],
    answer: 0,
    refs: ['conditional'],
    feedback: [
      '与えられた条件は「不適合品」なので、分母は不適合品4個です。そこに含まれるL2製は3個です。',
      'この比は P(不適合品｜L2製) です。問題で求める条件の向きは逆です。',
      '3/20は無条件の同時確率 P(L2製かつ不適合品) です。与えられた「不適合品」の条件で標本空間を絞ります。',
      'L1製を条件にした確率ではありません。条件は不適合品です。',
    ],
  }),
  Object.freeze({
    prompt: '2つの事象AとBは、同時には起きません。P(A)=0.2、P(B)=0.3です。この情報から独立だと判断できますか。',
    choices: [
      '独立である。AとBが同時に起きないことは、片方がもう片方に影響しないことを示す。',
      '独立でない。P(A∩B)=0だが、P(A)P(B)=0.06なので、独立の積の条件を満たさない。',
      '独立である。P(A∪B)=0.5なので、加法定理の答えが積に等しい。',
      '与えられた確率が小さいので、独立かどうかは判断できない。',
    ],
    answer: 1,
    refs: ['independence', 'complement-addition'],
    feedback: [
      '同時に起きないこと（排反）は、独立とは別の関係です。両方の確率が正なら、排反な事象は独立ではありません。',
      '',
      '和集合の確率は0.2+0.3=0.5です。独立かどうかは、積 P(A)P(B) と P(A∩B) を比べます。',
      '確率が分かれば判定できます。排反より P(A∩B)=0、積は0.06です。',
    ],
  }),
  Object.freeze({
    prompt: '不適合品4個を含む20個のロットから、2個を戻さずに順に選びます。最初も2個目も不適合品となる確率を計算するとき、どの式を使いますか。',
    choices: [
      '4/20 × 4/20。2回目の確率は、1回目の結果にかかわらず同じ。',
      '4/20 × 3/19。1個目が不適合品なら、残り19個に不適合品は3個。',
      '4/20 + 3/19。2つの確率を足して、両方不適合となる確率を求める。',
      '4/20 × 3/20。2個目の分母は、最初の選択後も20個のまま。',
    ],
    answer: 1,
    refs: ['independence', 'conditional'],
    feedback: [
      '戻さずに選ぶため、1個目が不適合品なら残りの不適合品は3個、全体は19個です。分数を2回とも同じにはできません。',
      '',
      'これは「両方が不適合品」の確率です。加えるのではなく、1回目と1回目の結果を条件とした2回目を掛けます。',
      '1個目を戻さないため、2個目の分母は19個です。',
    ],
  }),
])

export function generateProbabilityFoundationsExercise(typeId, input) {
  if (typeId === 'probability-judgment') {
    if (!Number.isSafeInteger(input) || input < 0 || input >= judgmentCases.length) {
      throw new RangeError(`Probability judgment index must be an integer from 0 to ${judgmentCases.length - 1}`)
    }
    const item = judgmentCases[input]
    return {
      type: 'choice', prompt: item.prompt, choices: item.choices, answer: item.answer,
      sections: item.refs,
      choiceFeedback: item.choices.map((_, choiceIndex) => ({
        choiceIndex,
        misconception: item.feedback[choiceIndex],
        reviewSectionRefs: item.refs,
      })).filter(({ choiceIndex }) => choiceIndex !== item.answer),
      steps: item.answer === 0
        ? ['条件として分かっているのは不適合品です。', '不適合品は4個、そのうちL2製は3個です。したがって 3/4 です。']
        : item.answer === 1 && input === 1
          ? ['排反なので P(A∩B)=0 です。', '独立なら P(A∩B)=P(A)P(B)=0.06 となるはずですが、0とは一致しません。']
          : ['1個目が不適合品である確率は4/20です。', '戻さないので2個目は3/19です。両方起きる確率は (4/20)×(3/19) です。'],
      solution: input === 0
        ? '条件付き確率では、条件として指定された事象に標本空間を絞ります。ここでは不適合品4個が分母です。'
        : input === 1
          ? '排反は同時に起きない関係、独立は一方を知っても他方の確率が変わらない関係です。正の確率を持つ排反事象は独立ではありません。'
          : '戻さない抽出では、1回目の結果によって2回目の確率が変わります。2回目の条件付き確率を掛け合わせます。',
    }
  }

  if (typeId === 'probability-union-calculation') {
    const candidate = unionCandidates[inputIndex(input, unionCandidates.length, 'Probability union exercise')]
    const probability = candidate.numerator / candidate.denominator
    const answer = formatUnionAnswer(candidate.numerator, candidate.denominator)
    return makeNumericQuestion(
      `全体${candidate.denominator}個の検査対象から1個を一様に選びます。設備Aの対象は${candidate.equipmentCount}個、不適合品は${candidate.defectiveCount}個で、両方に当てはまる対象は${candidate.overlap}個です。Aまたは不適合品である確率 P(A∪D) を求めてください。小数第3位を四捨五入して小数第2位まで答えてください。`,
      answer,
      2,
      ['complement-addition'],
      [
        `P(A∪D) = P(A) + P(D) − P(A∩D) = (${candidate.equipmentCount} + ${candidate.defectiveCount} − ${candidate.overlap})/${candidate.denominator} = ${candidate.numerator}/${candidate.denominator}。`,
        `確率は ${probability} です。小数第3位を四捨五入して ${answer} とします。`,
      ],
      'AまたはDのいずれかを含む個数は、設備Aの個数と不適合品の個数を足し、両方に含まれる個数を1回差し引いて求めます。',
    )
  }

  if (typeId === 'probability-stage-calculation') {
    const candidate = stageCandidates[inputIndex(input, stageCandidates.length, 'Probability stage exercise')]
    const first = candidate.firstRate / 100
    const second = candidate.secondRate / 100
    const answer = (candidate.probabilityTenThousandths / 10000).toFixed(4)
    return makeNumericQuestion(
      `独立に動作する2段階の装置について、第1段階の不適合確率は${candidate.firstRate}%、第2段階は${candidate.secondRate}%です。少なくとも1段階が不適合となる確率を求め、小数第5位を四捨五入して小数第4位まで答えてください。`,
      answer,
      4,
      ['independence', 'complement-addition'],
      [
        `両段階とも適合する確率は (1−${first})×(1−${second}) です。独立なので積で求めます。`,
        `少なくとも一方が不適合となる確率は 1−(1−${first})(1−${second}) = ${answer} です。`,
        'これは 2つの不適合事象の和集合です。両方不適合となる場合を重複して数えない式になっています。',
      ],
      '少なくとも一方が不適合となる確率は、両方とも適合する確率の余事象です。各段階の独立性があるため、両方適合する確率を積で計算できます。',
    )
  }

  throw new RangeError(`Unknown probability-foundations exercise type: ${typeId}`)
}

function fixedNumericDefinition(exerciseId, sectionId, prompt, expected, roundingDigits, steps, explanation) {
  return {
    lessonId: 'probability-foundations', exerciseId, revision: 1,
    placement: { kind: 'section', sectionId },
    generation: { kind: 'fixed', question: {
      display: {
        prompt,
        response: { type: 'numeric', fields: [{ id: 'answer', label: '確率', unit: '', roundingDigits }] },
        reviewSectionRefs: [`probability-foundations#${sectionId}`],
      },
      evaluation: { type: 'numeric', answers: [{ fieldId: 'answer', expected, roundingDigits }] },
      solution: { steps, explanation },
    } },
  }
}

function fixedChoiceDefinition(exerciseId, sectionId, prompt, choices, correctIndex, steps, explanation, feedback) {
  return {
    lessonId: 'probability-foundations', exerciseId, revision: 1,
    placement: { kind: 'section', sectionId },
    generation: { kind: 'fixed', question: {
      display: {
        prompt,
        response: { type: 'choice', choices: choices.map((text, index) => ({ id: `choice-${index}`, text })) },
        reviewSectionRefs: [`probability-foundations#${sectionId}`],
      },
      evaluation: { type: 'choice', correctChoiceId: `choice-${correctIndex}` },
      solution: {
        steps, explanation,
        choiceFeedback: feedback.map((misconception, index) => ({
          choiceId: `choice-${index}`,
          misconception,
          reviewSectionRefs: [`probability-foundations#${sectionId}`],
        })).filter(({ choiceId }) => choiceId !== `choice-${correctIndex}`),
      },
    } },
  }
}

export const probabilityFoundationsFixedExerciseDefinitions = Object.freeze([
  fixedNumericDefinition('sample-space-equal-outcomes', 'sample-space',
    '5つの同じ大きさの区画がある円盤を2回回し、毎回1〜5のどの数字も同じ確率で出るものとします。2回の順序を区別した25通りのうち、第1回が1または2、かつ第2回が1〜3になるのは6通りです。その確率を求め、小数第3位を四捨五入して小数第2位まで答えてください。',
    '0.24', 2, ['順序を区別した組は5×5=25通りで、すべて同じ確率です。', '条件に合う組は第1回の2通りと第2回の3通りの組合せで、2×3=6通りです。', '6/25=0.24 です。'],
    'この条件では全25通りが同様に確からしく、そのうち6通りが事象に含まれるため確率は6/25=0.24です。'),
  fixedChoiceDefinition('sample-space-uniform-pick', 'sample-space',
    '同じ条件で1個ずつ無作為に選ぶ試行を100回行い、不適合品が23回観測されました。全20個のうち4個が不適合品なら、確率モデルと観測結果の関係を正しく述べたものを選んでください。',
    ['モデル上の不適合確率は0.23です。今回観測した相対度数が、そのままモデル上の確率になります。', 'モデル上の不適合確率は4/20=0.20、観測相対度数は23/100=0.23です。有限回の試行では一致しないことがあります。', 'モデル上の確率は0.20なので、独立したどの100回でも必ず20回不適合になります。', '観測結果が0.23なら、全20個のうち不適合品は4.6個でなければなりません。'], 1,
    ['全体20個中4個という条件からモデル上の確率は0.20です。23/100は今回の観測相対度数で、異なる量です。', '全体20個中4個なのでモデル上の確率は4/20=0.20です。今回の観測相対度数は23/100=0.23です。有限試行では一致しないことがあります。'],
    'モデル上の確率は抽出前に定めた仮定で、観測相対度数は実際の試行結果です。同じ条件で独立に試行しても有限回では変動します。',
    ['観測相対度数はモデル上の確率と常に一致するとは限りません。','', '確率は長期的な割合のモデルであり、各100回で必ず20回になるという意味ではありません。', '確率は20個のロットでの個数比で定めています。観測回数は別の値です。']),
  fixedNumericDefinition('complement-addition-union', 'complement-addition',
    'あるロットから1個を選ぶとき、Aに当てはまる確率は0.20、Bに当てはまる確率は0.15、両方に当てはまる確率は0.05です。AまたはBに当てはまる確率を、小数第3位を四捨五入して小数第2位まで求めてください。',
    '0.30', 2, ['P(A∪B)=P(A)+P(B)−P(A∩B) です。', '0.20+0.15−0.05=0.30 です。'],
    '「AまたはB」では両方に当てはまる場合が二重に数えられるため、交わりを1回引きます。'),
  fixedChoiceDefinition('complement-addition-disjoint', 'complement-addition',
    'AとBは両方同時には起きず、P(A)=0.3、P(B)=0.4です。P(A∪B) として正しいものを選んでください。',
    ['0.12。排反なので確率を掛ける。', '0.7。排反なので確率を足す。', '0.58。P(A)P(B)を足した確率から交わりを引く。', '0.4。大きい方の確率だけを使う。'], 1,
    ['排反では P(A∩B)=0 です。', 'P(A∪B)=0.3+0.4−0=0.7 です。'],
    '排反とは交わりが空であることです。排反の和集合では、2つの確率を足せます。',
    ['掛け算は独立の積の条件で使います。排反なら交わりの確率は0です。','','排反では交わりを引かないので0.3+0.4です。','和集合にはAだけ、Bだけの両方が含まれます。']),
  fixedNumericDefinition('conditional-denominator', 'conditional',
    '100件の注文のうち、急ぎの注文は20件で、そのうち不適合が5件でした。急ぎの注文だったと分かっているとき、不適合である条件付き確率を求め、小数第3位を四捨五入して小数第2位まで答えてください。',
    '0.25', 2, ['条件は「急ぎの注文」です。分母は急ぎの20件です。', '5/20=0.25 です。'],
    '条件付き確率 P(不適合｜急ぎ) は、条件に当てはまる20件に標本空間を絞り、その中の不適合5件を数えます。'),
  fixedChoiceDefinition('conditional-zero-denominator', 'conditional',
    'L1は12個中1個、L2は8個中3個が不適合品です。P(L2製｜不適合品) と P(不適合品｜L2製) の組を正しく示すものを選んでください。',
    ['3/4 と 3/8。前者の分母は不適合品4個、後者の分母はL2製8個。', '3/8 と 3/4。前者の分母はL2製8個、後者の分母は不適合品4個。', '3/20 と 3/20。どちらも全製品20個を分母にする。', '8/20 と 4/20。どちらも条件なしの確率を答える。'], 0,
    ['不適合品を条件にすると4個が分母で、L2製はそのうち3個です。L2製を条件にすると8個が分母で、不適合品はそのうち3個です。', '条件の向きと分母が逆です。P(L2製｜不適合品)の分母は不適合品4個、P(不適合品｜L2製)の分母はL2製8個です。'],
    '条件の向きで分母が変わるため、P(L2製｜不適合品)=3/4=0.75、P(不適合品｜L2製)=3/8=0.375です。条件事象の確率が0なら、条件付き確率の定義式の分母が0になり、この式では定義できません。',
    ['', 'これは条件の分母を逆にした組です。', '3/20は共通部分を全体で割った無条件の同時確率です。', '全体20個を分母にした周辺確率です。']),
  fixedNumericDefinition('independence-product', 'independence',
    '独立に動作する2段階の検査で、第1段階の不適合確率は0.10、第2段階は0.05です。両方の段階で適合する確率を、余事象を使って求め、小数第4位を四捨五入して小数第3位まで答えてください。',
    '0.855', 3, ['第1段階が適合する確率は1−0.10=0.90、第2段階は1−0.05=0.95です。', '独立なので、両方適合する確率は0.90×0.95=0.855です。'],
    '両方適合することは、2段階がそれぞれ不適合となる事象の余事象がともに起きることです。独立性を使い、余事象の確率を掛け合わせます。'),
  fixedChoiceDefinition('independence-vs-exclusive', 'independence',
    '公平なコインを1回投げます。Aを「表が出る」、Bを「裏が出る」とします。AとBの関係として正しいものを選んでください。',
    ['AとBは排反だが、独立ではない。両方の確率は1/2で、P(A∩B)=0 ≠ P(A)P(B)=1/4。', 'AとBは独立である。表と裏は同じコインの結果だから、影響し合わない。', 'AとBは排反ではない。表と裏が同時に出る確率は1/4である。', '一方の確率を知らないので、排反か独立かは判断できない。'], 0,
    ['AとBは同じ1回の投げで同時に起こりません。', 'P(A∩B)=0ですが、P(A)P(B)=1/4です。積の条件に合わないので独立ではありません。'],
    '排反は同時に起こらないこと、独立は一方を知っても他方の確率が変わらないことです。コイン1回の表と裏は排反で、確率は正なので独立ではありません。',
    ['', 'P(A∩B)=0ですがP(A)P(B)=1/4です。両者の確率が異なるため独立ではありません。', '1回の投げで表と裏は同時に出ません。', '問題文の標本空間から関係を判定できます。']),
])

export const probabilityFoundationsGeneratorTypes = Object.freeze([
  Object.freeze({ typeId: 'probability-judgment', mode: 'index', minimum: 0, maximum: judgmentCases.length - 1 }),
  Object.freeze({ typeId: 'probability-union-calculation', mode: 'seed', minimum: 1, maximum: 65535 }),
  Object.freeze({ typeId: 'probability-stage-calculation', mode: 'seed', minimum: 1, maximum: 65535 }),
])

export const probabilityFoundationsExerciseInternals = Object.freeze({
  unionCandidates: Object.freeze(unionCandidates),
  stageCandidates: Object.freeze(stageCandidates),
  judgmentCases,
})
