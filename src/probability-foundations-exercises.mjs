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

function makeNumericQuestion(prompt, answer, roundingDigits, reviewSectionRefs, steps, explanation, numericErrorHint) {
  return {
    type: 'numeric',
    prompt,
    reviewSectionRefs,
    fields: [{ label: '確率', unit: '', roundingDigits }],
    answers: [answer],
    steps,
    solution: explanation,
    ...(numericErrorHint !== undefined ? { numericErrorHint } : {}),
  }
}

const judgmentCases = Object.freeze([
  Object.freeze({
    prompt: 'ある週に検査した仕入先X・Yの部品50個をすべて記録しました。Xの30個では不良2個、Yの20個では不良3個でした。50個から1個を一様に選ぶとき、Yの部品だった条件のもとで不良である確率について、計算と値の両方が正しいものを選んでください。',
    choices: [
      '不良5個を分母にし、そのうちYの3個を数えるので3/5=0.60。',
      'Yの部品20個を分母にし、そのうち不良3個を数えるので3/20=0.15。',
      '全部品50個を分母にし、Yの不良3個を数えるので3/50=0.06。',
      '全部品50個を分母にし、不良5個を数えるので5/50=0.10。',
    ],
    answer: 1,
    refs: ['conditional'],
    feedback: [
      'この比は不良を条件にしたP(Y｜不良)です。問題の条件はYの部品です。',
      '',
      'これはYかつ不良となる無条件の確率です。条件付き確率ではYの部品に分母を絞ります。',
      'これは部品全体での不良の確率で、Yの部品という条件を使っていません。',
    ],
  }),
  Object.freeze({
    prompt: 'ある装置の点検で、事象U「部品1に摩耗がある」の確率は0.2、事象V「部品2に摩耗がある」の確率は0.25です。2つの部品の摩耗は互いに影響せず、独立に起こるものとします。「部品1と部品2の両方に摩耗がある」確率について、計算と値の両方が正しいものを選んでください。',
    choices: [
      '排反として扱い、同時に起こる確率は0とみなすので、0。',
      '和の法則で確率を足し、重なりは考えないので、0.2+0.25=0.45。',
      '独立なので確率を掛け、0.2×0.25=0.05。',
      '和の法則で足してから重なりを引き、0.45−0.05=0.40。',
    ],
    answer: 2,
    refs: ['independence', 'complement-addition'],
    feedback: [
      'この選択肢は、独立を排反と同じとして扱っています。2つの部品の摩耗が同時に起こりうるかを、問題文で確かめてください。',
      'この選択肢は、「両方」の確率を和で求めています。足して求めるのは、どのような事象の確率かを確かめてください。',
      '',
      'この選択肢は、「少なくとも一方に摩耗がある」確率を求めています。求めるのが「両方」か「少なくとも一方」かを、問題文で確かめてください。',
    ],
  }),
  Object.freeze({
    prompt: '箱に部品が10個入っていて、そのうち2個が不良です。箱から1個を一様に取り出し、箱に戻さずに、残りから2個目を一様に取り出します。2個とも不良である確率について、計算と値の両方が正しいものを選んでください。値は小数第3位を四捨五入しています。',
    choices: [
      '1個目の結果で2個目は変わらないとして、2/10×2/10≒0.04。',
      '不良2個を足す和の法則で、2/10+1/9≒0.31。',
      '1個目の確率だけを使って、1回分の2/10≒0.20。',
      '乗法定理で1個目の後の残り9個を使い、2/10×1/9≒0.02。',
    ],
    answer: 3,
    refs: ['independence', 'conditional'],
    feedback: [
      'この選択肢は、1個目を戻したときと同じ確率で2個目を計算しています。1個目を取り出した後の不良数を確かめてください。',
      'これは2回続けて起きる「両方」の確率を和で求めています。条件付きの確率を掛け合わせます。',
      'この値は1個目に不良を引く確率です。2個目も不良となる条件付き確率を掛ける必要があります。',
      '',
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
      steps: input === 0
        ? ['条件は「仕入先Yの部品」なので、分母はYの20個です。', 'そのうち不良は3個です。P(不良｜Y)=3/20=0.15です。']
        : input === 1
          ? ['「両方に摩耗がある」は積事象 U∩V です。', 'U と V は独立なので、P(U∩V)=P(U)P(V)=0.2×0.25=0.05 です。', '同時に起こりうるので、排反ではありません。']
          : ['1個目が不良である確率は2/10です。', '戻さないので、1個目が不良なら残り9個に不良は1個です。乗法定理により (2/10)×(1/9)=2/90≒0.022、四捨五入して0.02です。'],
      solution: input === 0
        ? '条件付き確率では、条件として指定された集合に標本空間を絞ります。ここでは仕入先Yの部品20個が分母です。'
        : input === 1
          ? '独立な事象 U と V の積事象は、P(U∩V)=P(U)P(V) です。2つの部品の摩耗は同時に起こりうるため、排反ではありません。'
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
      '両方に当てはまる対象が重複して数えられていないか確認しましょう。',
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
      '両段階とも適合する場合と、少なくとも一方が不適合となる場合の関係を確認しましょう。',
    )
  }

  throw new RangeError(`Unknown probability-foundations exercise type: ${typeId}`)
}

function fixedNumericDefinition(exerciseId, sectionId, prompt, expected, roundingDigits, steps, explanation, numericErrorHint, revision = 1) {
  return {
    lessonId: 'probability-foundations', exerciseId, revision,
    placement: { kind: 'section', sectionId },
    generation: { kind: 'fixed', question: {
      display: {
        prompt,
        response: { type: 'numeric', fields: [{ id: 'answer', label: '確率', unit: '', roundingDigits }] },
        reviewSectionRefs: [`probability-foundations#${sectionId}`],
      },
      evaluation: { type: 'numeric', answers: [{ fieldId: 'answer', expected, roundingDigits }] },
      solution: { steps, explanation, ...(numericErrorHint !== undefined ? { numericErrorHint } : {}) },
    } },
  }
}

function fixedChoiceDefinition(exerciseId, sectionId, prompt, choices, correctIndex, steps, explanation, feedback, table) {
  return {
    lessonId: 'probability-foundations', exerciseId, revision: 1,
    placement: { kind: 'section', sectionId },
    generation: { kind: 'fixed', question: {
      display: {
        prompt,
        ...(table ? { table } : {}),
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
    '5つの同じ大きさの区画がある円盤を2回回します。各回は互いに独立で、毎回1〜5の数字が同じ確率で出るとします。2回の順序を区別した25通りのうち、第1回が1または2、かつ第2回が1〜3になるのは6通りです。その確率を求め、小数第3位を四捨五入して小数第2位まで答えてください。',
    '0.24', 2, ['順序を区別した組は5×5=25通りで、すべて同じ確率です。', '条件に合う組は第1回の2通りと第2回の3通りの組合せで、2×3=6通りです。', '6/25=0.24 です。'],
    'この条件では全25通りが同様に確からしく、そのうち6通りが事象に含まれるため確率は6/25=0.24です。'),
  fixedChoiceDefinition('sample-space-uniform-pick', 'sample-space',
    '公平なコインを10回投げると表が7回でした。表と裏は同じ確率で出て、各回は互いに独立とします。この結果と次の10回について、確率と観測割合の関係を正しく述べたものを選んでください。',
    ['表の確率は0.7に変わりました。10回の結果から確率を求め直すと7÷10になります。', '次の10回は裏が多く出て、合計20回で表がちょうど10回にそろいます。', '表の確率は0.5のままです。観測割合0.7は、有限回の試行でずれた値です。', 'このコインは表が出やすいので、0.5から0.2離れた結果は問題の条件と合いません。'], 2,
    ['各回が独立な公平なコインでは表の確率は0.5です。', '10回の観測割合は7/10=0.7です。有限回ではモデル上の確率とずれることがあります。'],
    '各回が独立で公平なコインでは表の確率は0.5のままです。10回で表が7回出たという0.7は、その試行で観測した割合です。',
    ['7/10はこの10回の観測割合です。試行前に定めた表の確率とは別です。', '前の10回の結果が、独立な次の10回の出方を決めるわけではありません。', '', '有限回の観測割合は確率からずれることがあります。10回だけで硬貨の条件が誤りとは決められません。']),
  fixedNumericDefinition('complement-addition-union', 'complement-addition',
    'あるロットから1個を選ぶとき、Aに当てはまる確率は0.20、Bに当てはまる確率は0.15、両方に当てはまる確率は0.05です。AまたはBに当てはまる確率を、小数第3位を四捨五入して小数第2位まで求めてください。',
    '0.30', 2, ['P(A∪B)=P(A)+P(B)−P(A∩B) です。', '0.20+0.15−0.05=0.30 です。'],
    '「AまたはB」では両方に当てはまる場合が二重に数えられるため、交わりを1回引きます。'),
  fixedChoiceDefinition('complement-addition-disjoint', 'complement-addition',
    'ある工程の製品で、Gを「重さが規格の下限未満」、Hを「重さが規格の上限超え」とします。P(G)=0.03、P(H)=0.02で、1個の製品がGとHの両方に当てはまることはありません。規格外（GまたはH）の確率について、値と理由の両方が正しいものを選んでください。',
    ['0.05。同時に起きない（排反な）ので、確率をそのまま足せる。', '0.0006。両方が規格外の向きなので、確率を掛けて求める。', '0.03。重なりの分として、小さい方の確率0.02を1回分引く。', '0.95。規格外でない確率を、余事象から1を使って求める。'], 0,
    ['GとHは同時に起きないのでP(G∩H)=0です。P(G∪H)=0.03+0.02−0=0.05です。'],
    '1個の製品の重さは1つの値なので、下限未満と上限超えは同時に起きません。重なりがない和集合では確率を足せます。',
    ['', 'この選択肢は「または」を積で計算しています。積は「両方」に当てはまる場合に使います。', '重なりは小さい方の事象ではなく、両方に当てはまる製品の確率です。この問題では重なりがありません。', 'これは規格外でない確率です。求めるのは規格外の確率です。']),
  fixedNumericDefinition('conditional-denominator', 'conditional',
    'ある週の注文100件をすべて確認し、急ぎの注文20件のうち5件が不適合でした。100件から1件を一様に選ぶとき、急ぎの注文だったという条件のもとで不適合である確率を求め、小数第3位を四捨五入して小数第2位まで答えてください。',
    '0.25', 2, ['条件は「急ぎの注文」です。分母は急ぎの20件です。', '5/20=0.25 です。'],
    '条件付き確率 P(不適合｜急ぎ) は、条件に当てはまる20件に標本空間を絞り、その中の不適合5件を数えます。',
    '条件に当てはまる注文の範囲を確認しましょう。', 2),
  fixedChoiceDefinition('conditional-direction', 'conditional',
    'ある週に作った製品40個をすべて検査し、勤務帯と判定を下の表に記録しました。40個から1個を一様に選ぶとき、不適合品だったという条件のもとで夜勤製である確率について、計算と値の両方が正しいものを選んでください。値は小数第3位を四捨五入しています。',
    ['夜勤16個のうちの不適合品5個で、5÷16≒0.31。', '製品全体40個のうちの夜勤の不適合品5個で、5÷40≒0.13。', '製品全体40個のうちの夜勤16個で、16÷40=0.40。', '不適合品8個のうちの夜勤5個で、5÷8≒0.63。'], 3,
    ['条件は「不適合品だった」なので、分母は不適合品8個です。そのうち夜勤で作られた5個を数えます。5÷8=0.625で、四捨五入して0.63です。'],
    '条件を不適合品にすると分母は8個です。5/8を四捨五入した0.63が、P(夜勤｜不適合品)です。夜勤を条件にしたP(不適合品｜夜勤)=5/16≒0.31とは別の確率です。',
    ['この選択肢は夜勤を条件にしたP(不適合品｜夜勤)を求めています。条件の向きを確かめてください。', 'これはP(夜勤∩不適合品)を全体40個で割った無条件の同時確率です。', 'これは条件を使わずにP(夜勤)を求めています。', ''],
    {
      caption: '勤務帯と判定ごとの製品の個数（個）',
      rowHeaderLabel: '勤務帯',
      columnLabels: ['不適合品', '適合品', '合計'],
      rows: [
        { label: '日勤', values: ['3', '21', '24'] },
        { label: '夜勤', values: ['5', '11', '16'] },
        { label: '合計', values: ['8', '32', '40'] },
      ],
    }),
  fixedNumericDefinition('independence-product', 'independence',
    '独立に動作する2段階の検査で、第1段階の不適合確率は0.10、第2段階は0.05です。両方の段階で適合する確率を、余事象を使って求め、小数第4位を四捨五入して小数第3位まで答えてください。',
    '0.855', 3, ['第1段階が適合する確率は1−0.10=0.90、第2段階は1−0.05=0.95です。', '独立なので、両方適合する確率は0.90×0.95=0.855です。'],
    '両方適合することは、2段階がそれぞれ不適合となる事象の余事象がともに起きることです。独立性を使い、余事象の確率を掛け合わせます。'),
  fixedChoiceDefinition('independence-vs-exclusive', 'independence',
    'ある試行の2つの事象JとKは排反で、P(J)=0.3、P(K)=0.2です。JとKは独立かどうかについて、結論と理由の両方が正しいものを選んでください。',
    ['独立である。排反なので、一方の結果が他方に影響しないといえる。', '独立ではない。P(J∩K)=0≠0.3×0.2=0.06なので、独立の条件を満たさない。', '判断できない。排反の情報だけでは、独立の式が使えない。', '独立である。0.3+0.2=0.5が1以下で、和の法則が成り立つ。'], 1,
    ['排反なのでP(J∩K)=0です。独立ならP(J∩K)=P(J)P(K)=0.3×0.2=0.06となるはずですが、一致しません。'],
    '排反は同時に起きない関係、独立は一方を知っても他方の確率が変わらない関係です。正の確率を持つ排反事象は独立ではありません。',
    ['排反ではP(J∩K)=0です。P(J)P(K)=0.06なので、独立の条件と一致しません。', '', '排反の情報でP(J∩K)は分かり、積の条件を確かめられます。', '和の法則が使えることは、独立の条件ではありません。']),
])

export const probabilityFoundationsGeneratorTypes = Object.freeze([
  Object.freeze({ typeId: 'probability-judgment', mode: 'index', minimum: 0, maximum: judgmentCases.length - 1 }),
  Object.freeze({ typeId: 'probability-union-calculation', mode: 'seed', minimum: 1, maximum: 65535 }),
  Object.freeze({ typeId: 'probability-stage-calculation', mode: 'seed', minimum: 1, maximum: 65535 }),
])
