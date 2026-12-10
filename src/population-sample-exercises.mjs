// @ts-nocheck
const inlineExercises = {
  'identify-population': {
    sections: ['population'],
    prompt: 'ある飲料工場で、本日生産したロット M-12（ボトル800本）から30本を取り出し、内容量を測りました。目的は「ロット M-12 を出荷してよいかを判断すること」です。この目的に対する母集団として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '取り出して内容量を測った30本のボトル' },
      { text: '本日生産したロット M-12 の800本のボトル' },
      { text: 'この工場で今後生産されるボトルすべて' },
      { text: '測った30本の内容量の測定値30個' },
    ],
    answer: 1,
    steps: [
      '目的の文から、判断の対象がロット M-12 だと読み取ります。',
      '観測単位はボトル1本なので、母集団はロット M-12 に含まれるボトルの集まりです。',
      'したがって母集団はロット M-12 の800本です。取り出した30本は標本です。',
    ],
    solution: '母集団は知りたいことの対象全体です。ロット M-12 を出荷するか判断する目的では、同じロットの800本が母集団になります。',
    choiceFeedback: [
      { choiceIndex: 0, misconception: 'この選択肢は、実際に調べた部分を母集団としています。30本は母集団から取り出した標本です。', sections: ['population', 'sample-unit'] },
      { choiceIndex: 2, misconception: 'この選択肢は、工程が今後作る製品を母集団としています。目的はロット M-12 の出荷判断なので、対象はそのロットです。', sections: ['population'] },
      { choiceIndex: 3, misconception: 'この選択肢は、測定値の集まりを母集団としています。この例の母集団は、測定した値ではなく、知りたい対象であるボトルです。', reviewSectionRefs: ['population-sample#population', 'data-types#observation-unit'] },
    ],
  },
  'identify-sampling-unit': {
    sections: ['sample-unit'],
    prompt: 'ある部品のロットは、1箱に25個ずつ入った40箱（合計1000個）でできています。担当者は40箱から5箱を選び、選んだ5箱に入っている部品を1個ずつすべて測定しました。測定値は部品1個につき1つ記録します。抽出単位と、測定した部品の個数の組として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '抽出単位は部品1個で、測定した部品は125個' },
      { text: '抽出単位は箱1つで、測定した部品は5個' },
      { text: '抽出単位は箱1つで、測定した部品は125個' },
      { text: '抽出単位は部品1個で、測定した部品は5個' },
    ],
    answer: 2,
    steps: [
      '選ぶ操作は40箱から5箱を選ぶことなので、抽出単位は箱1つです。',
      '選んだ箱の部品はすべて測るので、測定した部品は5 × 25 = 125個です。',
      '測定値は部品1個につき1つなので、観測単位は部品1個です。',
    ],
    solution: '抽出単位は1回ごとに取り出す単位です。箱を選び、その中の部品を測る場合、抽出単位は箱、観測単位は部品になります。',
    choiceFeedback: [
      { choiceIndex: 0, misconception: 'この選択肢は、記録する単位（部品）を抽出単位としています。選ぶ操作は箱ごとに行っています。', sections: ['sample-unit'] },
      { choiceIndex: 1, misconception: 'この選択肢は、選んだ箱の数を測定した部品の個数としています。各箱には25個の部品が入っています。', sections: ['sample-unit'] },
      { choiceIndex: 3, misconception: 'この選択肢は、抽出単位と測定した部品の個数を両方取り違えています。選ぶ単位は箱で、測る個数は箱数と箱内の部品数から求めます。', sections: ['sample-unit'] },
    ],
  },
  'sample-mean': {
    sections: ['parameter-statistic', 'sample-unit'],
    prompt: '抵抗器6個のロットがあり、説明のために6個すべての抵抗値を測りました。このロットから、表の番号 R-1、R-2、R-3 の3個を標本として取り出したとします。この標本の標本平均 x̄ を求めてください。',
    table: {
      caption: 'ロットの抵抗器6個の抵抗値',
      rowHeaderLabel: '番号',
      columnLabels: ['R-1', 'R-2', 'R-3', 'R-4', 'R-5', 'R-6'],
      rows: [{ label: '抵抗値 (Ω)', values: [104, 98, 101, 97, 100, 100] }],
    },
    type: 'numeric',
    answer: 101,
    fields: [{ label: '標本平均 x̄', unit: 'Ω', integer: true }],
    steps: [
      '標本に入るのは R-1、R-2、R-3 の3個なので、標本の大きさは n = 3 です。',
      '標本平均は (104 + 98 + 101) Ω ÷ 3 = 303 Ω ÷ 3 = 101 Ω です。',
      '参考に、6個全部の平均（母平均）は 600 Ω ÷ 6 = 100 Ω です。',
    ],
    solution: '標本統計量を求めるときは、標本に入った観測単位だけを使います。ロット全体の6個を使うと母平均を計算することになります。',
  },
  'parameter-or-statistic': {
    sections: ['parameter-statistic'],
    prompt: '袋詰め製品のロットについて、説明のために全数を量ると、1袋あたりの内容量の平均は 50.0 g でした。別の日に担当者がこのロットから4袋を取り出して量ると、4袋の平均は 50.3 g でした。この2つの値について、正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '50.0 g は標本統計量で4袋により変わりうる、50.3 g は母数で変わらない' },
      { text: '50.0 g も 50.3 g も母数で、どちらも取り出す4袋によらず変わらない' },
      { text: '50.0 g は母数で4袋によらず変わらず、50.3 g は標本統計量で変わりうる' },
      { text: '50.0 g も 50.3 g も標本統計量で、どちらも取り出す4袋により変わりうる' },
    ],
    answer: 2,
    steps: [
      '50.0 g はロットの全数から決まる値なので、母数（母平均）です。',
      '50.3 g は取り出した4袋から計算した値なので、標本統計量（標本平均）です。',
      '標本平均は別の袋を取り出すと変わることがありますが、必ず変わるとは限りません。',
    ],
    solution: '母数は母集団全体から決まります。標本統計量は標本の測定値から計算するので、標本を選び直すと変わりうります。',
    choiceFeedback: [
      { choiceIndex: 0, misconception: 'この選択肢は母数と標本統計量を逆にしています。50.0 g はロット全数から決まり、50.3 g は4袋から計算しています。', sections: ['parameter-statistic'] },
      { choiceIndex: 1, misconception: 'この選択肢は、4袋から計算した50.3 gも母数としています。50.3 gは標本の測定値から計算した標本統計量です。', sections: ['parameter-statistic'] },
      { choiceIndex: 3, misconception: 'この選択肢は、ロット全数から決まる50.0 gも標本統計量としています。ロットが同じなら母平均は変わりません。', sections: ['parameter-statistic'] },
    ],
  },
  'choose-estimation-target': {
    sections: ['estimation-target'],
    prompt: 'ある成形機で本日作ったロット K-03（キャップ400個）から10個を取り出し、重さを量りました。品質担当者は「ロット K-03 の平均重量」を知りたいと考えています。設備担当者は「この成形機が同じ条件で作るキャップの平均重量」を知りたいと考えています。設備担当者にとっての母集団と推定対象の組として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '母集団：取り出した10個／推定対象：10個の平均重量' },
      { text: '母集団：ロット K-03 の400個／推定対象：ロット K-03 の平均重量' },
      { text: '母集団：同じ条件で成形機が作るキャップ全体／推定対象：取り出した10個の平均重量' },
      { text: '母集団：同じ条件で成形機が作るキャップ全体／推定対象：その全体の平均重量' },
    ],
    answer: 3,
    steps: [
      '設備担当者が知りたいのは、同じ条件で成形機が作るキャップです。',
      '母集団は同じ条件で成形機が作るキャップ全体、推定対象はその平均重量（母数）です。',
      '取り出した10個の平均重量は、推定対象を見積もるための標本統計量です。',
    ],
    solution: '推定対象は「どの母集団の、どの値か」まで決めます。同じ10個の測定値でも、担当者が知りたい値によって母集団と推定対象は異なります。',
    choiceFeedback: [
      { choiceIndex: 0, misconception: 'この選択肢は標本を母集団、標本統計量を推定対象としています。10個は標本で、知りたいのは成形機の製品全体の平均です。', sections: ['sample-unit', 'estimation-target'] },
      { choiceIndex: 1, misconception: 'この選択肢は品質担当者の母集団と推定対象です。設備担当者は同じ条件で成形機が作る製品全体を対象にしています。', sections: ['estimation-target'] },
      { choiceIndex: 2, misconception: 'この選択肢は母集団を正しく定めていますが、推定対象を標本統計量にしています。推定対象は母集団全体の平均重量です。', sections: ['parameter-statistic', 'estimation-target'] },
    ],
  },
}

