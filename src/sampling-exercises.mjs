// @ts-check

const sectionRefs = Object.freeze({
  error: ['error'],
  design: ['design'],
  both: ['error', 'design'],
})

/** @typedef {{ text: string, misconception?: string, reviewSectionRefs?: string[] }} SamplingChoice */
/** @typedef {{ prompt: string, type: 'choice', choices: SamplingChoice[], answer: number, steps: string[], solution: string, sections: string[], choiceFeedback: Array<{ choiceIndex: number, misconception: string, reviewSectionRefs?: string[] }> }} SamplingChoiceExercise */
/** @typedef {{ prompt: string, table: { caption: string, rowHeaderLabel: string, columnLabels: string[], rows: Array<{ label: string, values: number[] }> }, type: 'numeric', answer: number, fields: Array<{ label: string, unit: string, integer: true }>, sections: string[], steps: string[], solution: string }} SamplingNumericExercise */
/** @typedef {SamplingChoiceExercise | SamplingNumericExercise} SamplingExercise */

/** @param {string} text @param {string} misconception @param {string[]} refs @returns {SamplingChoice} */
function incorrectChoice(text, misconception, refs) {
  return { text, misconception, reviewSectionRefs: refs }
}

/** @param {string} text @returns {SamplingChoice} */
function correctChoice(text) {
  return { text }
}

/** @param {string} prompt @param {SamplingChoice[]} choices @param {number} answer @param {string[]} steps @param {string} solution @param {string[]} reviewRefs @returns {SamplingChoiceExercise} */
function choiceExercise(prompt, choices, answer, steps, solution, reviewRefs) {
  return {
    prompt,
    type: 'choice',
    choices: choices.map(({ text }) => ({ text })),
    answer,
    steps,
    solution,
    sections: reviewRefs,
    choiceFeedback: choices.flatMap((choice, choiceIndex) => choice.misconception
      ? [{ choiceIndex, misconception: choice.misconception, reviewSectionRefs: choice.reviewSectionRefs }]
      : []),
  }
}

/** @param {{ groupNames: string[], groupSizes: number[], totalSampleSize: number, targetGroupIndex: number, unit: string }} input @returns {SamplingNumericExercise} */
function proportionalAllocationExercise({
  groupNames,
  groupSizes,
  totalSampleSize,
  targetGroupIndex,
  unit,
}) {
  const populationSize = groupSizes.reduce((sum, size) => sum + size, 0)
  const allocations = groupSizes.map((size) => totalSampleSize * size / populationSize)
  const targetAllocation = allocations[targetGroupIndex]
  const groupDescription = groupNames.map((name, index) => `${name} ${groupSizes[index]} ${unit}`).join('、')
  const allocationCheck = groupNames.map((name, index) => `${name} ${allocations[index]} ${unit}`).join('、')

  return {
    prompt: `ある工場の対象は、${groupDescription}の合計 ${populationSize} ${unit}です。${groupNames.join('・')}を層とする層別抽出で、合計 ${totalSampleSize} ${unit}を選びます。比例配分を行うとき、${groupNames[targetGroupIndex]}から選ぶ数を求めてください。`,
    table: {
      caption: '層の大きさと比例配分',
      rowHeaderLabel: '層',
      columnLabels: [`層の大きさ (${unit})`],
      rows: groupNames.map((name, index) => ({ label: name, values: [groupSizes[index]] })),
    },
    type: 'numeric',
    answer: targetAllocation,
    fields: [{ label: `${groupNames[targetGroupIndex]}から選ぶ数`, unit, integer: true }],
    sections: sectionRefs.design,
    steps: [
      `母集団の合計は ${groupSizes.join(' + ')} = ${populationSize} ${unit}です。`,
      `${groupNames[targetGroupIndex]}の配分は ${totalSampleSize} × ${groupSizes[targetGroupIndex]} ÷ ${populationSize} = ${targetAllocation} ${unit}です。`,
      `配分を確認すると ${allocationCheck}となり、合計は ${allocations.reduce((sum, count) => sum + count, 0)} ${unit}です。`,
    ],
    solution: `比例配分では、各層の標本数を「標本全体の大きさ × その層の大きさ ÷ 母集団全体の大きさ」で求めます。${groupNames[targetGroupIndex]}から選ぶ数は ${targetAllocation} ${unit}です。`,
  }
}

