// 数え方の基本の演習。入力から表示・採点・解説を決定的に作る。
import { combinationCount, factorial, permutationCount } from './math-counting.mjs'

/** @typedef {{
 * sections: string[], prompt: string, type: 'numeric' | 'choice', answer: number,
 * fields?: { label: string, unit: string, integer: boolean }[],
 * choices?: { text: string, correct?: boolean, misconception?: string, sections?: string[] }[],
 * choiceFeedback?: { choiceIndex: number, misconception: string, sections: string[] | undefined }[],
 * steps: string[], solution: string,
 * }} RawExercise
 */

/** @type {Record<string, RawExercise[]>} */
const inlineExercises = {
  'product-rule': [{
    sections: ['product-rule'],
    prompt: '部品 4 個（<code>Q-01</code>〜<code>Q-04</code>）を検査し、それぞれに A・B・C の等級を付けます。どの部品にもどの等級も付き、同じ等級をくり返し付けられます。部品番号順に並べた記録は何通りですか。',
    type: 'numeric', fields: [{ label: '記録の並び', unit: '通り', integer: true }], answer: 81,
    steps: ['部品1個の等級を決めることを1段階とすると、段階は4つです。', '前の部品の等級が何であっても、次の部品には A・B・C の3通りがあります。', '積の法則で 3 × 3 × 3 × 3 ＝ 3⁴ ＝ 81 通りです。'],
    solution: '各段階の選び方が3通りずつなので、全体は3の4乗です。',
  }],
  'permutation-calculation': [{
    sections: ['permutation', 'choosing-method'],
    prompt: '機械 7 台（<code>M1</code>〜<code>M7</code>）から3台を選び、月曜・火曜・水曜に1台ずつ点検します。同じ機械を2日以上点検しません。点検する機械と曜日の決め方は何通りですか。',
    type: 'numeric', fields: [{ label: '決め方', unit: '通り', integer: true }], answer: 210,
    steps: ['曜日ごとに選ぶ機械が異なり、同じ機械をくり返し選べないので順列です。', '7P3 ＝ 7 × 6 × 5 ＝ 210 通りです。'],
    solution: '曜日は区別され、選ぶたびに残りの機械が1台減ります。',
  }],
  'permutation-zero': [{
    sections: ['permutation'],
    prompt: '異なる6個の部品から0個を取り出して並べる順列の数 6P0 について、値と理由の両方が正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '0通り。並べる部品がないので、並べ方は存在しない。', misconception: '選ぶ段階がない場合に、結果として何を数えるかを本文で確かめてください。', sections: ['permutation'] },
      { text: '6通り。最初に並べる部品を6個から選ぶ。', misconception: 'これは1個を並べる6P1の数です。0個を並べるときに最初の部品を選ぶ段階があるかを確かめてください。', sections: ['permutation'] },
      { text: '1通り。6! ÷ 6! ＝ 1 で、何も並べない並べ方が1つある。', correct: true },
      { text: '定まらない。式に0!が現れ、0までの積は計算できない。', misconception: '6P0 の式にどの階乗が現れるかを確認してください。0!の意味は本文の説明を参照できます。', sections: ['permutation'] },
    ],
    answer: 2,
    steps: ['6P0 ＝ 6! ÷ 6! ＝ 1 です。', '意味の上でも「何も並べない」という並べ方が1通りあります。', '0! ＝ 1 は、0項の積を1とする空積の考えと整合します。'],
    solution: 'r＝0では、選ぶ段階がないため1通りです。',
  }],
  'combination-calculation': [{
    sections: ['combination', 'choosing-method'],
    prompt: 'ロットから取り出した試料9個（<code>S-1</code>〜<code>S-9</code>）のうち3個を同時に耐久試験します。試験機の中の置き方は区別しません。試験する3個の選び方は何通りですか。',
    type: 'numeric', fields: [{ label: '選び方', unit: '通り', integer: true }], answer: 84,
    steps: ['3個を同時に試験し置き方を区別しないので、順序を区別しない選び方です。', '順序を区別すると9P3 ＝ 9 × 8 × 7 ＝ 504通りです。', '各組は3! ＝ 6通りずつ数えられるので、9C3 ＝ 504 ÷ 6 ＝ 84通りです。'],
    solution: '組合せは、順列を同じ組にまとめたときの数です。',
  }],
  'choosing-method-repetition': [{
    sections: ['choosing-method'],
    prompt: '検査員3人（甲・乙・丙）が測定器6台（<code>G1</code>〜<code>G6</code>）から使う測定器を1台ずつ選びます。同じ測定器を複数人が使ってもかまいません。決め方の数として手順と数の両方が正しいものを選んでください。',
    type: 'choice',
    choices: [
      { text: '異なる測定器を順に選ぶ順列で、6P3 ＝ 120通り。', misconception: 'この選択肢は、同じ測定器を複数人が使えないとして数えています。', sections: ['choosing-method'] },
      { text: '3人がそれぞれ6台から選ぶ積の法則で、6³ ＝ 216通り。', correct: true },
      { text: '6台から使う3台を選ぶ組合せで、6C3 ＝ 20通り。', misconception: 'この数え方は、だれがどれを使うかを区別せず、同じ台も選べないとしています。', sections: ['choosing-method', 'combination'] },
      { text: '6台がそれぞれ3人から使う人を選ぶ積の法則で、3⁶ ＝ 729通り。', misconception: '測定器ごとに担当者を1人決める数え方では、使われない測定器がない結果だけを数え、1人が複数台を使う場合や使う台がない人がいる場合も含みます。同じ台を複数人が選ぶ結果は表せません。選ぶ人を段階とする場合と比べてください。', sections: ['product-rule', 'choosing-method'] },
    ],
    answer: 1,
    steps: ['甲・乙・丙は区別され、同じ測定器を複数人が使えるので、3段階とも6通りです。', '積の法則で6 × 6 × 6 ＝ 216通りです。'],
    solution: '順序（だれが使うか）を区別し、同じ測定器をくり返し選べる場合は各段階の選択肢数を掛けます。',
  }],
  'choosing-method-too-many': [{
    sections: ['choosing-method'],
    prompt: 'ある日の不適合品は4個（<code>D-1</code>〜<code>D-4</code>）でした。原因調査のため異なる6個を選ぶ組合せ 4C6 について、正しい説明を選んでください。',
    type: 'choice',
    choices: [
      { text: '15通り。選べない2個分を考え、4C6 は6C4 と同じになる。', misconception: '組合せの対称性は母数 n を固定した nCr ＝ nC(n−r) です。n と r を入れ替える公式ではありません。母数と選ぶ数を分けて考えてください。', sections: ['combination', 'choosing-method'] },
      { text: '1通り。4個を全部選べば、選べる限り選んだ組ができる。', misconception: '4個を選ぶ4C4と、異なる6個を選ぶ問題は別です。', sections: ['choosing-method'] },
      { text: '定まらない。式の（4−6）!が計算できず、通りの数も存在しない。', misconception: '式が使えないときは場面に戻り、条件を満たす選び方があるかを考えます。', sections: ['choosing-method'] },
      { text: '0通り。4個から異なる6個は選べず、式の（4−6）!は使えない。', correct: true },
    ],
    answer: 3,
    steps: ['選ぶ数6が、選べる数4より大きいので、条件を満たす組はありません。', 'したがって4C6に相当する選び方は0通りです。', '負の階乗を含む公式は使わず、式に入れる前に r≦n を確かめます。'],
    solution: '異なるものから選ぶ場合、r>nなら選び方は0通りです。',
  }],
}

