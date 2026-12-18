import { normalCdf, normalSurvival, normalInterval, normalTableValue, standardize } from './normal-distribution.mjs'

const lessonId = 'normal-distribution'
const refs = ids => ids.map(id => id.includes('#') ? id : lessonId + '#' + id)
const model = 'normal-model', std = 'standardization', prob = 'probability-calc', check = 'normality-check'
const choice = (prompt, choices, answer, steps, sections, feedback, table) => ({
  type: 'choice', prompt, choices, answer, steps, solution: steps.join(' '), reviewSectionRefs: refs(sections),
  choiceFeedback: choices.flatMap((_, choiceIndex) => choiceIndex === answer ? [] : [{
    choiceIndex, misconception: feedback[choiceIndex][0], reviewSectionRefs: refs(feedback[choiceIndex][1]),
  }]), ...(table ? { table } : {}),
})
const numeric = (prompt, answer, label, unit, steps, sections, hint, table) => ({
  type: 'numeric', prompt, fields: [{label, unit, roundingDigits: 4}], answers: [String(answer)],
  steps, solution: steps.join(' '), reviewSectionRefs: refs(sections), numericErrorHint: hint,
  ...(table ? { table } : {}),
})
export function normalLookup(zs, area = 'cdf') {
  const hundredths = [...new Set(zs.map(z => Math.round(Math.abs(z) * 100)))]
  const rows = [...new Set(hundredths.map(n => Math.floor(n / 10)))].sort((a,b) => a-b)
  const cols = [...new Set(hundredths.map(n => n % 10))].sort((a,b) => a-b)
  return {
    caption: area === 'cdf' ? '下側累積確率 Φ(z)＝P(Z≤z)（小数第4位）' : '0からzまでの面積 P(0≤Z≤z)（小数第4位）',
    rowHeaderLabel: 'z（小数第1位まで）', columnLabels: cols.map(c => '第2位 ' + c),
    rows: rows.map(r => ({label: (r/10).toFixed(1), values: cols.map(c =>
      (area === 'cdf' ? normalCdf((r*10+c)/100) : normalCdf((r*10+c)/100)-.5).toFixed(4))})),
  }
}
const round = n => Number(n.toFixed(4))
// Exclude candidates whose region and displayed value can be reproduced in a figure.
const figureIntervals = []
for (const mu of [24,25,26]) for (const sd of [.2,.5,1])
  for (let i=0;i<32;i++) for (let j=i;j<32;j++) {
    const a=(Number((22.03+.19*i).toFixed(2))-mu)/sd
    const b=(Number((22.03+.19*j).toFixed(2))-mu)/sd
    figureIntervals.push({a,b,p:round(normalInterval(a,b))})
  }
