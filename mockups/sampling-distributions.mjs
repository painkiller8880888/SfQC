import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'

export function randomGenerator(seed) {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return (state + 0.5) / 4294967296
  }
}

export function sampleMeans(n, seed = 171, repetitions = 1000) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('n must be positive')
  const random = randomGenerator(seed)
  const result = []
  for (let r = 0; r < repetitions; r++) {
    let sum = 0
    for (let i = 0; i < n; i++) {
      sum += 50 + 4 * Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())
    }
    result.push(sum / n)
  }
  return result
}

// Lanczos approximation to log Gamma for positive arguments.
function logGamma(z) {
  const c = [676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-0.13857109526572012,0.000009984369578019572,0.00000015056327351493116]
  z -= 1
  let a = 0.9999999999998099
  for (let i = 0; i < c.length; i++) a += c[i] / (z + i + 1)
  const t = z + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a)
}
export function density(kind, x, a, b = 2) {
  if (!(a > 0 && b > 0)) throw new RangeError('degrees of freedom must be positive')
  if (kind === 't') {
    return Math.exp(logGamma((a+1)/2)-logGamma(a/2)-0.5*Math.log(a*Math.PI)-(a+1)/2*Math.log1p(x*x/a))
  }
  if (x < 0) return 0
  if (x === 0) {
    if (a < 2) return Infinity
    if (a > 2) return 0
    return kind === 'chi-square' ? 0.5 : 1
  }
  if (kind === 'chi-square') return Math.exp((a/2-1)*Math.log(x)-x/2-a/2*Math.log(2)-logGamma(a/2))
  if (kind === 'f') return Math.exp(a/2*Math.log(a/b)+(a/2-1)*Math.log(x)-(a+b)/2*Math.log1p(a*x/b)-logGamma(a/2)-logGamma(b/2)+logGamma((a+b)/2))
  throw new RangeError('unknown distribution')
}

// Integrate the upper tail with x = cut + u/(1-u), 0 < u < 1.
export function upperProbability(kind, cut, a, b = 2) {
  const steps = 10000
  let sum = 0
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) / steps
    sum += density(kind, cut + u / (1-u), a, b) / (1-u)**2
  }
  return sum / steps
}