/** @type {{ prompt: string, choices: NonNullable<RawExercise['choices']>, answer: number, steps: string[] }[]} */
const decisionCases = [
  {
    prompt: '品質会議の出席者8人から、議長・書記・記録確認の3役を1人ずつ選びます。1人が2役以上を兼ねることはしません。役割の決め方として手順と数の両方が正しいものを選んでください。',
    choices: [
      { text: '8人それぞれに3つの役のどれかを割り当て、3⁸ ＝ 6561通り。', misconception: '8人の一人ひとりに役を割り当てています。選ばれない人がいることを踏まえ、何を1段階とするか考えてください。', sections: ['product-rule', 'choosing-method'] },
      { text: '8人から3人を順序を区別せず選ぶ組合せで、8C3 ＝ 56通り。', misconception: 'だれがどの役かを区別していません。3つの役が別々に扱われるかを確かめてください。', sections: ['combination', 'choosing-method'] },
      { text: '8人から3人を順序を区別して選び、同じ人をくり返せる積の法則で8³ ＝ 512通り。', misconception: '同じ人を2役以上に選べるとして数えています。兼任できるかを確かめてください。', sections: ['permutation', 'choosing-method'] },
      { text: '8人から3人を順序を区別して選ぶ順列で、8P3 ＝ 336通り。', correct: true },
    ],
    answer: 3,
    steps: ['議長・書記・記録確認は別の役なので、だれがどの役かを区別します。', '兼任しないので、同じ人をくり返し選べません。', '8P3 ＝ 8 × 7 × 6 ＝ 336通りです。'],
  },
  {
    prompt: '品質会議の出席者8人から、役割が同じ改善委員を3人選びます。選ぶ順番は区別しません。選び方として手順と数の両方が正しいものを選んでください。',
    choices: [
      { text: '8人それぞれに3つの役のどれかを割り当て、3⁸ ＝ 6561通り。', misconception: '選ばれない人もいるため、全員に役を割り当てる数え方にはなりません。何を1段階とするか確かめてください。', sections: ['product-rule', 'choosing-method'] },
      { text: '8人から3人を順序を区別せず選ぶ組合せで、8C3 ＝ 56通り。', correct: true },
      { text: '8人から3人を順序を区別して選び、同じ人をくり返せる積の法則で8³ ＝ 512通り。', misconception: '選ぶ順番を区別し、同じ人を何度も選べるとして数えています。', sections: ['combination', 'choosing-method'] },
      { text: '8人から3人を順序を区別して選ぶ順列で、8P3 ＝ 336通り。', misconception: 'この数え方は選んだ3人の順番を区別します。役割に違いがあるかを確認してください。', sections: ['combination', 'choosing-method'] },
    ],
    answer: 1,
    steps: ['委員の役割は同じで、順番も区別しません。', '同じ人を2回選ばないので、順列を3!で割ります。', '8C3 ＝ 8P3 ÷ 3! ＝ 336 ÷ 6 ＝ 56通りです。'],
  },
  {
    prompt: '品質会議の出席者8人から、月曜・火曜・水曜の朝点検の当番を1日1人ずつ決めます。同じ人が複数の日の当番になってもかまいません。決め方として手順と数の両方が正しいものを選んでください。',
    choices: [
      { text: '8人それぞれに3つの曜日のどれかを割り当て、3⁸ ＝ 6561通り。', misconception: '選ばれない人もいるため、全員に曜日を割り当てる数え方にはなりません。', sections: ['product-rule', 'choosing-method'] },
      { text: '8人から3人を順序を区別せず選ぶ組合せで、8C3 ＝ 56通り。', misconception: '曜日の違いを区別せず、同じ人も選べないとして数えています。', sections: ['choosing-method'] },
      { text: '8人から3人を順序を区別して選び、同じ人をくり返せる積の法則で8³ ＝ 512通り。', correct: true },
      { text: '8人から3人を順序を区別して選ぶ順列で、8P3 ＝ 336通り。', misconception: 'この選択肢は同じ人を複数日に選べないとしています。', sections: ['product-rule', 'choosing-method'] },
    ],
    answer: 2,
    steps: ['月・火・水は区別されるので、どの曜日の当番かを区別します。', '同じ人が複数日を担当できるので、各曜日で8通りです。', '積の法則で8 × 8 × 8 ＝ 8³ ＝ 512通りです。'],
  },
  {
    prompt: '容器のふたの色を4色から、ラベルの書体を3種類から、それぞれ1つずつ選んで包装の仕様を決めます。どの色と書体の組合せも作れます。仕様の決め方として手順と数の両方が正しいものを選んでください。',
    choices: [
      { text: '色と書体の7個から2個を選ぶ組合せで、7C2 ＝ 21通り。', misconception: '色と書体を区別せず7個から2個選ぶため、色を2つ選ぶ組も含まれてしまいます。', sections: ['product-rule', 'choosing-method'] },
      { text: '色4通りのそれぞれに書体3通りがある積の法則で、4 × 3 ＝ 12通り。', correct: true },
      { text: '色と書体の7個から2個を順に選ぶ順列で、7P2 ＝ 42通り。', misconception: '色と書体を同じ種類の候補として扱っています。段階ごとに選べるものを確認してください。', sections: ['product-rule', 'choosing-method'] },
      { text: '色と書体の7個から2個をくり返しを許して選び、7² ＝ 49通り。', misconception: '各段階で7個のどれでも選べるとして数えています。段階ごとの選択肢が違うことを確かめてください。', sections: ['product-rule'] },
    ],
    answer: 1,
    steps: ['仕様は「色を1つ」「書体を1つ」の2段階です。', 'どの色を選んでも書体は3通りあります。', '積の法則で4 × 3 ＝ 12通りです。'],
  },
]