/** @type {Readonly<Record<string, SamplingExercise>>} */
const inlineCases = Object.freeze({
  'error-cause-classification': choiceExercise(
    'ある包装ラインで、本日のロット（袋1500袋）の内容量を調べます。担当者は乱数で20袋を選び、ロット全体の平均内容量を見積もります。校正で、電子はかりの表示がどの袋でも実際より 0.4 g 小さいことが確認されました。このずれによる誤差として正しいものを選んでください。',
    [
      incorrectChoice('標本変動：どの袋が選ばれたかによって、標本平均が変わったこと', '袋の選び直しによる変化としています。ここで問われているずれは、はかりがどの袋にも同じ向きに表示することから生じています。', sectionRefs.error),
      incorrectChoice('抽出の偏り：選び方によって、一部の袋が選ばれやすかったこと', '選び方による誤差としています。問題では乱数で袋を選び、ずれの原因は測定器にあります。', sectionRefs.error),
      correctChoice('測定誤差のかたより：量る段階で、どの袋も同じ向きに同じだけずれたこと'),
      incorrectChoice('測定誤差のばらつき：量るたびに向きや大きさの違うずれが生じたこと', '測定のたびに散らばる誤差としています。問題で示したのは、どの袋でも同じだけ小さく表示されるずれです。', sectionRefs.error),
    ],
    2,
    [
      '袋は乱数で選んでいるので、この問題文から選び方による偏りは読み取れません。',
      '校正で、測定値が本当の内容量より常に 0.4 g 小さいことが分かっています。',
      '同じ向きに生じる測定段階のずれは、測定誤差のかたよりです。袋数を増やすだけでは解消しません。',
    ],
    '抽出を変えても残る系統的な測定のずれです。校正など測定方法を直す必要があります。',
    sectionRefs.error,
  ),
  'sample-size-and-bias': choiceExercise(
    'ある倉庫には同じ製品が上下2段の棚に置かれています。上段は今週入荷した300個、下段は先週入荷した300個で、2段の平均重量は異なります。倉庫全体の平均を知りたい担当者は、上段だけに番号を付け、その中から乱数で10個を非復元で選びました。測定誤差は無視できます。選び方を変えずに上段から選ぶ数を100個に増やしたとき、正しい説明を選んでください。',
    [
      incorrectChoice('上段だけから選ぶ偏りも、上段内の標本変動も小さくなる', '標本数を増やす効果を偏りにも広げています。下段は抽出枠に含まれず、上段と下段の違いによるずれは残ります。', sectionRefs.error),
      correctChoice('上段だけから選ぶ偏りは残るが、上段内の標本変動の広がりは小さくなる傾向がある'),
      incorrectChoice('偏りは小さくなるが、上段内の標本変動の広がりは変わらない', '偏りと標本変動の効果を逆にしています。上段だけという選び方は変わらず、上段の中で乱数抽出する標本数が増えます。', sectionRefs.error),
      incorrectChoice('偏りも標本変動も変わらない', '上段だけを選ぶ偏りは残りますが、乱数で選ぶ標本数が増えると、上段内の標本変動は小さくなる傾向があります。', sectionRefs.error),
    ],
    1,
    [
      '知りたいのは上下段を合わせた600個ですが、抽出枠は上段の300個だけです。',
      '上段と下段の平均が異なるため、上段だけを使う選び方の偏りは、100個に増やしても残ります。',
      '上段300個から単純無作為・非復元で選ぶ限り、測定誤差がない場合、標本平均の期待値は上段の母平均です。n = 10でもn = 100でも同じで、倉庫全体の母平均とは限りません。',
      '標本数を10個から100個に増やすと、上段内の標本変動による広がりは小さくなる傾向があります。',
    ],
    '標本数の増加は無作為抽出によるばらつきを小さくする傾向があります。抽出枠から除かれた下段を含めるように選び方を直さないと、倉庫全体への偏りは解消しません。',
    sectionRefs.error,
  ),
  'proportional-allocation-inline': proportionalAllocationExercise({
    groupNames: ['ライン1', 'ライン2'],
    groupSizes: [900, 600],
    totalSampleSize: 50,
    targetGroupIndex: 0,
    unit: '個',
  }),
  'systematic-sampling-periodicity': choiceExercise(
    'ある成形機は4つのキャビティで1回に4個を作り、製品はキャビティ1、2、3、4の順にくり返し並びます。本日の800個から、開始を1〜8番のどれかに等確率で決め、8個おきに100個を選ぶ系統抽出を計画しました。キャビティごとに平均寸法は異なります。正しい説明を選んでください。',
    [
      incorrectChoice('標本には4つのキャビティが入るので、標本平均は全体平均から離れにくい', '間隔8は並びの周期4の倍数です。開始点が変わっても、1回の標本に入るキャビティは1種類です。', sectionRefs.design),
      incorrectChoice('標本には1つのキャビティだけが入るため、製品ごとの選ばれる確率が異なり、標本平均に偏りが生じる', '開始は1〜8から等確率で選びます。各製品の包含確率は等しく、開始全体で平均した標本平均に偏りはありません。', sectionRefs.both),
      incorrectChoice('標本には2つのキャビティが入り、標本平均は全体平均から離れにくい', '8個おきは4個周期と一致するため、開始と同じキャビティだけが選ばれます。', sectionRefs.design),
      correctChoice('標本には開始と同じ1つのキャビティだけが入る。開始を等確率で選べば偏りはないが、1回の標本平均は全体平均から大きく離れうる'),
    ],
    3,
    [
      'キャビティは4個ごとにくり返し、抽出間隔8はその周期の倍数です。したがって1回の標本には開始と同じキャビティだけが入ります。',
      '開始は1〜8の各番号から等確率で選ぶため、各製品が選ばれる確率は同じです。開始点全体での標本平均の期待値は母平均に一致します。',
      'キャビティ別の平均寸法が異なるので、1回の標本平均は1つのキャビティに左右され、母平均から離れうります。これはこの周期と間隔が重なる例でのばらつきの問題です。',
    ],
    '系統抽出では、開始点を無作為に選ぶことで各製品の選ばれる確率が等しくても、並びの周期と間隔が重なると、1回の標本が母集団を代表しにくくなることがあります。開始を固定すれば、その偏りも生じえます。',
    sectionRefs.design,
  ),
})