const reviews = {
  'population-sample': '母集団は調べたい対象全体、標本はそこから取り出した一部です。抽出方法によって観測値の独立性が変わります。',
  'descriptive-statistics': '標本平均は合計を n で割ります。ここで使う標本分散 S² は偏差平方和を n−1 で割ります。',
  'random-variables': '確率変数は試行の結果に数値を対応させます。標本平均も抽出ごとに値が変わる確率変数です。',
  sampling: '復元抽出では取り出した対象を戻します。非復元抽出では次の抽出の確率が変わります。',
  'normal-distribution': '正規分布は平均を中心に対称です。平均と標準偏差で位置と広がりを表します。',
  'law-large-numbers-clt': '独立同分布で有限かつ正の分散なら、標準化した標本平均は大標本で標準正規分布に近づきます。',
  common: '独立同分布で有限分散なら、標本平均の標準誤差は母標準偏差を √n で割った値です。',
  t: '独立な正規標本で母標準偏差を標本標準偏差に置き換えると、自由度 n−1 の t 分布が得られます。',
  'chi-square': '正規標本の偏差平方和を母分散で割った量は自由度 n−1 のカイ二乗分布に従います。',
  f: '独立なカイ二乗変数をそれぞれの自由度で割った比が F 分布です。'
}
const names = {'population-sample':'母集団と標本','descriptive-statistics':'基本統計量','random-variables':'確率変数',sampling:'サンプリング','normal-distribution':'正規分布','law-large-numbers-clt':'大数の法則と中心極限定理',common:'標本平均の分布',t:'t 分布','chi-square':'カイ二乗分布',f:'F 分布'}
const questions = {
  se: {prompt:'独立同分布で母標準偏差 10 g、n = 25 のとき、標本平均の標準誤差を g で整数で求めてください。',answer:'2',integer:true,hint:'母標準偏差と標本サイズの平方根を確認してください。',solution:'10 ÷ √25 = 2 g です。',refs:['common','population-sample']},
  t: {prompt:'独立な正規標本が n = 8 個あります。母標準偏差が未知のとき、平均を標準化した統計量の分布と自由度を選んでください。',choices:['t 分布、自由度 8','t 分布、自由度 7','F 分布、自由度 7 と 8'],index:1,solution:'標本標準偏差を使う t 統計量の自由度は n−1 = 7 です。',refs:['t'],errors:{0:{hint:'標本サイズをそのまま自由度にすると、標本平均からの偏差の和が 0 になる制約を数えていません。',refs:['descriptive-statistics']},2:{hint:'F 分布は二つの自由度を持つ比に使います。この問題は一つの平均を標準化しています。',refs:['t','f']}}},
  chi: {prompt:'自由度 2 のカイ二乗分布で P(Q > 5) を小数第 3 位まで求めてください。電卓で指数を計算できます。',material:'自由度 2 では x ≥ 0 のとき P(Q > x) = exp(−x/2) です。',answer:'0.0820849986238988',digits:3,hint:'求める領域と指数に代入する境界を確認してください。',solution:'上側確率は exp(−5/2) = exp(−2.5) ≈ 0.082 です。',refs:['chi-square','common']},
  f: {prompt:'独立なカイ二乗変数から作る F 分布の自由度が分子 4、分母 10 のとき、分布の表で指定する順序を選んでください。',choices:['10, 4','14, 14','4, 10'],index:2,solution:'F の自由度は分子、分母の順に指定します。',refs:['f'],errors:{0:{hint:'この順序では分子と分母の自由度が逆になっています。',refs:['f']},1:{hint:'この選択肢は分子と分母の自由度を足した値を両方に使っています。F の表では二つの自由度を別々に使います。',refs:['f','chi-square']}}},
  independent: {prompt:'母標準偏差 12、独立同分布の標本サイズ 36 のとき、標本平均の標準誤差を整数で求めてください。',answer:'2',integer:true,hint:'標本サイズと母標準偏差を確認してください。',solution:'12 ÷ √36 = 2 です。',refs:['common']},
  independent2: {prompt:'独立な正規標本 n = 12、母分散は正とします。偏差平方和を母分散で割った量の分布を選んでください。',choices:['自由度 11 のカイ二乗分布','自由度 12 のカイ二乗分布','自由度 11 の t 分布'],index:0,solution:'偏差平方和を母分散で割ると自由度 n−1 = 11 のカイ二乗分布です。',refs:['chi-square'],errors:{1:{hint:'標本サイズをそのまま自由度にすると、標本平均を求めたことで生じる制約を考慮していません。',refs:['descriptive-statistics','chi-square']},2:{hint:'t 分布を使う統計量は平均を標準化した量です。ここでは偏差平方和を母分散で割っています。',refs:['chi-square','t']}}},
  independent3: {prompt:'自由度 2、2 の F 分布で x = 4 の累積確率を小数第 3 位まで求めてください。P(F ≤ x) = x/(1+x) を使えます。',answer:'0.8',digits:3,hint:'累積確率の式に境界値を代入して確認してください。',solution:'4/(1+4) = 0.800 です。',refs:['f']}
}

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id)
  $('theme').onclick = () => {
    const dark = document.documentElement.dataset.theme !== 'dark'
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    $('theme').textContent = dark ? 'Light に切り替える' : 'Dark に切り替える'
  }
  function histogram() {
    const n = Number($('size').value), values = sampleMeans(n)
    const bins = Array(16).fill(0)
    let outside = 0
    for (const x of values) {
      const i = Math.floor((x-34)/2)
      if (i < 0 || i >= bins.length) outside++
      else bins[i]++
    }
    const max = Math.max(...bins, 1)
    const barHeight = count => count / max * 140
    const barY = count => 178 - barHeight(count)
    $('hist').innerHTML = bins.map((v,i)=>`<rect class="bar" x="${38+i*19}" y="${barY(v)}" width="17" height="${barHeight(v)}"/>`).join('') +
      '<path class="axis" d="M38 32 V178 H342"/><text x="5" y="20">回数</text><text x="33" y="182" text-anchor="end">0</text><text x="34" y="194">34</text><text x="181" y="194">50</text><text x="326" y="194">66</text><text x="116" y="214">標本平均 (g)</text>' +
      `<text class="max-count" x="33" y="${barY(max)+4}" text-anchor="end">${max}</text>`
    $('histText').textContent = `n = ${n}、理論上の標準誤差 = ${(4/Math.sqrt(n)).toFixed(2)} g、範囲外 = ${outside} 回。縦軸の最大目盛りはサイズごとに変わります。`
  }
  $('size').onchange = histogram
  $('resetPlot').onclick = () => { $('size').value = '4'; histogram() }
  histogram()
  for (const fig of document.querySelectorAll('[data-curve]')) {
    const kind = fig.dataset.curve
    const title = names[kind]
    fig.innerHTML = `<h3>${title}の密度</h3><label>自由度${kind==='f'?'（分子）':''} <select class="a"><option>2</option><option>6</option><option>12</option></select></label>
      ${kind==='f'?'<label>分母 <select class="b"><option>2</option><option>6</option><option>12</option></select></label>':''}
      <label>上側の境界 <select class="cut"><option>1</option><option>2</option><option>3</option></select></label>
      <button type="button" class="reset">初期状態に戻す</button>
      <svg viewBox="0 0 360 205" role="img" aria-label="密度と上側領域"></svg>
      <p class="readout"></p>
      <small class="scale"></small><br>
      <small>横軸は統計量、縦軸は密度です。境界線の右側の斜線は表示範囲内の上側領域です。数値の上側確率は表示範囲外も含みます。密度は確率そのものではありません。曲線と確率は数値計算で近似します。操作結果は保存しません。 ${kind==='t'?'横軸の外にも両側の裾が続きます。':'横軸は 0 から表示します。ここで選べる自由度は 2 以上です。自由度が 2 未満の場合、カイ二乗では自由度、F では分子自由度に応じて 0 に近づく密度が発散します。'}</small>`
    const draw = () => {
      const a = +fig.querySelector('.a').value, b = +(fig.querySelector('.b')?.value ?? 2)
      const cut = +fig.querySelector('.cut').value
      const lo = kind === 't' ? -5 : 0, hi = kind === 't' ? 5 : 10
      const points = Array.from({length:201},(_,i)=>{
        const x = lo+(hi-lo)*i/200
        return [x,density(kind,x,a,b)]
      })
      const ymax = Math.ceil(Math.max(...points.map(p=>p[1]))*11)/10
      const pos = ([x,y]) => [55+(x-lo)/(hi-lo)*280,165-y/ymax*135]
      const path = arr => arr.map((p,i)=>`${i?'L':'M'}${pos(p).join(' ')}`).join(' ')
      const tail = [[cut,density(kind,cut,a,b)], ...points.filter(p=>p[0]>cut)]
      const xcut = pos([cut,0])[0]
      const ticks = [0,ymax/2,ymax].map(y=>{
        const py=pos([lo,y])[1]
        return `<path class="axis" d="M50 ${py} H55"/><text x="47" y="${py+4}" text-anchor="end">${Number(y.toFixed(2))}</text>`
      }).join('')
      fig.querySelector('svg').innerHTML = `<defs><pattern id="hatch-${kind}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 L6 0" stroke="var(--accent)" stroke-width="1.5"/></pattern></defs>
        <path d="${path(tail)} L335 165 L${pos(tail[0])[0]} 165 Z" fill="url(#hatch-${kind})"/>
        <path class="axis" d="M55 30 V165 H335 M${xcut} 30 V165"/><path class="curve" d="${path(points)}"/>${ticks}
        <text x="4" y="18">密度</text><text x="55" y="181" text-anchor="middle">${lo}</text><text x="${xcut}" y="181" text-anchor="middle">${cut}</text><text x="335" y="181" text-anchor="middle">${hi}</text><text x="175" y="199" text-anchor="middle">統計量</text>`
      fig.querySelector('.readout').textContent = `境界 x = ${cut}、密度 = ${density(kind,cut,a,b).toFixed(4)}、上側確率 P(X > ${cut}) ≈ ${upperProbability(kind,cut,a,b).toFixed(4)}。表示範囲 ${lo}〜${hi}。`
      fig.querySelector('.scale').textContent = `縦軸の目盛 ${[0,ymax/2,ymax].map(y=>Number(y.toFixed(2))).join('、')}。`
    }
    fig.querySelectorAll('select').forEach(el=>el.onchange=draw)
    fig.querySelector('.reset').onclick=()=>{fig.querySelectorAll('select').forEach(el=>el.selectedIndex=0);draw()}
    draw()
  }
  let current = 0, source = null
  const ids = ['independent','independent2','independent3']
  function review(id, trigger) {
    source = trigger
    $('reviewText').textContent = reviews[id]
    $('reviewTitle').textContent = names[id] + ' の復習'
    $('review').hidden = false
    $('reviewTitle').focus()
  }
  function closeReview() {
    $('review').hidden = true
    source = null
  }
  function closeReviewFor(container) {
    if (!source || !container.contains(source)) return false
    closeReview()
    return true
  }
  $('back').onclick = () => {
    const target = source
    closeReview()
    if (target?.isConnected) target.focus()
  }
  function link(id) {
    const b = document.createElement('button')
    b.type='button'; b.textContent=names[id]+' を復習'
    b.onclick=()=>review(id,b)
    return b
  }
  for (const id of ['population-sample','descriptive-statistics','random-variables']) $('prereqs').append(link(id))
  document.querySelectorAll('[data-related]').forEach(el=>el.dataset.related.split(' ').forEach(id=>el.append(link(id))))
  function render(el, id) {
    const q = questions[id]
    el.innerHTML = ''
    const prompt = document.createElement('p'); prompt.textContent=q.prompt; prompt.tabIndex=-1; el.append(prompt)
    if (q.material) { const material=document.createElement('p');material.textContent=q.material;el.append(material) }
    const fields = document.createElement('div'); fields.className='choices'; el.append(fields)
    if (q.choices) q.choices.forEach((c,i)=>{
      const label=document.createElement('label'), input=document.createElement('input')
      input.type='radio'; input.name='answer-'+id; input.value=String(i)
      label.append(input,document.createTextNode(c));fields.append(label)
    })
    else {
      const label=document.createElement('label'), input=document.createElement('input')
      label.textContent='回答 '; input.type='text';input.inputMode='decimal';label.append(input);fields.append(label)
    }
    const actions=document.createElement('div');actions.className='actions';el.append(actions)
    const grade=document.createElement('button');grade.textContent='採点する';grade.type='button';actions.append(grade)
    const explain=document.createElement('button');explain.type='button';explain.textContent='解説を見る';actions.append(explain)
    const reset=document.createElement('button');reset.type='button';reset.textContent='やり直す';actions.append(reset)
    const feedback=document.createElement('div');feedback.className='feedback';el.append(feedback)
    const solution=document.createElement('p');solution.hidden=true;solution.textContent=q.solution;el.append(solution)
    explain.onclick=()=>{solution.hidden=!solution.hidden;explain.textContent=solution.hidden?'解説を見る':'解説を閉じる'}
    reset.onclick=()=>{
      const closed = closeReviewFor(feedback)
      fields.querySelectorAll('input').forEach(i=>{i.checked=false;if(i.type==='text')i.value=''})
      feedback.replaceChildren();solution.hidden=true;explain.textContent='解説を見る'
      if (closed) reset.focus()
    }
    grade.onclick=()=>{
      solution.hidden=true;explain.textContent='解説を見る'
      const selected=fields.querySelector('input:checked')
      const raw=fields.querySelector('input[type=text]')?.value.trim()
      const closed = closeReviewFor(feedback)
      feedback.replaceChildren();feedback.className='feedback'
      if (closed) grade.focus()
      const field = q.integer ? {id:'value',integer:true,roundingDigits:0} : {id:'value',roundingDigits:q.digits}
      const expected = {fieldId:'value',expected:q.answer,roundingDigits:field.roundingDigits,...(q.integer?{integer:true}:{})}
      const result = q.choices ? null : gradeNumericExerciseAnswers([field],[expected],{value:raw})
      if ((q.choices && !selected) || (!q.choices && result.status !== 'graded')) {
        feedback.textContent='回答を選ぶか、有効な数値を入力してください。';return
      }
      const correct=q.choices ? +selected.value===q.index : result.isCorrect
      feedback.classList.add(correct?'correct':'incorrect')
      const error = q.choices && !correct ? q.errors[+selected.value] : null
      feedback.append(document.createTextNode(correct?'正解です。解説で確認できます。':'不正解です。'+(error?.hint ?? q.hint ?? '分布の条件と自由度を確認してください。')))
      if (!correct) {const links=document.createElement('div');links.className='links';(error?.refs ?? q.refs).forEach(r=>links.append(link(r)));feedback.append(links)}
    }
  }
  document.querySelectorAll('.exercise').forEach(el=>render(el,el.dataset.q))
  $('next').onclick=()=>{
    closeReview()
    current=(current+1)%ids.length
    const card = document.querySelector('[data-q=independent]')
    render(card,ids[current])
    card.querySelector('p').focus()
  }
}