/** @param {'permutation' | 'combination'} kind @param {number} n @param {number} r @returns {RawExercise} */
function makeCalculationCandidate(kind, n, r) {
  if (kind === 'permutation') {
    const factors = Array.from({ length: r }, (_, index) => n - index)
    return {
      sections: ['permutation', 'choosing-method'],
      prompt: `異なる${n}個の治具から${r}個を選び、作業台の位置に左から順に1個ずつ置きます。同じ治具は1か所にしか置けません。置き方は何通りですか。`,
      type: 'numeric', fields: [{ label: '置き方', unit: '通り', integer: true }], answer: permutationCount(n, r),
      steps: ['位置が異なるため順序を区別し、同じ治具をくり返し使わないので順列です。', `${n}P${r} ＝ ${factors.join(' × ')} ＝ ${permutationCount(n, r)}通りです。`],
      solution: '順序を区別して異なるものを選ぶので、選ぶたびに候補が1つずつ減ります。',
    }
  }
  const orderedCount = permutationCount(n, r)
  return {
    sections: ['combination', 'choosing-method'],
    prompt: `異なる${n}個の試料から${r}個を選び、まとめて同時に試験します。試験機の中の置き方は区別しません。試料の選び方は何通りですか。`,
    type: 'numeric', fields: [{ label: '選び方', unit: '通り', integer: true }], answer: combinationCount(n, r),
    steps: ['同時に試験し、置き方を区別しないので組合せです。', `順序を区別すると${n}P${r} ＝ ${orderedCount}通りです。`, `各組は${r}! ＝ ${factorial(r)}通りずつ数えられるので、${n}C${r} ＝ ${orderedCount} ÷ ${factorial(r)} ＝ ${combinationCount(n, r)}通りです。`],
    solution: '順列を1つの組ごとに同じ大きさのまとまりへ分けるので、r!で割ります。',
  }
}

