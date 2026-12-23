const id = 'law-large-numbers-clt'
const mean='repeated-mean', law='law-of-large-numbers', clt='clt-statement', dist='sampling-distribution', mis='misconceptions'
const refs = sections => sections.map(s=>id+'#'+s)
const choice = (prompt, choices, answer, explanation, sections, mistakes) => ({
  type:'choice',prompt,choices,answer,solution:explanation,steps:[explanation],reviewSectionRefs:refs(sections),
  choiceFeedback:choices.flatMap((_,i)=>i===answer?[]:[{choiceIndex:i,misconception:mistakes[i],reviewSectionRefs:refs(sections)}]),
})
const numeric = (prompt, answer, label, steps, sections, hint) => ({
  type:'numeric',prompt,fields:[{label,unit:'',roundingDigits:4}],answers:[String(answer)],
  steps,solution:steps.at(-1),reviewSectionRefs:refs(sections),numericErrorHint:hint,
})
const judgments = [
  choice('独立で同じ分布に従う測定値が有限の期待値を持ちます。標本平均と母平均の差の大きさについて、大数の法則が述べることを選んでください。',
    ['平均との差は毎回小さくなる。','差が固定幅を超える確率は0に近づく。','有限回で平均との差は必ず0になる。'],1,
    '固定した幅を超える確率が、標本の大きさとともに0に近づきます。',[law],
    ['一つの列が単調に近づく保証を確認しましょう。','','確率の極限と有限回の保証を区別しましょう。']),
  choice('一組ごとにランダムに決まるずれが、その組の全観測に同じように加わります。ずれは一定ではなく、元の独立な観測値と独立です。独立同分布の定理を使う前に何を確認しますか。',
    ['観測数だけを増やす。','共通誤差による依存を調べる。','平均が正なら条件を満たす。'],1,
    '同じランダムなずれが各観測に加わるため、観測間に依存が生じます。固定した定数を独立な観測値に加えるだけなら独立性は保たれます。',[mis],
    ['観測数は独立性を保証しません。','','平均の符号から独立性は判断できません。']),
  choice('独立同分布で分散が有限かつ正です。通常の中心極限定理が近似する分布を選んでください。',
    ['個々の観測値の分布。','標準化した標本平均の分布。','母平均の分布。'],1,
    '標準化した標本平均の分布が標準正規分布に近づきます。',[clt,dist],
    ['個々の観測値の分布は変わりません。','','母平均はこのモデルでは固定した値です。']),
  choice('強く右に偏る母集団で n＝30 の標本平均を扱います。正規近似について選んでください。',
    ['常に十分な近似精度がある。','反復回数とともに標本数も増える。','近似精度は分布と目的に依存する。'],2,
    '必要な標本数は母集団の形や求める確率の領域にも依存します。',[mis],
    ['30はすべての分布に共通する保証ではありません。','反復回数と一標本の観測数を区別しましょう。','']),
]
const fixed = [
  ['mean-calculation',mean,numeric('観測値が 3、7、5、9 のとき標本平均を求めてください。',6,'標本平均',['合計は24です。','24/4＝6です。'],[mean],'観測数と合計を確認しましょう。')],
  ['lln-condition',law,choice('同じ分布の測定値を独立に得ます。ここで扱う大数の法則の条件を選んでください。',
    ['有限の期待値を持つ。','すべて同じ値でなければならない。','分布が必ず正規分布である。'],0,
    'ここで扱う法則は独立同分布と有限の期待値を仮定します。',[law],
    ['','同じ値をとる必要はありません。','正規分布は必要ありません。'])],
  ['lln-claim',law,choice('標本数を増やしたときの一つの観測列について選んでください。',
    ['平均と母平均の差は必ず毎回小さくなる。','平均が一度母平均から遠ざかることもある。','有限回で必ず一致する。'],1,
    '確率収束は一つの列の単調な変化を保証しません。',[law],
    ['一つの列での単調性を考えましょう。','','有限回での一致と極限の違いを確認しましょう。'])],
  ['standard-error',clt,numeric('母標準偏差が12 gの独立同分布の観測を36個取ります。標本平均の標準誤差をgで求めてください。',2,'標準誤差（g）',['√36＝6です。','12/6＝2 gです。'],[clt],'標準偏差と標本数を使う演算を確認しましょう。')],
  ['standardized-mean',clt,numeric('母平均50、母標準偏差8の母集団から独立に16個を抽出し、標本平均は47でした。標準化した平均を求めてください。',-1.5,'標準化平均',['標準誤差は8/√16＝2です。','(47−50)/2＝−1.5です。'],[clt],'平均との差の符号と標準誤差を確認しましょう。')],
  ['distribution-role',dist,choice('同じ標本数で抽出を繰り返し、毎回の平均を記録しました。この記録の分布が表すものを選んでください。',
    ['個々の観測値の分布。','標本平均の分布。','標本数の分布。'],1,
    '各回から一つの平均を得て、そのばらつきを調べています。',[dist],
    ['記録した値は個々の観測値でしょうか。','','各回の標本数は固定されています。'])],
  ['finite-sample',mis,choice('分布が強く偏る工程で、標本数を増やして正規近似を検討します。適切な説明を選んでください。',
    ['n＝30なら必ず正確である。','目的と分布の形を確認する。','反復回数だけ増やせば標本数も増える。'],1,
    '近似の精度は分布の形や対象とする確率に依存します。',[mis],
    ['一律の標本数で精度を保証できるか考えましょう。','','反復回数と一標本の観測数を区別しましょう。'])],
  ['normal-exact',mis,choice('独立な観測値が同じ正規分布に従います。標本平均の分布について選んでください。',
    ['有限の n でも正規分布に従う。','n が30以上のときだけ正規分布に従う。','観測数に関係なく母分布と同じ分散を持つ。'],0,
    '独立な正規変数の和と平均は正規分布に従います。平均の分散は σ²/n です。',[mis,clt],
    ['','正規性は有限の n でも成立します。','平均の分散と個々の観測値の分散を確認しましょう。'])],
]
function fixedDefinition([exerciseId,sectionId,q]) {
  const response=q.type==='choice'?{type:'choice',choices:q.choices.map((text,i)=>({id:'choice-'+i,text}))}
    :{type:'numeric',fields:q.fields.map((f,i)=>({id:'answer-'+(i+1),...f}))}
  const evaluation=q.type==='choice'?{type:'choice',correctChoiceId:'choice-'+q.answer}
    :{type:'numeric',answers:q.answers.map((expected,i)=>({fieldId:'answer-'+(i+1),expected,roundingDigits:4}))}
  const solution={explanation:q.solution,steps:q.steps,...(q.numericErrorHint?{numericErrorHint:q.numericErrorHint}:{}),
    ...(q.choiceFeedback?{choiceFeedback:q.choiceFeedback.map(({choiceIndex,...rest})=>({choiceId:'choice-'+choiceIndex,...rest}))}:{})}
  return {lessonId:id,exerciseId,revision:1,...(q.type==='numeric'?{answerEditPolicy:'clear-feedback'}:{}),
    placement:{kind:'section',sectionId},generation:{kind:'fixed',question:{display:{prompt:q.prompt,response,reviewSectionRefs:q.reviewSectionRefs},evaluation,solution}}}
}
export const llnInlineDefinitions = fixed.map(fixedDefinition)
export const llnCategories = [
  {id:'lln-judgment',title:'定理の条件判断',exerciseIds:['lln-judgment']},
  {id:'lln-calculation',title:'標準化と標準誤差',exerciseIds:['lln-standard-error','lln-standardize']},
]
export const llnTypes = [
  {typeId:'lln-judgment',mode:'index',minimum:0,maximum:3},
  ...llnCategories[1].exerciseIds.map(typeId=>({typeId,mode:'seed',minimum:1,maximum:65535})),
]
export function generateLlnExercise(typeId,input) {
  if (typeId==='lln-judgment') {
    if (!Number.isInteger(input)||input<0||input>3) throw new RangeError('invalid index')
    return structuredClone(judgments[input])
  }
  if (!Number.isInteger(input)||input<1||input>65535) throw new RangeError('invalid seed')
  const sigma=[2,3,4,5,6,8,10][(input-1)%7]
  const root=[2,3,4,5,6,8,10][Math.floor((input-1)/7)%7]
  const mu=[30,45,60,75,90][Math.floor((input-1)/49)%5]
  const se=sigma/root, n=root*root
  if (typeId==='lln-standard-error') return numeric(
    '独立同分布の測定値の母標準偏差は'+sigma+' g、標本数は'+n+'です。標準誤差を小数第4位まで求めてください。',
    Number(se.toFixed(4)),'標準誤差（g）',['√'+n+'＝'+root+'です。',sigma+'/'+root+' ≈ '+se.toFixed(4)+' gです。'],[clt],'標準偏差と標本数を使う演算を確認しましょう。')
  if (typeId==='lln-standardize') {
    const z=[-2,-1.5,-.5,.5,1.5,2][Math.floor((input-1)/245)%6]
    const observed=mu+z*se
    return numeric('独立同分布の測定値の母平均は'+mu+' g、母標準偏差は'+sigma+' gです。標本数'+n+'、標本平均'+Number(observed.toFixed(8))+' gの標準化平均を小数第4位まで求めてください。',
      Number(((Number(observed.toFixed(8))-mu)/se).toFixed(4)),'標準化平均',
      ['標準誤差は '+sigma+'/'+root+' gです。','(標本平均−母平均)/標準誤差 ≈ '+z+'です。'],[clt],
      '平均との差の符号と標準誤差を確認しましょう。')
  }
  throw new RangeError('unknown type')
}
