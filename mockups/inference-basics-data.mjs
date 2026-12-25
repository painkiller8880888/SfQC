import { createSamplingRandom } from '../src/figures/sampling-figure-data.mjs'

/** @typedef {import('../src/lesson-contract.d.mts').ExerciseQuestion} ExerciseQuestion */
/** @typedef {{ text: string, hint?: string, refs?: string[] }} Choice */
/** @typedef {{ id: string, category: 'section' | 'hypothesis-conclusion', prompt: string, choices: Choice[], correct: number, explanation: string, steps?: string[], refs: string[] }} Question */

export const reviewNotes = {
  estimation: {
    title: '点推定と区間推定',
    text: '点推定は母数を一つの値で見積もります。母平均の点推定には標本平均を使います。母標準偏差 σ が既知の正規母集団から独立に n 個を抽出したとき、標本平均の標準誤差は σ/√n です。この条件で、母平均の両側95%信頼区間は標本平均 ± 1.96 × 標準誤差で近似できます。作成した一つの区間が母数を含むかどうかは位置関係で決まります。母数を固定して抽出を繰り返すと、手続きが長期的に母数を含む区間を作る割合が信頼水準になります。',
  },
  testing: {
    title: '仮説と p 値',
    text: '帰無仮説の下で、観測した統計量と同程度以上に対立仮説に沿って極端な結果が出る確率が p 値です。両側では両方の裾を考えます。対立仮説と裾、有意水準 α は観測前に定めます。p ≤ α なら帰無仮説を棄却し、p > α なら非棄却とします。',
  },
  errors: {
    title: '判断と誤り',
    text: 'p ≤ α なら棄却し、p > α なら非棄却とします。帰無仮説が真なのに棄却するのが第 I 種の誤りです。指定した対立値が真なのに棄却しないのが第 II 種の誤りです。非棄却だけでは同等性は証明できません。',
  },
  'population-sample': {
    title: '母集団と標本',
    text: '母集団は調べたい対象全体、標本はそこから取り出した一部です。母平均は母集団の性質を表し、標本平均は抽出ごとに変わりえます。',
  },
  'probability-foundations': {
    title: '確率と独立',
    text: '確率は事象の起こりやすさを表します。独立な試行では、一方の結果を知っても他方の確率は変わりません。条件を置いた確率では、その条件の下で起こる事象を考えます。',
  },
}

// Local sections exist only in this mock. Prerequisite references resolve to published sections.
export const reviewRefs = {
  estimation: 'inference-basics#estimation',
  testing: 'inference-basics#testing',
  errors: 'inference-basics#errors',
  'population-sample': 'population-sample#parameter-statistic',
  'probability-foundations': 'probability-foundations#conditional',
}