/** @type {Readonly<Record<string, SamplingExercise[]>>} */
const independentCases = Object.freeze({
  'error-cause-identification': [
    choiceExercise(
      'ある工場で本日作ったボルト2000本から、乱数で30本を選んで長さを測りました。独立した精度確認により、この調査では測定誤差を無視できることが分かっています。標本平均は40.03 mm、後日全数を測った母平均は40.00 mmでした。この差の主な原因として正しいものを選んでください。',
      [
        correctChoice('測定誤差を無視できる条件で、どのボルトが選ばれたかによって標本平均が変わったこと（標本変動）'),
        incorrectChoice('抽出の偏り：選び方によって一部のボルトが選ばれやすかったこと', '乱数による抽出と、測定誤差を無視できる条件が示されています。この差は選び方の偏りや測定のずれからではありません。', sectionRefs.error),
        incorrectChoice('測定誤差：ボルトを測る段階で長さが本当の値からずれたこと', '問題では、測定誤差を無視できる精度を独立に確認しています。乱数で選んだ標本平均が母平均と異なるのは標本変動で起こりえます。', sectionRefs.error),
      ],
      0,
      [
        'ボルトは乱数で選び、測定誤差を無視できることも確認しています。',
        '残る原因は、どのボルトが標本に入ったかによる標本変動です。',
        '無作為抽出でも、1回の標本平均が母平均と一致するとは限りません。',
      ],
      '測定誤差を無視できる条件なので、標本平均と母平均の差は、抽出した30本が母集団のどの部分になったかによる標本変動として説明できます。',
      sectionRefs.error,
    ),
    choiceExercise(
      'ある食堂で利用者全体の満足度を知るため、出口にアンケート用紙を置き、自分で記入して箱に入れた人の回答400件を集計しました。この結果について最も注意すべき点として正しいものを選んでください。',
      [
        incorrectChoice('回答が400件と多いので、利用者全体を代表し、偏りの心配はない', '回答数だけでは、誰が回答しやすかったかは分かりません。回答するかどうかを利用者が選んでいます。', sectionRefs.error),
        correctChoice('件数だけでは代表性や精度は保証されず、回答者が自分で答えることによる偏りが残りうる'),
        incorrectChoice('回答を無作為に選んでいないので、標本変動だけが大きくなる', '無作為でない選び方では、回答しやすい利用者が多く含まれる偏りが起こりえます。回答数だけから標本変動の大きさも判断できません。', sectionRefs.error),
      ],
      1,
      [
        '回答者は調査側が無作為に選んだのではなく、利用者が自分で回答するかを決めています。',
        '回答しやすい人の意見が多くなるなど、回答者の選ばれ方による偏りが起こりえます。',
        '件数を増やしても、この偏りが解消するとは限りません。また、件数だけから精度も保証できません。',
      ],
      '自己選択による偏りが考えられます。回答数が多いことだけでは、利用者全体を代表しているか、結果のばらつきが小さいかを判断できません。',
      sectionRefs.error,
    ),
    choiceExercise(
      'ある検査室で同じ基準ゲージを同じマイクロメータで10回測り直しました。校正値を確認したうえで、測定値は24.998〜25.003 mmの範囲に散らばりました。この散らばりの原因として正しいものを選んでください。',
      [
        incorrectChoice('標本変動：10回でどのゲージが選ばれたかによって値が変わった', '測った対象は同じ1個のゲージです。標本に含まれる対象の違いはありません。', sectionRefs.error),
        incorrectChoice('抽出の偏り：選び方の手順によって特定のゲージが選ばれやすかった', '同じゲージを測り直しており、ゲージを選ぶ手順はありません。', sectionRefs.error),
        correctChoice('測定誤差のばらつき：同じものを測っても測るたびに値が散らばった'),
      ],
      2,
      [
        '10回とも同じ基準ゲージを測っているので、測定対象の選び直しによる差ではありません。',
        '同じものを測って値が散らばったため、原因は測る段階にあります。',
        '測るたびに異なる値が出る部分を、測定誤差のばらつきといいます。',
      ],
      '対象を変えずに測り直したときに値が散らばるため、測定誤差のばらつきです。校正のかたよりとは区別します。',
      sectionRefs.error,
    ),
  ],
  'sampling-method-identification': [
    choiceExercise(
      'ある工場の本日の製品1200個は60個ずつ20箱に入っています。担当者は箱に番号を付けて乱数で3箱を選び、選んだ箱の製品をすべて検査しました。この抽出方式として正しいものを選んでください。',
      [
        incorrectChoice('層別抽出', '層別抽出では各層の中から標本を選びます。この事例では、箱を選び、選ばれた箱の中をすべて調べています。', sectionRefs.design),
        correctChoice('集落抽出'),
        incorrectChoice('二段抽出', '二段抽出では、選んだ箱などのまとまりの中から、さらに対象を選びます。この事例では箱の中を全数調べています。', sectionRefs.design),
      ],
      1,
      [
        '母集団を箱というまとまりに分けています。',
        '箱を無作為に選び、選んだ箱の中はすべて調べています。',
        'まとまりを選んでその中を全数調べる手順は、集落抽出です。',
      ],
      '箱が集落、製品が観測単位です。選んだ箱の中を全数調べるため、集落抽出に当たります。',
      sectionRefs.design,
    ),
    choiceExercise(
      'ロット T-05 は本日の生産分24本で、抽出枠にはロットの全24本が含まれ、乱数で4本を選びました。この抽出でロットについて述べる範囲として適切な説明を選んでください。',
      [
        correctChoice('このロットの母平均を見積もる手掛かりになる。別日や工程全体の平均まで述べるには、それらの変動を含む抽出計画が別に必要'),
        incorrectChoice('乱数で選んだので、同じ工程で作る別日や今後の製品も同じ平均だと結論できる', '乱数抽出は、このロット内での選び方を定めています。別日や今後の工程条件を抽出枠に含めていません。', sectionRefs.both),
        incorrectChoice('4本という標本数では、ロットについて何も見積もれず、全数調査だけが使える', '標本からロットの値を見積もることはできますが、1回の標本には標本変動があります。標本数だけで一般化可能性が決まるわけではありません。', sectionRefs.both),
      ],
      0,
      [
        '標本を乱数で選び、ロットの全製品を抽出枠に含めています。',
        'そのため、この抽出はロット T-05 の値を見積もる根拠になりますが、4本の標本平均には標本変動が残ります。',
        '別日や工程全体を対象にするには、その期間や条件を含む母集団を定義し、それに合った抽出が必要です。',
      ],
      '標本から一般化できる範囲は、何を母集団と定め、どこから抽出したかで決まります。T-05の抽出枠は当日のロットなので、別日や工程全体への一般化を自動では支えません。',
      sectionRefs.both,
    ),
    choiceExercise(
      'ある包装機は2つのヘッドが交互に袋を詰め、ヘッドごとに平均内容量が異なります。本日の600袋から開始を1〜10番のどれかに等確率で決め、10袋おきに60袋を選びます。この系統抽出について正しい説明を選んでください。',
      [
        correctChoice('1回の標本には開始と同じヘッドの袋だけが入る。開始を等確率にすれば偏りはないが、この周期と間隔では標本平均が母平均から大きく離れうる'),
        incorrectChoice('袋ごとに選ばれる確率が異なるので、必ず標本平均に偏りが生じる', '開始を1〜10から等確率で決めるため、各袋が選ばれる確率は同じです。この例の問題は1回の標本のばらつきです。', sectionRefs.both),
        incorrectChoice('両方のヘッドから交互に袋が入るため、標本平均は母平均に近くなる', '間隔10はヘッドの周期2の倍数です。1回の標本には一方のヘッドだけの袋が入ります。', sectionRefs.design),
      ],
      0,
      [
        'ヘッドは2袋周期で並び、抽出間隔10はその周期の倍数です。開始と同じヘッドだけが標本に入ります。',
        '開始点を等確率に選ぶので、開始点全体での期待値には偏りがありません。',
        'ただしヘッドごとの平均が異なるので、個別の標本平均は一方のヘッドに近づき、全体平均から離れうります。',
      ],
      'この周期と間隔が重なる例では、偏りと1回の標本のばらつきを区別します。開始を固定して同じヘッドを選び続ければ、偏りも生じえます。',
      sectionRefs.both,
    ),
  ],
  'proportional-allocation': [
    proportionalAllocationExercise({
      groupNames: ['ライン1', 'ライン2'],
      groupSizes: [800, 1200],
      totalSampleSize: 40,
      targetGroupIndex: 0,
      unit: '個',
    }),
    proportionalAllocationExercise({
      groupNames: ['A棟', 'B棟', 'C棟'],
      groupSizes: [450, 750, 300],
      totalSampleSize: 30,
      targetGroupIndex: 1,
      unit: '個',
    }),
    proportionalAllocationExercise({
      groupNames: ['昼勤', '夜勤'],
      groupSizes: [1400, 600],
      totalSampleSize: 50,
      targetGroupIndex: 0,
      unit: '袋',
    }),
  ],
})