/** @type {('permutation' | 'combination')[]} */
const calculationKinds = ['permutation', 'combination']

export const mathCountingCalculationCandidates = [
  ...[6, 7, 8].flatMap((n) => Array.from({ length: n - 1 }, (_, index) => index + 2)
    .filter((r) => !(n === 6 && r === 3) && !(n === 7 && r === 3))
    .flatMap((r) => calculationKinds.map((kind) => makeCalculationCandidate(kind, n, r)))),
]

/** @param {string} typeId @param {number} input @returns {RawExercise} */
export function generateMathCountingExercise(typeId, input) {
  if (typeId in inlineExercises) {
    const exercises = inlineExercises[typeId]
    if (!Number.isInteger(input) || input < 0 || input >= exercises.length) {
      throw new RangeError(`No ${typeId} exercise for input ${input}`)
    }
    return addChoiceFeedback(exercises[input])
  }
  if (typeId === 'counting-decision') {
    if (!Number.isInteger(input) || input < 0 || input >= decisionCases.length) {
      throw new RangeError(`No counting-decision exercise for input ${input}`)
    }
    const exercise = decisionCases[input]
    return addChoiceFeedback({
      sections: ['choosing-method'],
      ...exercise,
      type: 'choice',
      solution: '問題文から順序を区別するか、同じものをくり返し選べるかを先に判断します。',
    })
  }
  if (typeId === 'counting-calculation') {
    if (!Number.isSafeInteger(input) || input < 0 || input > 0xffffffff) {
      throw new RangeError(`Invalid seed for counting-calculation: ${input}`)
    }
    return mathCountingCalculationCandidates[input % mathCountingCalculationCandidates.length]
  }
  throw new RangeError(`Unknown math-counting exercise: ${typeId}`)
}

/** @param {RawExercise} exercise @returns {RawExercise} */
function addChoiceFeedback(exercise) {
  if (exercise.type !== 'choice' || !exercise.choices) return exercise
  return {
    ...exercise,
    choiceFeedback: exercise.choices.flatMap((choice, choiceIndex) => choice.misconception
      ? [{ choiceIndex, misconception: choice.misconception, sections: choice.sections }]
      : []),
  }
}

export const mathCountingInlineExerciseIds = Object.keys(inlineExercises)
/** @type {Record<string, string>} */
export const mathCountingInlineExerciseSectionIds = {
  'product-rule': 'product-rule',
  'permutation-calculation': 'permutation',
  'permutation-zero': 'permutation',
  'combination-calculation': 'combination',
  'choosing-method-repetition': 'choosing-method',
  'choosing-method-too-many': 'choosing-method',
}
export const mathCountingDecisionCount = decisionCases.length
export const mathCountingCalculationCandidateCount = mathCountingCalculationCandidates.length