/** @type {Question[]} */
export const questions = [
  {
    id: 'point-and-interval', category: 'section',
    prompt: '部品径の工程で、母平均を推定します。母標準偏差は既知の0.5 mmで、独立な正規標本25個の平均は12.30 mmです。両側95%信頼区間に1.96を用い、端点を小数第2位に丸めます。点推定値と区間推定の結果の組を選んでください。',
    choices: [
      { text: '点推定 12.10 mm、両側95%信頼区間 12.10〜12.50 mm', hint: 'この選択肢は区間の端点を点推定に使っています。母平均を一つの値で見積もる方法を確認しましょう。', refs: ['estimation', 'population-sample'] },
      { text: '点推定 12.30 mm、両側95%信頼区間 11.32〜13.28 mm', hint: 'この選択肢の区間幅を確認しましょう。母標準偏差と標本平均の標準誤差を区別してください。', refs: ['estimation'] },
      { text: '点推定 12.30 mm、両側95%信頼区間 12.10〜12.50 mm' },
      { text: '点推定 12.30 mm、両側95%信頼区間 12.20〜12.40 mm', hint: 'この選択肢の区間幅を確認しましょう。指定された信頼水準に対応する係数を使ったかを確かめてください。', refs: ['estimation'] },
    ],
    correct: 2,
    explanation: '標本平均12.30 mmが母平均の点推定値です。標準誤差は0.10 mmで、両側95%信頼区間は丸めると12.10〜12.50 mmです。',
    steps: [
      '点推定では標本平均12.30 mmを母平均の推定値とします。',
      '標準誤差は0.5/√25 = 0.10 mmです。12.30 ± 1.96 × 0.10 = [12.104, 12.496] mmを丸めると [12.10, 12.50] mmです。',
    ],
    refs: ['estimation', 'population-sample'],
  },
  {
    id: 'interval', category: 'section',
    prompt: '図とは別の充填量のシミュレーションで、真の母平均を50 gに固定し、母標準偏差4 gの正規モデルから16個ずつ独立に抽出して95%信頼区間を作ります。第7回の区間は50.17〜54.09 gでした。100回繰り返すときの個別区間と被覆本数の解釈を選んでください。',
    choices: [
      { text: '第7回の区間は母平均50 gを含みません。母平均は固定です。長期被覆割合は約95%で、100回では必ず95区間が母平均を含みます。', hint: 'この選択肢は長期の割合を100回ごとの固定件数としています。長期の割合と有限回の結果を比べましょう。', refs: ['estimation'] },
      { text: '第7回の区間は母平均50 gを含みません。母平均は固定です。長期被覆割合は約95%で、100回で含む区間の本数は変わりえます。' },
      { text: '第7回の区間は母平均50 gを含む確率が95%です。母平均は固定です。長期被覆割合は約95%で、100回で含む区間の本数は変わりえます。', hint: 'この選択肢は95%を作成後の一つの区間に当てています。信頼水準が説明する対象を確認しましょう。', refs: ['estimation', 'probability-foundations'] },
      { text: '第7回の区間は母平均50 gを含みません。母平均は各回で変わります。長期被覆割合は約95%で、100回で含む区間の本数は変わりえます。', hint: 'この選択肢は母平均も抽出ごとに変わるとしています。固定する母数と変わる標本・区間を区別しましょう。', refs: ['estimation', 'population-sample'] },
    ],
    correct: 1,
    explanation: '第7回の区間 [50.17, 54.09] g は母平均50 gを含みません。95%は同じ方法で区間を作る長期の被覆割合であり、作成後の一つの区間に母平均が入る確率ではありません。100回で含む区間の本数は変わりえます。',
    steps: [
      '第7回の区間 [50.17, 54.09] g は、固定した母平均50 gを含みません。シミュレーションでは母平均を固定し、標本を取り直します。',
      '95%は反復手続きの長期被覆割合です。100回で含む区間の本数は毎回95区間に固定されません。',
    ],
    refs: ['estimation', 'population-sample'],
  },
  {
    id: 'p-value', category: 'section',
    prompt: '洗浄工程は60秒の上限を超えるかを事前に上側検定で調べます。母標準偏差は既知の7.12秒で、独立な正規標本25個の平均は62秒です。H₀: μ ≤ 60、H₁: μ > 60 の z 検定で p ≈ 0.0801、有意水準は5%でした。担当者は「基準値が正しい確率は約8%」と報告しました。この報告を確かめるため、p値の表す確率と検定の結論の組を選んでください。',
    choices: [
      { text: '境界 μ = 60 の下で標本平均62秒以下となる確率は約8%。5%を超えるので超過の証拠は不足', hint: 'この選択肢は62秒以下の下側の裾を選んでいます。上側の目的に対して観測値のどちら側を数えるか確認しましょう。', refs: ['testing'] },
      { text: '境界 μ = 60 の下で標本平均62秒以上となる確率は約8%。5%を超えるので超過の証拠は不足' },
      { text: '境界 μ = 60 の下で標本平均60秒以上となる確率は約8%。5%を超えるので超過の証拠は不足', hint: 'この選択肢は観測値62秒でなく上限60秒を確率の境界にしています。p 値で比べる観測値を確認しましょう。', refs: ['testing'] },
    ],
    correct: 1,
    explanation: 'この上側検定の p 値は、帰無仮説の境界 μ = 60 の下で標本平均が観測値62秒以上になる確率です。p ≈ 0.0801 は有意水準0.05より大きく、超過を示す証拠は十分でありません。p 値は帰無仮説自体の確率ではありません。',
    steps: [
      '境界 μ = 60 の下で z = (62 − 60)/(7.12/√25) ≈ 1.4045 です。上側の P(Z ≥ z) ≈ 0.0801 は標本平均62秒以上の確率です。',
      '丸める前の p 値は α = 0.05 より大きいため帰無仮説を棄却できません。これは帰無仮説が正しい確率約8%を意味しません。',
    ],
    refs: ['testing', 'probability-foundations'],
  },
  {
    id: 'upper-example', category: 'section',
    prompt: '別工程の充填量が基準50 gを超えるか、事前に上側検定を選びました。母標準偏差は既知の4 gで、独立な正規標本64個の平均は51.2 gです。H₀: μ ≤ 50、H₁: μ > 50 の z 検定で p ≈ 0.0082、有意水準5%です。判定と根拠の組を選んでください。',
    choices: [
      { text: '境界 μ = 50 で母平均が51.2 g以上になる確率。0.0082 ≤ 0.05なので棄却し、超過の証拠がある', hint: 'この選択肢はp値の対象を標本平均でなく母平均としています。どの量が標本ごとに変わるかを確認しましょう。', refs: ['testing', 'population-sample'] },
      { text: '境界 μ = 50 で標本平均が51.2 g以上となる確率。0.0082 ≤ 0.05なので棄却し、超過の証拠がある' },
      { text: '境界 μ = 50 で標本平均が51.2 g以上となる確率。0.0082 > 0.05なので非棄却し、超過の証拠は不足', hint: 'この選択肢は0.0082を0.05より大きいとして比較しています。大小関係と判定を確かめましょう。', refs: ['testing'] },
    ],
    correct: 1,
    explanation: '上側の p 値は境界 μ = 50 の下で標本平均が51.2 g以上となる裾の確率です。丸める前の p は0.05以下なので帰無仮説を棄却し、超過を示す証拠があると判断します。',
    steps: [
      '境界 μ = 50 の下で z = (51.2 − 50)/(4/√64) = 2.4 です。上側の裾は標本平均51.2 g以上に対応します。',
      'p ≈ 0.0082 ≤ 0.05より帰無仮説を棄却し、超過を示す証拠があると判断します。p値は母平均が50 gを超える確率ではありません。',
    ],
    refs: ['testing', 'errors'],
  },
  {
    id: 'two-sided-example', category: 'section',
    prompt: '充填工程で基準50 gとの差を調べる両側 z 検定を事前に選んだ場合を考えます。母標準偏差は既知の4 g、独立な正規標本64個の平均は51.2 gです。H₀: μ = 50、H₁: μ ≠ 50 で p ≈ 0.0164、有意水準5%でした。方向、比較、判定の組を選んでください。',
    choices: [
      { text: '両側のまま。0.0164 ≤ 0.05なので棄却し、差の証拠がある' },
      { text: '両側のまま。0.0164 > 0.05なので非棄却とし、差の証拠は不足', hint: 'この選択肢は両側の p 値を棄却の基準より大きいとしています。0.0164と0.05を比べましょう。', refs: ['testing'] },
      { text: '上側のまま。0.0082 ≤ 0.05なので棄却し、超過の証拠がある', hint: 'この選択肢は上側の裾を使っています。検定方向を決める時点と事前の目的を照らしましょう。', refs: ['testing', 'errors'] },
    ],
    correct: 0,
    explanation: '事前に選んだ両側の p 値は0.05以下なので棄却し、基準との差を示す証拠があると判断します。対応する両側95%信頼区間は50 gを含みません。',
    steps: [
      'z = (51.2 − 50)/(4/√64) = 2.4 の両側の裾は P(|Z| ≥ 2.4) ≈ 0.0164 です。上側の裾だけへの変更は行いません。',
      '丸める前の p は0.05以下なので H₀: μ = 50 を棄却し、差を示す証拠があると判断します。',
    ],
    refs: ['testing', 'estimation', 'errors'],
  },
  {
    id: 'boundary', category: 'section',
    prompt: '検定の判断規則を p ≤ α で棄却と事前に定めました。丸める前の p = 0.05、α = 0.05とします。この場合の判定と根拠の組を選んでください。',
    choices: [
      { text: 'p = 0.05とα = 0.05が等しいので棄却し、p値は帰無仮説が5%の確率で正しいと示す', hint: 'この選択肢はp値を帰無仮説の確率と解釈しています。仮説の確率と帰無仮説の下での裾確率を区別しましょう。', refs: ['testing', 'probability-foundations'] },
      { text: 'p = 0.05とα = 0.05が等しいので棄却し、p ≤ αの規則は境界の等号も含む' },
      { text: 'p = 0.05とα = 0.05が等しいので非棄却とし、p ≤ αの規則は境界の等号を含まない', hint: 'この選択肢は等号を判定規則から外しています。事前に決めた不等号に等号が含まれるか確認しましょう。', refs: ['testing'] },
    ],
    correct: 1,
    explanation: 'ここで定めた規則は p ≤ α です。境界の等号を含むので棄却します。',
    steps: [
      '比較する値は p = 0.05 と α = 0.05 で、p = α です。',
      '事前の規則 p ≤ α は等号を含むので、帰無仮説を棄却します。これは帰無仮説自体の確率を表す判断ではありません。',
    ],
    refs: ['testing'],
  },
  {
    id: 'non-rejection', category: 'section',
    prompt: '二つの充填工程で基準30 gを超えるか、上側 z 検定を有意水準5%で事前に選びました。各工程で母標準偏差は既知の4 g、独立な正規標本は64個です。工程Pは平均30.59 g、p ≈ 0.12、工程Qは平均30.94 g、p ≈ 0.03です。p は小数第2位に丸めています。結論の組を選んでください。',
    choices: [
      { text: 'Pは超過の証拠が不足し、Qは超過の証拠がある' },
      { text: 'Pは超過の証拠があり、Qは超過の証拠が不足する', hint: 'この選択肢は0.12と0.03に対応する結論を逆にしています。各 p 値と5%を個別に比べましょう。', refs: ['testing'] },
      { text: 'Pは基準値と同等で、Qは超過の証拠がある', hint: 'この選択肢はPの非棄却を同等性の証明としています。非棄却から言える範囲を確認しましょう。', refs: ['errors', 'testing'] },
    ],
    correct: 0,
    explanation: 'Pでは0.12 > 0.05のため超過の証拠は不足し、Qでは0.03 ≤ 0.05のため超過を示す証拠があります。Pの非棄却は基準値との同等性の証明ではありません。',
    steps: [
      'PとQはいずれも基準を超えるかを調べる上側検定です。それぞれ観測後の平均値だけでなく、提示された p 値を有意水準5%と比較します。',
      'Pは0.12 > 0.05なので超過の証拠が不足します。Qは0.03 ≤ 0.05なので超過を示す証拠があります。Pの非棄却から同等性は結論できません。',
    ],
    refs: ['errors', 'testing'],
  },
  {
    id: 'upper-test', category: 'hypothesis-conclusion',
    prompt: '充填量が基準の80 gより多いかを調べると事前に決めました。母標準偏差は既知の4 gで、独立な正規標本64個の平均は80.64 gです。対応する z 検定で p ≈ 0.1003、有意水準5%でした。対立仮説、比較、結論の組を選んでください。',
    choices: [
      { text: 'μ > 80 g。0.1003 > 0.05なので非棄却し、増加の証拠は不足' },
      { text: 'μ ≠ 80 g。0.1003 > 0.05なので非棄却し、差の証拠は不足', hint: 'この選択肢は両側の対立仮説を使っています。事前に調べると決めた方向と裾を確認しましょう。', refs: ['testing'] },
      { text: 'μ > 80 g。0.1003 ≤ 0.05なので棄却し、増加の証拠がある', hint: 'この選択肢は p と α を比較して棄却しています。二つの値の大小と判断規則を照らしましょう。', refs: ['testing'] },
      { text: 'μ > 80 g。0.1003 > 0.05なので非棄却し、基準との同等性を確認', hint: 'この選択肢は非棄却から同等性を判断しています。非棄却で言える範囲を確認しましょう。', refs: ['errors', 'testing'] },
      { text: 'μ > 80 g。0.1003 > 0.05なので非棄却し、H₀ が正しいと確認', hint: 'この選択肢は非棄却を H₀ が正しいことの確認としています。検定が示せる範囲を確認しましょう。', refs: ['errors', 'testing'] },
    ],
    correct: 0,
    explanation: '上側の p 値は有意水準より大きいため帰無仮説を棄却できず、増加を示す証拠は十分でありません。非棄却は同等性や H₀ の正しさの証明ではありません。',
    steps: [
      '80 gより多いかという目的から、対立仮説を μ > 80 g と定めます。',
      'z = (80.64 − 80)/(4/√64) = 1.28 です。上側の p ≈ 0.1003 は α = 0.05 より大きいため H₀ を棄却せず、増加の証拠は不足と判断します。',
    ],
    refs: ['testing'],
  },
  {
    id: 'two-sided', category: 'hypothesis-conclusion',
    prompt: '部品の平均径が10 mmと異なるかを調べると事前に決めました。母標準偏差は既知の0.5 mmで、独立な正規標本25個の平均は10.22 mmです。対応する z 検定で p ≈ 0.0278、有意水準5%でした。対立仮説、p 値の意味、比較と結論の組を選んでください。',
    choices: [
      { text: 'μ ≠ 10 mm。p は H₀ の下の両側裾確率。0.0278 > 0.05なので非棄却し、差の証拠は不足', hint: 'この選択肢の比較を確認しましょう。両側の p 値と事前の有意水準を比べてください。', refs: ['testing'] },
      { text: 'μ ≠ 10 mm。p は H₀ の下の両側裾確率。0.0278 ≤ 0.05なので棄却し、差の証拠がある' },
      { text: 'μ > 10 mm。p は H₀ の下の上側裾確率。0.0278 ≤ 0.05なので棄却し、増加の証拠がある', hint: 'この選択肢は差を調べる問いを増加に限っています。事前に定めた方向と裾を確認しましょう。', refs: ['testing'] },
      { text: 'μ ≠ 10 mm。p は H₀ が正しい確率。0.0278 ≤ 0.05なので棄却し、差の証拠がある', hint: 'この選択肢は p 値を仮説自体の確率としています。確率を求める際に置く条件と、対象となる事象を確認しましょう。', refs: ['testing', 'probability-foundations'] },
    ],
    correct: 1,
    explanation: '両側の p 値が有意水準以下なので帰無仮説を棄却し、差を示す証拠があると判断します。p 値は H₀ が正しい確率ではありません。',
    steps: [
      '10 mmと異なるかという目的から、対立仮説を μ ≠ 10 mm と定めます。',
      'z = (10.22 − 10)/(0.5/√25) = 2.2 です。H₀ の下の両側裾確率 p ≈ 0.0278 は α = 0.05 以下なので H₀ を棄却し、差を示す証拠があると判断します。',
    ],
    refs: ['testing', 'errors', 'probability-foundations'],
  },
  {
    id: 'error-type', category: 'section',
    prompt: '充填量の品質シミュレーションPとQで、事前に H₀: μ = 50 g、H₁: μ ≠ 50 g、α = 0.05 の両側 z 検定を選びました。各工程で母標準偏差は既知の4 g、独立な正規標本64個の平均はPが51.1 g（p ≈ 0.0278）、Qが50.8 g（p ≈ 0.1096）でした。検定後に開示された真の母平均はPが50 g、Qが51 gです。両工程の判断を誤りの種類と理由で分類してください。',
    choices: [
      { text: 'P：第 II 種（50 gで棄却）。Q：第 I 種（51 gで非棄却）', hint: '各工程で開示された母平均と H₀ の関係を確認し、p と α から得た判断をそれぞれ照合しましょう。', refs: ['errors', 'population-sample'] },
      { text: 'P：第 I 種（50 gで棄却）。Q：第 II 種（51 gで非棄却）' },
      { text: 'P：正しい判断（50 gで棄却）。Q：第 II 種（51 gで非棄却）', hint: 'Pの真の母平均と H₀ の関係、p と α から選ぶ判断を確認しましょう。', refs: ['errors', 'population-sample'] },
      { text: 'P：第 I 種（50 gで棄却）。Q：正しい判断（51 gで非棄却）', hint: 'Qの真の母平均と H₀ の関係、p と α から選ぶ判断を確認しましょう。', refs: ['errors', 'population-sample'] },
    ],
    correct: 1,
    explanation: 'Pでは真の H₀ を棄却したため第 I 種、Qでは偽の H₀ を棄却しなかったため第 II 種の誤りです。',
    steps: [
      'Pの p ≈ 0.0278 は0.05以下なので棄却します。開示された母平均50 gでは H₀ が真です。',
      'Qの p ≈ 0.1096 は0.05より大きいので棄却しません。母平均51 gでは H₀ が偽です。両者を判断の誤りの定義と照合します。',
    ],
    refs: ['errors', 'population-sample'],
  },
]