export const samplingInlineExerciseIds = Object.freeze(Object.keys(inlineCases))

export const samplingIndependentCategories = Object.freeze([
  { id: 'error-cause', title: '誤差の原因', exerciseIds: Object.freeze(['sampling-error-causes']), typeId: 'error-cause-identification' },
  { id: 'sampling-method', title: '抽出方式', exerciseIds: Object.freeze(['sampling-methods']), typeId: 'sampling-method-identification' },
  { id: 'proportional-allocation', title: '比例配分', exerciseIds: Object.freeze(['sampling-proportional-allocation']), typeId: 'proportional-allocation' },
])

/** @param {string} typeId @param {number} index @returns {SamplingExercise} */
export function generateSamplingInlineExercise(typeId, index) {
  if (!Number.isSafeInteger(index) || index !== 0 || !inlineCases[typeId]) {
    throw new RangeError(`Unknown sampling inline exercise: ${typeId} at ${index}`)
  }
  return structuredClone(inlineCases[typeId])
}

/** @param {string} typeId @param {number} index @returns {SamplingExercise} */
export function generateSamplingIndependentExercise(typeId, index) {
  if (!Number.isSafeInteger(index) || index < 0) {
    throw new RangeError('Exercise index must be a non-negative safe integer')
  }

  if (independentCases[typeId]?.[index]) {
    return structuredClone(independentCases[typeId][index])
  }

  throw new RangeError(`Unknown sampling independent exercise: ${typeId} at ${index}`)
}