const independentCases = [
  {
    sections: ['parameter-statistic'],
    prompt: 'ある病院の売店で、今月入荷したおにぎり2000個から20個を選んで重さを量りました。目的は「今月入荷分の平均重量を知ること」です。この状況での推定対象として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '選んだ20個のおにぎりの平均重量', misconception: 'この選択肢は標本統計量を推定対象としています。20個の平均は計算できる値で、見積もりたいのは今月入荷分全体の値です。', sections: ['parameter-statistic'] },
      { text: '今月入荷した2000個のおにぎりの平均重量' },
      { text: '今後入荷するおにぎり全体の平均重量', misconception: 'この選択肢は今後の入荷分まで母集団に含めています。目的は今月入荷分なので、対象は今月の2000個です。', sections: ['population', 'estimation-target'] },
    ],
    answer: 1,
    steps: [
      '目的の文の対象は今月入荷分なので、母集団は今月入荷した2000個です。',
      '見積もりたい値は母集団の平均重量（母数）です。',
      '20個の平均は標本統計量で、推定対象を見積もる材料です。',
    ],
    solution: '推定対象は、標本から見積もりたい母集団の値です。この例では今月入荷した2000個全体の平均重量で、20個の平均重量はその推定に使う標本統計量です。',
  },
  {
    sections: ['sample-unit'],
    prompt: 'ある配送センターでは、出荷する段ボール箱を1日に600箱扱います。担当者は600箱から12箱を選び、選んだ箱に入っている商品をすべて検品しました。抽出単位として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '検品した商品1点', misconception: 'この選択肢は記録の単位（商品）を抽出単位としています。選ぶ操作は600箱から12箱を選ぶことです。', sections: ['sample-unit'] },
      { text: '1日に扱う600箱すべて', misconception: 'この選択肢は母集団を抽出単位としています。抽出単位は1回ごとに選ぶ単位で、ここでは箱1つです。', sections: ['population', 'sample-unit'] },
      { text: '段ボール箱1つ' },
    ],
    answer: 2,
    steps: [
      '選ぶ操作は600箱から12箱を選ぶことです。',
      '1回ごとに選んでいるのは箱なので、抽出単位は段ボール箱1つです。',
      '検品の記録は商品ごとに作るので、観測単位は商品1点です。',
    ],
    solution: '抽出単位は標本を取り出すとき1回ごとに選ぶものです。12回に分けて選ぶのは段ボール箱なので、抽出単位は段ボール箱1つです。',
  },
  {
    sections: ['sample-unit', 'parameter-statistic'],
    prompt: 'ある製造ラインでは、本日作ったロット（ねじ5000本）のねじを全数、自動測定機で長さを測りました。測定誤差は考えない設定です。このロットの平均長さについて、正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '全数を測ったので、ロットの平均長さは計算で求めた値そのものである' },
      { text: '全数を測っても、ロットの平均長さは標本統計量のままである', misconception: 'この選択肢は全数調査で求めた値を標本統計量としています。母集団の全数を測ったため、求めた平均はロットの母数です。', sections: ['sample-unit', 'parameter-statistic'] },
      { text: '全数を測っても、ロットの平均長さは測るたびに変わりうる', misconception: 'この選択肢は母数が標本のように変わるとしています。測定誤差を考えない設定では、同じロットの全数平均は1つに決まります。', sections: ['parameter-statistic'] },
    ],
    answer: 0,
    steps: [
      '母集団は本日のロットのねじ5000本で、その全数を測っています。',
      '測定誤差を考えない設定なので、全数の平均は母集団について決まる母数です。',
      '標本調査ではないため、標本から母数を見積もる必要はありません。',
    ],
    solution: '測定誤差を考えずロットの全数を測ったので、計算した平均は本日のロットの母数です。標本から計算した標本統計量とは区別します。',
  },
  {
    sections: ['population', 'sample-unit'],
    prompt: 'ある工場で、今週作った塗装パネル300枚の塗膜の厚さを知るために、300枚から15枚を選んで測りました。この状況での母集団と標本の組として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '母集団：選んだ15枚／標本：今週作った300枚', misconception: 'この選択肢は母集団と標本を逆にしています。知りたいのは今週作った300枚で、実際に測ったのが15枚です。', sections: ['population', 'sample-unit'] },
      { text: '母集団：今週作った300枚／標本：選んだ15枚' },
      { text: '母集団：15枚の厚さの測定値／標本：選んだ15枚', misconception: 'この選択肢は測定値の集まりを母集団としています。この例の母集団は対象である今週作ったパネル300枚です。', sections: ['population'] },
    ],
    answer: 1,
    steps: [
      '知りたい対象は今週作った塗装パネル300枚なので、母集団は300枚です。',
      '実際に選んで測ったのは15枚なので、標本は15枚、標本の大きさは n = 15 です。',
    ],
    solution: '母集団は知りたい対象全体、標本は実際に取り出して調べた部分です。今週作った300枚のうち選んだ15枚を測ったので、正しい組は「母集団300枚、標本15枚」です。',
  },
  {
    sections: ['parameter-statistic'],
    prompt: 'ある食品工場で、本日のロット（菓子袋1200袋）の内容量を全数量ると平均は 80.0 g でした。担当者が別に8袋を取り出して量ると平均は 80.4 g でした。2つの値の組として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '80.0 g は標本統計量、80.4 g は母数', misconception: 'この選択肢は母数と標本統計量を逆にしています。80.0 gはロット全数から決まる値です。', sections: ['parameter-statistic'] },
      { text: '80.0 g も 80.4 g も母数', misconception: 'この選択肢は8袋から計算した値も母数としています。80.4 gは標本から計算した標本統計量です。', sections: ['parameter-statistic'] },
      { text: '80.0 g は母数、80.4 g は標本統計量' },
    ],
    answer: 2,
    steps: [
      '80.0 g はロット1200袋の全数から決まる値なので、母数です。',
      '80.4 g は取り出した8袋から計算した値なので、標本統計量です。',
      '別の8袋なら標本平均は変わりえますが、同じロットの母平均は変わりません。',
    ],
    solution: '母集団全体から決まる80.0 gは母数、標本の8袋から計算した80.4 gは標本統計量です。標本を選び直すと標本平均は変わりえますが、同じロットの母平均は決まっています。',
  },
  {
    sections: ['population', 'estimation-target'],
    prompt: 'ある射出成形機で本日作ったロット（部品500個）から20個を取り出して寸法を測りました。品質担当者は「本日のロットの平均寸法」を、技術担当者は「この成形機が同じ条件で作る部品全体の平均寸法」を知りたいと考えています。2人の母集団と推定対象の組として正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '品質担当者：本日のロット500個とその平均寸法／技術担当者：同じ条件で成形機が作る部品全体とその平均寸法' },
      { text: '品質担当者：同じ条件で成形機が作る部品全体とその平均寸法／技術担当者：本日のロット500個とその平均寸法', misconception: 'この選択肢は2人の目的を逆に結び付けています。本日のロットを知りたい品質担当者と、工程全体を知りたい技術担当者で対象が異なります。', sections: ['population', 'estimation-target'] },
      { text: '品質担当者：取り出した20個とその平均寸法／技術担当者：同じ条件で成形機が作る部品全体とその平均寸法', misconception: 'この選択肢は品質担当者の母集団を標本にしています。取り出した20個は、本日のロット500個を知るために調べた標本です。', sections: ['sample-unit', 'estimation-target'] },
      { text: '品質担当者：本日のロット500個とその平均寸法／技術担当者：本日のロット500個とその平均寸法', misconception: 'この選択肢は技術担当者の対象を観測元のロットに限っています。技術担当者が知りたいのは、同じ条件で成形機が作る部品全体です。', sections: ['population', 'estimation-target'] },
    ],
    answer: 0,
    steps: [
      '品質担当者が知りたいのは本日のロットなので、母集団はその500個、推定対象はロットの平均寸法です。',
      '技術担当者が知りたいのは同じ条件で成形機が作る部品全体なので、推定対象は工程全体の平均寸法です。',
      '同じ20個の測定値でも、目的によって母集団と推定対象が変わります。',
    ],
    solution: '目的ごとに母集団と推定対象を決めます。品質担当者は本日のロット500個の平均寸法、技術担当者は同じ条件で成形機が作る部品全体の平均寸法を知りたいと考えています。',
  },
]

export const populationSampleExerciseIds = Object.freeze([
  ...Object.keys(inlineExercises),
  'role-identification',
])

export function generatePopulationSampleExercise(typeId, index) {
  if (!Number.isSafeInteger(index) || index < 0) throw new RangeError('Exercise index must be a non-negative safe integer')
  if (typeId === 'role-identification' && index < independentCases.length) {
    const exercise = independentCases[index]
    return structuredClone({
      ...exercise,
      reviewSectionRefs: exercise.sections,
      choices: exercise.choices.map(({ text }) => ({ text })),
      choiceFeedback: exercise.choices.flatMap((choice, choiceIndex) => choice.misconception
        ? [{ choiceIndex, misconception: choice.misconception, sections: choice.sections }]
        : []),
    })
  }
  const exercise = inlineExercises[typeId]
  if (exercise && index === 0) return structuredClone(exercise)
  throw new RangeError(`Unknown population-sample exercise: ${typeId} at ${index}`)
}