// The mock questions follow the existing display, evaluation and solution contract.
/** @param {Question} question @returns {ExerciseQuestion} */
export function toExerciseQuestion(question) {
  const choices = question.choices.map((choice, index) => ({ id: mockChoiceId(index), text: choice.text }))
  return {
    display: { prompt: question.prompt, response: { type: 'choice', choices }, reviewSectionRefs: question.refs.map(ref => reviewRefs[/** @type {keyof typeof reviewRefs} */ (ref)]) },
    evaluation: { type: 'choice', correctChoiceId: mockChoiceId(question.correct) },
    solution: {
      explanation: question.explanation,
      ...(question.steps ? { steps: [...question.steps] } : {}),
      choiceFeedback: question.choices.flatMap((choice, index) => choice.hint
        ? [{ choiceId: mockChoiceId(index), misconception: choice.hint, reviewSectionRefs: (choice.refs ?? question.refs).map(ref => reviewRefs[/** @type {keyof typeof reviewRefs} */ (ref)]) }]
        : []),
    },
  }
}

/** @param {number} index */
function mockChoiceId(index) {
  return 'inference-basics-mock-data-choice-' + index
}

/** @param {number} size @param {number} repetitions @param {number} seed */
export function drawSampleMeans(size, repetitions = 20, seed = 191) {
  if (!Number.isSafeInteger(size) || size < 1 || !Number.isSafeInteger(repetitions) || repetitions < 1) {
    throw new RangeError('標本サイズと反復回数は正の整数にしてください。')
  }
  const random = createSamplingRandom(seed)
  return Array.from({ length: repetitions }, () => {
    let total = 0
    for (let index = 0; index < size; index++) {
      const radius = Math.sqrt(-2 * Math.log(1 - random()))
      total += 50 + 4 * radius * Math.cos(2 * Math.PI * random())
    }
    return total / size
  })
}

/** @param {number} size @param {number} confidence */
export function confidenceIntervals(size, confidence) {
  const criticalValues = new Map([[90, 1.644853627], [95, 1.959963985], [99, 2.575829304]])
  const critical = criticalValues.get(confidence)
  if (critical === undefined) throw new RangeError('信頼水準は90、95、99から選んでください。')
  const standardError = 4 / Math.sqrt(size)
  const intervals = drawSampleMeans(size).map((mean) => {
    const lower = mean - critical * standardError
    const upper = mean + critical * standardError
    return { mean, lower, upper, covers: lower <= 50 && 50 <= upper }
  })
  return { standardError, intervals, covered: intervals.filter((interval) => interval.covers).length }
}