const same = (a,b) => Math.abs(a-b)<1e-9
function figureReveals(a,b,mode,answer) {
  return figureIntervals.some(f => {
    if (f.p !== round(answer)) return false
    if (mode==='interval') return (same(f.a,a)&&same(f.b,b)) || (same(-f.b,a)&&same(-f.a,b))
    if (mode==='tail') return same(f.a,a) || same(-f.b,a)
    return false
  })
}
const fixed = [
  choice('ボルトの長さは平均30.0 mm、標準偏差0.5 mmの正規分布に従うとみなせます。30.0 mmでの密度は約0.80（1/mm）です。真の長さがちょうど30.0 mmになる確率を選んでください。',
    ['0.80。密度が点の確率を表す。','0。幅0の点の面積は0。','0.80。密度に1 mmを掛ける。','0.20。1から密度を引く。'],1,
    ['密度の単位は1/mmです。','点の幅は0なので、連続モデルでの点確率は0です。'],[model,'random-variables#distribution'],
    [['高さと点確率を区別しましょう。',[model]],null,['区間内で密度は変化します。',[model]],['密度を確率として1から引けません。',[model]]]),
  choice('平均20.0 mmの二つの正規工程P、Qの標準偏差はそれぞれ0.1 mm、0.4 mmです。分布の形を選んでください。',
    ['Pは高く狭く、Qは低く広い。中心と全体の面積は同じ。','Pの中心はQより左。','Qの全体の面積が大きい。','平均が同じなので形も同じ。'],0,
    ['平均が同じなので中心は同じです。','標準偏差が小さいPは狭く高く、どちらの面積も1です。'],[model],
    [null,['標準偏差は中心の位置を変えません。',[model]],['全体の確率はどちらも1です。',[model]],['広がりには標準偏差が関係します。',[model]]]),
  numeric('金属板の厚さは平均12.0 mm、標準偏差0.4 mmの正規分布に従うとみなせます。11.5 mmの標準化した値Zを符号付きで求めてください。',-1.25,'Z','',
    ['Z＝(11.5−12.0)/0.4＝−1.25です。単位はありません。'],[std],'平均との差と標準偏差の使い方を確認しましょう。'),
  choice('平均80.0 mm、標準偏差2.5 mmの部品で84.0 mmを標準化しました。段階1：84−80＝4、段階2：σ＝2.5、段階3：4×2.5＝10、段階4：Z＝10。最初に誤った段階を選んでください。',
    ['段階1','段階2','段階3','段階4'],2,['差は4 mmです。標準偏差で割るので4/2.5＝1.6です。段階3が最初の誤りです。'],[std],
    [['平均からの差を確認しましょう。',[std]],['標準偏差は問題文と一致しています。',[std]],null,['段階3の演算を確認しましょう。',[std]]]),
  numeric('ねじの長さSは平均30.0 mm、標準偏差0.5 mmの正規分布に従うとみなせます。30.625 mm以上になる確率を表の値で求めてください。',.1056,'P(S≥30.625)','',
    ['Z＝(30.625−30.0)/0.5＝1.25です。','表からΦ(1.25)＝0.8944、右裾は1−0.8944＝0.1056です。'],[prob,std],'標準化と右側の面積を確認しましょう。',normalLookup([1.15,1.24,1.25,1.26,1.35])),
  numeric('抵抗値Rは平均100 Ω、標準偏差5.0 Ωの正規分布に従うとみなせます。97.5 Ω以上107.5 Ω以下になる確率を表の値で求めてください。',.6247,'P(97.5≤R≤107.5)','',
    ['下端は(97.5−100)/5＝−0.5、上端は(107.5−100)/5＝1.5です。','Φ(−0.5)＝1−0.6915＝0.3085です。区間は0.9332−0.3085＝0.6247です。'],[prob,std],'両端の標準化と累積確率の引く順序を確認しましょう。',normalLookup([.4,.49,.5,.51,.6,1.4,1.49,1.5,1.51,1.6])),
  choice('P(|Z|≥2)を表のΦ(2.00)＝0.9772から求めると0.0456です。丸め前の値から小数第4位に丸めると0.0455です。両者について選んでください。',
    ['表の値だけが正しい。','丸め前の値だけが正しい。','どちらかが計算ミスである。','表の丸めによる差です。指定された精度と方法を確認します。'],3,
    ['表からは2×(1−0.9772)＝0.0456です。','丸め前の両側確率は約0.0455003で、0.0455です。'],[prob],
    [['表自体が丸められています。',[prob]],['表を使う指定も確認しましょう。',[prob]],['丸めによる差を確認しましょう。',[prob]],null]),
  choice('次のうち正規モデルでそのまま近似するのが最も不適切な記録を選んでください。',
    ['安定工程の連続した外径','多数の小さな原因で決まる連続した厚さ','0に集まり右に長く伸びる不適合品の個数','設定値の周りに散らばる連続した温度'],2,
    ['不適合品の個数は離散的で、右に偏った形です。','他の連続測定値も形や工程の安定性を確認してからモデルを使います。'],[check],
    [['候補でも形の確認が必要です。他の記録と比較しましょう。',[check]],['小さな原因の和でも正規性の確認が必要です。',[check]],null,['設定値の周りでも形を確認しましょう。',[check]]]),
  choice('平均10.0 mm、標準偏差0.2 mmの正規モデルではP(9.8≤X≤10.2)≈0.6827です。独立に抜き取った100個のうち72個が区間内でした。解釈を選んでください。',
    ['0.6827はモデルの確率、0.72は今回の割合です。差だけでモデルの正誤は決まりません。','割合が違うのでモデルは必ず誤りです。','近いのでモデルは必ず正しいです。','どちらも同じ確率なので交換できます。'],0,
    ['モデルの確率は仮定の下での見込みです。','標本割合は72/100＝0.72で、偶然にも変動します。形や時期も確認します。'],[check],
    [null,['標本割合の変動を考えましょう。',[check]],['近い割合だけで形は決まりません。',[check]],['モデルと観測の出所を確認しましょう。',[check,model]]]),
]
const inlineIds = [
  ['density-point',model],['spread-compare',model],['standardize-value',std],['standardize-error',std],
  ['upper-tail',prob],['interval-probability',prob],['rounding-comparison',prob],['model-selection',check],['model-observation',check],
]
export const normalInlineDefinitions = fixed.map((q, i) => {
  const response = q.type === 'choice' ? {type:'choice', choices:q.choices.map((text,j) => ({id:'choice-'+j,text}))}
    : {type:'numeric', fields:q.fields.map((field,j) => ({id:'answer-'+(j+1),...field}))}
  const evaluation = q.type === 'choice' ? {type:'choice', correctChoiceId:'choice-'+q.answer}
    : {type:'numeric', answers:q.answers.map((expected,j) => ({fieldId:'answer-'+(j+1),expected,roundingDigits:4}))}
  const solution = {explanation:q.solution, steps:q.steps,
    ...(q.numericErrorHint ? {numericErrorHint:q.numericErrorHint} : {}),
    ...(q.choiceFeedback ? {choiceFeedback:q.choiceFeedback.map(({choiceIndex,...rest}) => ({choiceId:'choice-'+choiceIndex,...rest}))} : {})}
  return {lessonId, exerciseId:inlineIds[i][0], revision:1, placement:{kind:'section', sectionId:inlineIds[i][1]},
    generation:{kind:'fixed', question:{display:{prompt:q.prompt,response,reviewSectionRefs:q.reviewSectionRefs,...(q.table ? {table:q.table} : {})},evaluation,solution}}}
})
const judgments = [
  choice('Z＝(X−μ)/σ について正しい説明を選んでください。',['Z＝0はX＝0を表す。','Zが負ならXは平均より小さく、絶対値は標準偏差何個分かを表す。','Zの単位はXと同じ。','Zが大きいほど平均に近い。'],1,
    ['差を正の標準偏差で割るので符号が保たれます。単位は消えます。'],[std],
    [['Z＝0のときのXを確認しましょう。',[std]],null,['単位の割り算を確認しましょう。',[std]],['符号と距離を区別しましょう。',[std]]]),
  choice('表はP(0≤Z≤z)を示します。z＝1.75以上の確率の求め方を選んでください。',['0.4599をそのまま使う。','1−0.4599を使う。','0.5＋0.4599を使う。','0.5−0.4599を使う。'],3,
    ['表の0.4599は0から1.75までの面積です。右半分0.5から引くと0.0401です。'],[prob],
    [['表の範囲を確認しましょう。',[prob]],['全体と右半分を区別しましょう。',[prob]],['足した面積がどの範囲か確認しましょう。',[prob]],null],normalLookup([1.75],'area')),
  choice('安定した工程で正規モデルから規格外確率0.0013を求めました。実際の規格外割合について選んでください。',['必ず0.0013になる。','小さいので絶対に起きない。','モデルの見込みであり、工程と分布の形を確認する。'],2,
    ['モデルの確率は仮定に依存します。観測割合には偶然の変動もあります。'],[check],
    [['観測割合の変動を確認しましょう。',[check]],['小さい確率も正の値です。',[model]],null]),
  choice('正規モデルではP(X<5)とP(X≤5)が等しく、別の離散モデルではP(X＝5)>0と分かっています。端点について選んでください。',['両方とも等しい。','両方とも異なる。','正規モデルでは等しく、離散モデルでは異なる。','左右対称なら常に等しい。'],2,
    ['連続モデルの点確率は0です。','P(X≤5)−P(X<5)＝P(X＝5)なので、正の点確率があれば異なります。離散でも点確率が0なら等しくなります。'],[model],
    [['境界の点確率を確認しましょう。',[model]],['連続モデルの点確率を確認しましょう。',[model]],null,['対称性と境界の点確率を区別しましょう。',[model]]]),
]
export const normalCategories = [
  {id:'normal-judgment', title:'正規モデルの判断', exerciseIds:['normal-judgment']},
  {id:'normal-calculation', title:'正規分布の計算', exerciseIds:['normal-z','normal-tail','normal-interval','normal-two-tail']},
]
export const normalTypes = [
  {typeId:'normal-judgment',mode:'index',minimum:0,maximum:3},
  ...normalCategories[1].exerciseIds.map(typeId => ({typeId,mode:'seed',minimum:1,maximum:65535})),
]
const candidateCache = new Map()
const auditCache = new Map()
export function normalCandidateAudit(typeId) {
  normalCandidates(typeId)
  return {...auditCache.get(typeId)}
}
export function normalCandidates(typeId) {
  if (candidateCache.has(typeId)) return structuredClone(candidateCache.get(typeId))
  if (!normalCategories[1].exerciseIds.includes(typeId)) throw new RangeError('unknown type')
  const out = []
  if (typeId === 'normal-z') {
    for (const z of [-2.25,-1.75,-.25,.25,.75,1.75,2.25]) out.push({a:z,b:z})
    auditCache.set(typeId,{total:out.length,order:0,rounding:0,direct:0,figure:0,accepted:out.length})
    candidateCache.set(typeId,out)
    return structuredClone(out)
  }
  const zs = [.35,.45,.55,.65,.85,.95,1.05,1.15,1.25,1.35,1.45,1.55,1.65,1.75,1.85,1.95,2.05,2.15,2.25,2.35,2.45,2.55,2.65,2.75,2.85,2.95]
  const audit = {total:0,order:0,rounding:0,direct:0,figure:0,accepted:0}
  for (const a of zs) for (const b of typeId === 'normal-interval' ? zs : [a]) {
    audit.total++
    if (typeId === 'normal-interval' && b <= a) { audit.order++; continue }
    const lo = typeId === 'normal-interval' ? -a : a
    const value = typeId === 'normal-interval' ? normalInterval(lo,b) : normalSurvival(a)*(typeId === 'normal-two-tail' ? 2 : 1)
    const tableValue = typeId === 'normal-interval' ? normalTableValue(b)-(1-normalTableValue(a))
      : (1-normalTableValue(a))*(typeId === 'normal-two-tail' ? 2 : 1)
    if (round(value) !== round(tableValue)) { audit.rounding++; continue }
    const table = normalLookup(typeId === 'normal-interval'
      ? [a,b,Number((a-.1).toFixed(2)),Number((b+.1).toFixed(2))]
      : [a,Number((a-.1).toFixed(2)),Number((a+.1).toFixed(2))])
    if (table.rows.some(row => row.values.some(cell => Number(cell) === round(tableValue)))) { audit.direct++; continue }
    if (figureReveals(lo,b,typeId === 'normal-interval' ? 'interval' : typeId === 'normal-tail' ? 'tail' : 'two',tableValue)) { audit.figure++; continue }
    out.push({a:lo,b})
  }
  audit.accepted=out.length
  auditCache.set(typeId,audit)
  candidateCache.set(typeId,out)
  return structuredClone(out)
}
export function generateNormalExercise(typeId,input) {
  if (typeId === 'normal-judgment') {
    if (!Number.isInteger(input) || input < 0 || input > 3) throw new RangeError('invalid index')
    return structuredClone(judgments[input])
  }
  if (!Number.isInteger(input) || input < 1 || input > 65535) throw new RangeError('invalid seed')
  const candidates = normalCandidates(typeId)
  const {a,b} = candidates[(input-1)%candidates.length]
  const mu = 80, sigma = 4, x = mu+a*sigma, y = mu+b*sigma
  if (typeId === 'normal-z') return numeric('長さは平均80 mm、標準偏差4 mmの正規分布に従うとみなせます。'+x+' mmを標準化してください。',a,'Z','',
    ['Z＝('+x+'−80)/4＝'+a+'です。単位はありません。'],[std],'平均との差と標準偏差を確認しましょう。')
  const interval = typeId === 'normal-interval', two = typeId === 'normal-two-tail'
  const za = Math.abs(a), zb = Math.abs(b)
  const value = interval ? normalTableValue(b)-(1-normalTableValue(za)) : (1-normalTableValue(za))*(two ? 2 : 1)
  const label = interval ? 'P('+x+'≤X≤'+y+')' : two ? 'P(|X−80|≥'+(x-80)+')' : 'P(X≥'+x+')'
  const prompt = '長さX（mm）は平均80、標準偏差4の正規分布に従うとみなせます。'+label+'を表の値から小数第4位まで求めてください。'
  const steps = interval ? ['両端のZは'+a+'と'+b+'です。','Φ('+b+')＝'+normalTableValue(b).toFixed(4)+'、Φ(−'+za+')＝1−'+normalTableValue(za).toFixed(4)+'です。','差は'+round(value).toFixed(4)+'です。']
    : ['標準化すると z＝'+za+'です。','右裾は1−'+normalTableValue(za).toFixed(4)+'です。',two ? '左右を足して'+round(value).toFixed(4)+'です。' : '右裾は'+round(value).toFixed(4)+'です。']
  return numeric(prompt,round(value),label,'',steps,[prob,std],'境界の標準化と表の示す面積を確認しましょう。',
    normalLookup(interval ? [za,zb,Number((za-.1).toFixed(2)),Number((zb+.1).toFixed(2))] : [za,Number((za-.1).toFixed(2)),Number((za+.1).toFixed(2))]))
}
