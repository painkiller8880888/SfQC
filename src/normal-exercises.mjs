import { normalCdf, normalSurvival, normalInterval, normalTableValue, standardize } from './normal-distribution.mjs'

const lessonId = 'normal-distribution'
const refs = ids => ids.map(id => id.includes('#') ? id : lessonId + '#' + id)
const model = 'normal-model', std = 'standardization', prob = 'probability-calc', check = 'normality-check'
const choice = (prompt, choices, answer, steps, sections, feedback, table) => ({
  type: 'choice', prompt, choices, answer, steps, solution: '', reviewSectionRefs: refs(sections),
  choiceFeedback: choices.flatMap((_, choiceIndex) => choiceIndex === answer ? [] : [{
    choiceIndex, misconception: feedback[choiceIndex][0], reviewSectionRefs: refs(feedback[choiceIndex][1]),
  }]), ...(table ? { table } : {}),
})
const numeric = (prompt, answer, label, unit, steps, sections, hint, table, solution) => ({
  type: 'numeric', prompt, fields: [{label, unit, roundingDigits: 4}], answers: [String(answer)],
  steps, solution, reviewSectionRefs: refs(sections), numericErrorHint: hint,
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
function tableExcerpt(rows, cols) {
  return {
    caption:'下側累積確率 Φ(z)＝P(Z≤z)（表の抜粋、小数第4位）',
    rowHeaderLabel:'z（小数第1位まで）',
    columnLabels:cols.map(c=>'第2位 '+c),
    rows:rows.map(r=>({label:(r/10).toFixed(1), values:cols.map(c=>normalCdf((r*10+c)/100).toFixed(4))})),
  }
}
const tailExcerpt = tableExcerpt([3,7,12,16,18,23,28],[0,2,5,6,8,9])
const intervalExcerpt = tableExcerpt([1,4,5,8,11,15,19,22],[0,1,2,3,4,5,6,7,8,9])
const round = n => Number(n.toFixed(4))
const decimal = n => Number(n.toFixed(4))
const fixedRegions = [
  ['tail',1.25],['tail',1.75],['tail',1.5],['tail',3],
  ['two',2],['two',1.5],['two',2.5],
  ['interval',-.5,1.5],['interval',-1,1],['interval',-.75,1.25],['interval',-1.5,1.5],
]
function overlapsExample(mode,a,b) {
  const near = (x,y) => Math.abs(x-y)<1e-9
  return fixedRegions.some(([m,l,r]) => {
    if (mode===m && mode!=='interval') return near(Math.abs(a),l)
    if (mode===m && mode==='interval') return (near(a,l)&&near(b,r)) || (near(-b,l)&&near(-a,r))
    if (mode==='two' && m==='interval') return near(l,-a)&&near(r,a)
    if (mode==='interval' && m==='two') return near(a,-l)&&near(b,l)
    return false
  })
}
function variedLookup(zs, index) {
  const targets = zs.map(z=>Math.round(Math.abs(z)*100))
  const rows = targets.map(n=>Math.floor(n/10))
  const cols = targets.map(n=>n%10)
  // Use different positions for the requested cells, preserving ascending table order.
  for (const offset of [[-2,-1],[1,2],[-1,1]][index%3]) {
    const r=Math.max(0,rows[index%rows.length]+offset)
    if (!rows.includes(r)) rows.push(r)
  }
  for (const offset of [[-3,-1],[1,3],[-2,2]][Math.floor(index/3)%3]) {
    const c=cols[index%cols.length]+offset
    if (c>=0 && c<=9 && !cols.includes(c)) cols.push(c)
  }
  const rs=[...new Set(rows)].sort((a,b)=>a-b), cs=[...new Set(cols)].sort((a,b)=>a-b)
  return {caption:'下側累積確率 Φ(z)＝P(Z≤z)（小数第4位）',rowHeaderLabel:'z（小数第1位まで）',
    columnLabels:cs.map(c=>'第2位 '+c),
    rows:rs.map(r=>({label:(r/10).toFixed(1),values:cs.map(c=>normalCdf((r*10+c)/100).toFixed(4))}))}
}
function ambiguousLookup(table, mode, a, b, answer) {
  const cells=table.rows.flatMap(row=>row.values.map((value,i)=>({
    z:Math.round(Number(row.label)*100)+Number(table.columnLabels[i].slice(-1)), value:Number(value),
  })))
  const az=Math.round(Math.abs(a)*100), bz=Math.round(Math.abs(b)*100)
  if (mode!=='interval') return cells.some(c=>c.z!==az && round((1-c.value)*(mode==='two'?2:1))===round(answer))
  // Swapping the two magnitudes gives the same sum by symmetry.
  return cells.some(l=>cells.some(r=>!((l.z===az && r.z===bz) || (l.z===bz && r.z===az))
    && round(r.value-(1-l.value))===round(answer)))
}
// Include all numeric probabilities displayed by the interactive figures, including
// complements and the mass outside the plotted range.
const figureValues = new Set()
function recordFigureValue(p) {
  if (p >= .0001 && p <= .9999) figureValues.add(p.toFixed(4))
}
for (const mu of [24,25,26]) for (const sd of [.2,.5,1])
  for (let i=0;i<32;i++) for (let j=i;j<32;j++) {
    const a=(Number((22.03+.19*i).toFixed(2))-mu)/sd
    const b=(Number((22.03+.19*j).toFixed(2))-mu)/sd
    recordFigureValue(normalInterval(a,b))
  }
for (const mu of [24,25,26]) for (const sd of [.2,.5,1])
  recordFigureValue(normalCdf((22-mu)/sd) + normalSurvival((28-mu)/sd))
for (let i=0;i<16;i++) for (const mode of ['right','left','two','middle']) {
  const z=i/5
  const p=mode==='two' ? 2*normalSurvival(z) : mode==='middle' ? normalInterval(-z,z)
    : mode==='left' ? normalCdf(-z) : normalSurvival(z)
  recordFigureValue(p)
  recordFigureValue(1-p)
}
for (const p of [0,1,.5,.00006,.0035,.6827,.7569,.5774,.0455,.0591]) figureValues.add(p.toFixed(4))
function figureReveals(answer) { return figureValues.has(answer.toFixed(4)) }
const fixed = [
  choice('ボルトの長さは平均30.0 mm、標準偏差0.5 mmの正規分布に従うとみなせます。30.0 mmでの密度は約0.80（1/mm）です。真の長さがちょうど30.0 mmになる確率を選んでください。',
    ['0.80。密度が点の確率を表す。','0。幅0の点の面積は0。','0.80。密度に1 mmを掛ける。','0.20。1から密度を引く。'],1,
    ['密度の単位は1/mmです。','点の幅は0なので、連続モデルでの点確率は0です。'],[model,'random-variables#distribution'],
    [['0.80は密度の高さで、単位は1/mmです。点の確率は区間の面積から考えます。',[model]],null,
      ['1 mmを掛けると幅のある別の区間を考えることになります。密度が一定でなければ、その積は区間の正確な面積にもなりません。',[model]],
      ['密度には1/mmの単位があり、確率1から引けません。',[model]]]),
  choice('平均20.0 mmの二つの正規工程P、Qの標準偏差はそれぞれ0.1 mm、0.4 mmです。分布の形を選んでください。',
    ['Pは高く狭い。Qは低く広い。','Pは低く広い。Qは高く狭い。','PもQも高く狭い。','PもQも低く広い。'],0,
    ['平均が同じなので中心は同じです。','標準偏差が小さいPは狭く高く、どちらの面積も1です。'],[model],
    [null,['Pの標準偏差はQより小さく、広がりは小さくなります。',[model]],['Qの標準偏差はPより大きいので、同じ広がりにはなりません。',[model]],['Pの標準偏差はQより小さいので、同じ広がりにはなりません。',[model]]]),
  numeric('金属板の厚さは平均12.0 mm、標準偏差0.4 mmの正規分布に従うとみなせます。11.5 mmの標準化した値Zを符号付きで求めてください。',-1.25,'Z','',
    ['Z＝(11.5−12.0)/0.4＝−1.25です。単位はありません。'],[std],'平均との差と標準偏差の使い方を確認しましょう。'),
  choice('平均80.0 mm、標準偏差2.5 mmの部品で、長さ84.0 mmの標準化した値Zを次のように求めました。前の段階で得た値を使ったものとして、Zを求める操作として最初に誤った段階を選んでください。段階1：平均からのずれは84.0−80.0＝4.0 mm。段階2：標準偏差はσ＝2.5 mm。段階3：ずれとσを使い、4.0×2.5＝10.0。段階4：段階3の値を使ってZ＝10.0とする。',
    ['段階1','段階2','段階3','段階4'],2,
    ['段階1のずれは4.0 mm、段階2の標準偏差は2.5 mmです。','段階3では標準化のためにずれを標準偏差で割ります。4.0 mm/2.5 mm＝1.6です。','段階4は段階3の値を移しています。最初の誤りは段階3の演算です。'],[std],
    [['84.0−80.0は平均からのずれです。この引き算は合っています。',[std]],['標準偏差は問題文と一致しています。',[std]],null,['段階4は段階3の値を使っています。最初にずれと標準偏差を結び付けた演算を確認しましょう。',[std]]]),
  numeric('ねじの長さSは平均30.0 mm、標準偏差0.5 mmの正規分布に従うとみなせます。30.625 mm以上になる確率を表の値で求めてください。',.1056,'P(S≥30.625)','',
    ['Z＝(30.625−30.0)/0.5＝1.25です。','表からΦ(1.25)＝0.8944、右裾は1−0.8944＝0.1056です。'],[prob,std],'標準化と右側の面積を確認しましょう。',tailExcerpt),
  numeric('抵抗値Rは平均100 Ω、標準偏差5.0 Ωの正規分布に従うとみなせます。97.5 Ω以上107.5 Ω以下になる確率を表の値で求めてください。',.6247,'P(97.5≤R≤107.5)','',
    ['下端は(97.5−100)/5＝−0.5、上端は(107.5−100)/5＝1.5です。','Φ(−0.5)＝1−0.6915＝0.3085です。区間は0.9332−0.3085＝0.6247です。'],[prob,std],'両端の標準化と累積確率の引く順序を確認しましょう。',intervalExcerpt),
  choice('P(|Z|≥2)を表のΦ(2.00)＝0.9772から求めると0.0456です。丸め前の値から小数第4位に丸めると0.0455です。両者について選んでください。',
    ['表の計算だけが正しく、丸め前の計算は誤り。','丸め前の計算だけが正しく、表の計算は誤り。','両方とも計算が誤り。','両方とも指定された方法では正しく、丸めで差が出る。'],3,
    ['表のΦ(2)＝0.9772は、丸め前の約0.977249868より約0.00004987小さい値です。','1から引くと、表からの片側確率0.0228は、丸め前の約0.022750132より約0.00004987大きくなります。','両側では2倍するため、差も約0.0000997になります。表からは0.0456、丸め前からは約0.045500264を丸めて0.0455です。','指定された値を使い、最後に必要な桁へ丸めます。'],[prob],
    [['表の値と丸め前の値が何桁まで同じか、表の値を丸め前の値として扱っていないか確認しましょう。',[prob]],['問題がそれぞれに指定した値を確認し、使った値と照らしましょう。',[prob]],['片側を求める引き算と両側を求める2倍で、丸めの影響がどう変わるか考えましょう。',[prob]],null]),
  choice('工程の記録は、A 外径は連続測定で時期別の形が似ている、B 厚さは連続測定で左右対称に近い、C 不適合品数は0が多く右に長く伸びる、D 温度は連続測定で上下限から離れている、です。正規近似の影響を特に確認したい記録と理由を選んでください。',
    ['A。正規近似を見直す。時期別の形が似ているため。','B。正規近似を見直す。左右対称に近いため。','C。正規近似を見直す。個数が0に集まり右に伸びるため。','D。正規近似を見直す。上下限から離れているため。'],2,
    ['不適合品の個数は離散的で、右に偏った形です。','他の連続測定値も形や工程の安定性を確認してからモデルを使います。'],[check],
    [['時期別の形が似ていること自体は、正規分布との違いを示しません。',[check]],['左右対称に近いことだけでは正規分布との違いを示せません。',[check]],null,['上下限から離れていること自体は、近似の問題を示しません。',[check]]]),
  choice('平均10.0 mm、標準偏差0.2 mmの正規モデルではP(9.8≤X≤10.2)≈0.6827です。独立に抜き取った100個のうち72個が区間内でした。解釈を選んでください。',
    ['0.6827はモデルの確率、0.72は観測割合。差だけではモデルの正誤は決まらない。',
      '0.6827はモデルの確率、0.72は観測割合。差があるのでモデルは誤りである。',
      '0.6827は観測割合、0.72はモデルの確率。値が近いのでモデルは正しい。',
      '0.6827は観測割合、0.72はモデルの確率。両者は同じ意味の値である。'],0,
    ['モデルの確率は仮定の下での見込みです。','標本割合は72/100＝0.72で、偶然にも変動します。形や時期も確認します。'],[check],
    [null,['値の差を判断するとき、有限個の記録の割合にはどんな変動がありうるか考えましょう。',[check]],['値の近さを根拠にするとき、分布の形や工程の安定性も確認したか考えましょう。',[check]],['二つの値がモデルの仮定と100個の記録のどちらから得られたか確かめましょう。',[check,model]]]),
]
const fixedSummaries = [
  '連続モデルでは一点の確率を面積で考えます。密度の高さとは区別します。',
  '平均は中心を、標準偏差は広がりと高さを決めます。',
  '標準化した値の符号は平均からの位置を表します。',
  '標準化では平均との差を標準偏差で割ります。',
  '片側の確率は標準化した境界と累積表から求められます。',
  '区間の確率は両端の累積確率の差です。',
  '表の丸めは両側確率の最終桁にも影響します。',
  '離散性や偏りがある記録では正規近似の影響を確かめます。',
  'モデルの確率と観測割合は別の量です。割合には偶然の変動もあります。',
]
fixed.forEach((q,i)=>{q.solution=fixedSummaries[i]})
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
  return {lessonId, exerciseId:inlineIds[i][0], revision:1, ...(q.type === 'numeric' ? {answerEditPolicy:'clear-feedback'} : {}), placement:{kind:'section', sectionId:inlineIds[i][1]},
    generation:{kind:'fixed', question:{display:{prompt:q.prompt,response,reviewSectionRefs:q.reviewSectionRefs,...(q.table ? {table:q.table} : {})},evaluation,solution}}}
})
const judgments = [
  choice('Z＝(X−μ)/σ について正しい説明を選んでください。',['Z＝0はX＝0を表す。','Zが負ならXは平均より小さい。','Zの単位はXの単位と同じ。','Zが大きいほど平均に近い。'],1,
    ['差を正の標準偏差で割るので符号が保たれます。単位は消えます。'],[std],
    [['Z＝0なら、Xは平均と同じです。',[std]],null,['Xと平均の差と標準偏差の単位を、割り算の前後で確認しましょう。',[std]],['Zの符号と絶対値がそれぞれ何を表すか確かめましょう。',[std]]]),
  choice('表はP(0≤Z≤z)を示します。z＝1.75以上の確率の求め方を選んでください。',['0.4599をそのまま使う。','1−0.4599を使う。','0.5＋0.4599を使う。','0.5−0.4599を使う。'],3,
    ['表の0.4599は0から1.75までの面積です。右半分0.5から引くと0.0401です。'],[prob],
    [['表の値は0から正の境界までの面積です。境界より右の裾は含みません。',[prob]],['表が示すのは全体からの面積ではありません。右半分の面積と区別しましょう。',[prob]],['0から境界までの面積を足すと、右の裾以外の面積が増えてしまいます。',[prob]],null],normalLookup([1.75],'area')),
  choice('安定した工程で正規モデルから規格外確率0.0013を求めました。実際の規格外割合について選んでください。',['モデルと同じなので、実際の割合も0.0013になる。','確率が小さいので、実際の規格外は起こらない。','モデルの見込みなので、実際の割合は変動しうる。'],2,
    ['モデルの確率は仮定に依存します。観測割合には偶然の変動もあります。'],[check],
    [['有限個の記録で、割合が毎回同じになるか考えましょう。',[check]],['確率の小ささと、規格外が起こりうるかを分けて考えましょう。',[model]],null]),
  choice('一つは正規モデル、もう一つはP(X＝5)>0の離散モデルです。それぞれでP(X<5)とP(X≤5)の関係を選んでください。',['両方とも等しい。','両方とも異なる。','正規モデルでは等しく、離散モデルでは異なる。','正規モデルでは異なり、離散モデルでは等しい。'],2,
    ['正規モデルではP(X＝5)＝0です。P(X≤5)とP(X<5)は等しくなります。','P(X≤5)−P(X<5)＝P(X＝5)です。指定された離散モデルでは点確率が正なので、等号を含めた確率が大きくなります。左右対称かどうかでは決まりません。'],[model],
    [['離散モデルでX＝5となる確率を問題文から確認し、＜を≤に変えると何が加わるか考えましょう。',[model]],['正規モデルでX＝5となる確率を点の幅から考え、二つの事象の差を確認しましょう。',[model]],null,['両モデルそれぞれでP(X＝5)を確かめ、＜を≤に変えたときに加わる確率を考えましょう。左右対称かどうかだけで判断できるかも確認しましょう。',[model]]]),
]
const judgmentSummaries = [
  '標準化した値の符号と単位を区別します。',
  '表が示す面積の範囲を確認して片側の確率を求めます。',
  '観測割合はモデルの見込みと一致するとは限りません。',
  '境界に正の確率があるかで、不等号に等号を含めたときの差が決まります。',
]
judgments.forEach((q,i)=>{q.solution=judgmentSummaries[i]})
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
  const zs = [.32,.47,.58,.63,.84,.96,1.07,1.18,1.24,1.36,1.43,1.56,1.67,1.76,1.88,1.97,2.08,2.17,2.28,2.37,2.46,2.57,2.68,2.77,2.86,2.97]
  const audit = {total:0,order:0,rounding:0,direct:0,ambiguous:0,figure:0,example:0,accepted:0}
  for (const a of zs) for (const b of typeId === 'normal-interval' ? zs : [a]) {
    audit.total++
    if (typeId === 'normal-interval' && b <= a) { audit.order++; continue }
    const lo = typeId === 'normal-interval' || typeId === 'normal-tail' ? -a : a
    if (overlapsExample(typeId==='normal-interval'?'interval':typeId==='normal-two-tail'?'two':'tail',lo,b)) { audit.example++; continue }
    const value = typeId === 'normal-interval' ? normalInterval(lo,b) : normalSurvival(a)*(typeId === 'normal-two-tail' ? 2 : 1)
    const tableValue = typeId === 'normal-interval' ? normalTableValue(b)-(1-normalTableValue(a))
      : (1-normalTableValue(a))*(typeId === 'normal-two-tail' ? 2 : 1)
    if (round(value) !== round(tableValue)) { audit.rounding++; continue }
    const table = variedLookup(typeId === 'normal-interval' ? [a,b] : [a],out.length)
    if (table.rows.some(row => row.values.some(cell => Number(cell) === round(tableValue)))) { audit.direct++; continue }
    const mode=typeId==='normal-interval'?'interval':typeId==='normal-two-tail'?'two':'tail'
    if (ambiguousLookup(table,mode,lo,b,tableValue)) { audit.ambiguous++; continue }
    if (figureReveals(tableValue)) { audit.figure++; continue }
    out.push({a:lo,b:typeId==='normal-tail'?lo:b})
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
  const mu = [42,65,83,110,125][(input-1)%5], sigma = [2,3,5,8][Math.floor((input-1)/5)%4]
  const x = decimal(mu+a*sigma), y = decimal(mu+b*sigma)
  if (typeId === 'normal-z') return numeric('長さは平均'+mu+' mm、標準偏差'+sigma+' mmの正規分布に従うとみなせます。'+x+' mmを標準化してください。',a,'Z','',
    ['Z＝('+x+'−'+mu+')/'+sigma+'＝'+a+'です。単位はありません。'],[std],'平均との差の符号と、標準偏差を使う演算を確認しましょう。',undefined,'標準化した値は平均との差を標準偏差の個数で表します。')
  const interval = typeId === 'normal-interval', two = typeId === 'normal-two-tail'
  const za = Math.abs(a), zb = Math.abs(b)
  const value = interval ? normalTableValue(b)-(1-normalTableValue(za)) : (1-normalTableValue(za))*(two ? 2 : 1)
  const label = interval ? 'P('+x+'≤X≤'+y+')' : two ? 'P(|X−'+mu+'|≥'+decimal(a*sigma)+')' : 'P(X≤'+x+')'
  const prompt = '長さX（mm）は平均'+mu+'、標準偏差'+sigma+'の正規分布に従うとみなせます。'+label+'を表の値から小数第4位まで求めてください。'
  const steps = interval ? ['両端のZは'+a+'と'+b+'です。','Φ('+b+')＝'+normalTableValue(b).toFixed(4)+'、Φ(−'+za+')＝1−'+normalTableValue(za).toFixed(4)+'です。','差は'+round(value).toFixed(4)+'です。']
    : two ? ['標準化した境界の大きさは '+za+' です。','右裾は1−'+normalTableValue(za).toFixed(4)+'です。','左右を足して'+round(value).toFixed(4)+'です。']
      : ['標準化すると Z≤'+String(a).replace('-','−')+' です。','対称性より Φ('+String(a).replace('-','−')+')＝1−Φ('+za+')＝1−'+normalTableValue(za).toFixed(4)+'です。','左裾は'+round(value).toFixed(4)+'です。']
  const hint = interval ? '両端の標準化、負の境界の読み替え、累積確率を引く順序を確認しましょう。'
    : two ? '境界を標準化し、表の値から左右の裾をどう合わせるか確認しましょう。'
      : '境界を標準化した値の符号と、左裾を表から読むときの対称性を確認しましょう。'
  return numeric(prompt,round(value),label,'',steps,[prob,std],hint,
    variedLookup(interval ? [za,zb] : [za], ((input-1)%candidates.length)),
    interval ? '区間の確率は上端と下端の累積確率の差です。' : two ? '対称な両裾の確率を合わせます。' : '負の境界の左裾は対称性を使って正の境界の表から求めます。')
}
