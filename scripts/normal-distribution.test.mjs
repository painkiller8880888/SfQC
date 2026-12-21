import assert from 'node:assert/strict'
import test from 'node:test'
import { normalCdf, normalSurvival, normalDensity, normalInterval, normalRegion, standardize, normalTableValue } from '../src/normal-distribution.mjs'
import { normalCandidates, generateNormalExercise, normalLookup, normalInlineDefinitions } from '../src/normal-exercises.mjs'
import { gradeDecimalAnswer, gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { getExerciseQuestionDisplay, getExerciseGradingData } from '../src/lesson-contract.mjs'

// Independent numerical integration of the standard normal density.
function integral(a,b) {
  const n = 32000, h = (b-a)/n
  const f = x => Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)
  let sum = f(a)+f(b)
  for (let i=1;i<n;i++) sum += (i%2 ? 4 : 2)*f(a+i*h)
  return sum*h/3
}
function close(actual, expected, tolerance=1e-12) {
  assert.ok(Math.abs(actual-expected)<=tolerance, actual+' vs '+expected)
}
test('normal density, standardization, tails and ordered intervals agree with integration', () => {
  for (const z of [0,.01,.35,.5,.75,1,1.25,1.5,2,2.5,3.59,4,5,8,12]) {
    const tail=integral(z,Math.max(20,z+10))
    close(normalSurvival(z),tail,Math.max(1e-300,tail*2e-11))
    close(normalCdf(-z),tail,Math.max(1e-300,tail*2e-11))
    close(normalCdf(z)+normalSurvival(z),1)
    close(normalRegion(z,'two'),2*tail)
    close(normalRegion(z,'middle'),1-2*tail)
    close(normalRegion(z,'left'),tail,Math.max(1e-300,tail*2e-11))
  }
  assert.ok(normalSurvival(10)>0)
  const tiny = normalInterval(3.53553390593273,3.535533905932736)
  assert.ok(tiny>0)
  close(tiny,(3.535533905932736-3.53553390593273)*normalDensity(3.535533905932733),1e-30)
  for (let i=1;i<100;i++) {
    const a=i/10, b=a+1e-12
    assert.ok(normalInterval(a,b)>=0)
    assert.ok(normalInterval(a,b)<=normalInterval(a,b+1e-10))
  }
  close(normalInterval(8,9),integral(8,9),1e-27)
  close(normalInterval(-.75,1.25),integral(-.75,1.25))
  close(normalDensity(25,25,.2),1/(.2*Math.sqrt(2*Math.PI)))
  assert.equal(standardize(11.5,12,.4).toFixed(2),'-1.25')
  for (const sd of [0,-1,NaN,Infinity]) assert.throws(()=>standardize(1,0,sd),RangeError)
  assert.throws(()=>normalCdf(Infinity),RangeError)
  assert.throws(()=>normalInterval(2,1),RangeError)
  assert.throws(()=>normalRegion(-1,'right'),RangeError)
  assert.throws(()=>normalRegion(1,'bad'),RangeError)
})
test('all 360 table cells and alternate area conventions agree with independent integration', () => {
  for (let i=0;i<360;i++) {
    const z=i/100, cdf=.5+integral(0,z)
    assert.equal(normalTableValue(z),Number(cdf.toFixed(4)))
    const t=normalLookup([z])
    assert.equal(t.rows[0].values[0],cdf.toFixed(4))
    const a=normalLookup([z],'area')
    assert.equal(a.rows[0].values[0],(cdf-.5).toFixed(4))
  }
  close(.5-(.9599-.5),.0401)
  assert.equal((.8944-(1-.7734)).toFixed(4),'0.6678')
  assert.equal(integral(-.75,1.25).toFixed(4),'0.6677')
  assert.equal((2*(1-.9772)).toFixed(4),'0.0456')
  assert.equal((2*integral(2,20)).toFixed(4),'0.0455')
})
test('all fixed exercises and generated candidates preserve grading and table contracts', () => {
  assert.equal(normalInlineDefinitions.length,9)
  const lesson=lessonRegistry.lessons.find(l=>l.lessonId==='normal-distribution')
  assert.equal(lesson.figures.length,4)
  assert.deepEqual(lesson.sections.map(s=>s.blocks.filter(b=>b.kind==='exerciseSlot').length),[2,2,3,2])
  for (let i=0;i<4;i++) {
    const q=generateNormalExercise('normal-judgment',i)
    assert.equal(q.choiceFeedback.length,q.choices.length-1)
    assert.ok(q.choiceFeedback.every(f=>f.reviewSectionRefs.length))
  }
  for (const type of ['normal-z','normal-tail','normal-interval','normal-two-tail']) {
    const candidates=normalCandidates(type)
    const positions=new Set()
    assert.ok(candidates.length>0 && candidates.length<65535)
    for (const [i,{a,b}] of candidates.entries()) {
      const q=generateNormalExercise(type,i+1)
      assert.deepEqual(q,generateNormalExercise(type,i+1))
      const expected=type==='normal-z' ? a : type==='normal-interval' ? integral(a,b)
        : type==='normal-tail' ? integral(-20,a) : integral(a,20)*2
      assert.equal(Number(q.answers[0]),Number(expected.toFixed(4)),type+' '+i)
      assert.equal(gradeDecimalAnswer(q.answers[0],q.answers[0],4).isCorrect,true)
      assert.equal(gradeDecimalAnswer(String(Number(q.answers[0])+0.0001),q.answers[0],4).isCorrect,false)
      if (type==='normal-z') assert.equal(q.table,undefined)
      else {
        assert.ok(q.table.caption && q.table.rowHeaderLabel && q.table.columnLabels.length)
        assert.ok(q.table.rows.every(r=>r.values.length===q.table.columnLabels.length))
        assert.ok(q.table.rows.every(r=>r.values.every(v=>!gradeDecimalAnswer(v,q.answers[0],4).isCorrect)))
        const used=type==='normal-interval' ? [Math.abs(a),b] : [Math.abs(a)]
        for (const z of used) {
          const row=q.table.rows.find(r=>r.label===(Math.floor(Math.round(z*100)/10)/10).toFixed(1))
          const col=q.table.columnLabels.indexOf('第2位 '+Math.round(z*100)%10)
          assert.ok(row && col>=0)
          positions.add(q.table.rows.indexOf(row)+'/'+col)
          assert.equal(Number(row.values[col]),Number((.5+integral(0,z)).toFixed(4)))
        }
        const cells=q.table.rows.flatMap(row=>row.values.map((value,i)=>({
          z:Math.round(Number(row.label)*100)+Number(q.table.columnLabels[i].slice(-1)), value:Number(value),
        })))
        if (type==='normal-interval') {
          const za=Math.round(Math.abs(a)*100), zb=Math.round(b*100)
          for (const l of cells) for (const r of cells) {
            if ((l.z===za && r.z===zb) || (l.z===zb && r.z===za)) continue
            assert.equal(gradeDecimalAnswer((r.value+l.value-1).toFixed(4),q.answers[0],4).isCorrect,false)
          }
        }
      }
    }
    if (type!=='normal-z') assert.ok(positions.size>2,type+' must vary target positions')
    assert.equal(Number(generateNormalExercise(type,65535).answers[0]),
      Number(generateNormalExercise(type,(65534%candidates.length)+1).answers[0]))
    assert.throws(()=>generateNormalExercise(type,0),RangeError)
  }
})
test('fixed table exercises use both endpoints and reject neighboring cell answers', () => {
  const a=normalInlineDefinitions.find(q=>q.exerciseId==='upper-tail').generation.question
  const b=normalInlineDefinitions.find(q=>q.exerciseId==='interval-probability').generation.question
  assert.equal(a.evaluation.answers[0].expected,'0.1056')
  assert.equal(b.evaluation.answers[0].expected,'0.6247')
  for (const lo of [.49,.5,.51]) for (const hi of [1.49,1.5,1.51]) {
    const answer=Number((.5+integral(0,hi)).toFixed(4))-(1-Number((.5+integral(0,lo)).toFixed(4)))
    if (lo===.5 && hi===1.5) continue
    assert.equal(gradeDecimalAnswer(answer.toFixed(4),'0.6247',4).isCorrect,false)
  }
  for (const def of normalInlineDefinitions) {
    const q=generateLessonExercise(def.lessonId,def.exerciseId)
    assert.ok(q)
  }
})

test('registered fixed and indexed choices have independently specified answers and reasons', () => {
  // Each reason is tied to its displayed alternative, in display order. These
  // expectations come from the statistical decisions, independently of the key.
  const cases = [
    ['density-point',undefined,1,/幅0/, [/密度.*1\/mm/,null,/1 mm.*別の区間.*一定/,/1\/mm.*引けません/]],
    ['spread-compare',undefined,0,/Pは高く狭い/, [null,/Pの標準偏差はQより小さ/,/Qの標準偏差はPより大き/,/Pの標準偏差はQより小さ/]],
    ['standardize-error',undefined,2,/段階3/, [/84.0−80.0.*ずれ/,/標準偏差.*一致/,null,/段階4.*段階3/]],
    ['rounding-comparison',undefined,3,/両方とも指定された方法では正しく/, [/表.*丸め前.*確認/,/指定した値.*照ら/,/片側.*両側.*丸めの影響/,null]],
    ['model-selection',undefined,2,/C。/, [/時期別の形.*違い/,/左右対称.*違い/,null,/上下限.*近似/]],
    ['model-observation',undefined,0,/0.6827はモデルの確率/, [null,/有限個.*割合.*変動/,/近さ.*形.*安定性/,/二つの値.*モデル.*100個の記録.*確かめ/]],
    ['normal-judgment',0,1,/Zが負ならXは平均より小さい/, [/Z＝0.*平均/,null,/単位.*割り算/,/符号.*絶対値.*何を表す/]],
    ['normal-judgment',1,3,/0.5−0.4599/, [/0から正の境界.*右の裾/,/全体.*右半分/,/足すと.*増えて/,null]],
    ['normal-judgment',2,2,/モデルの見込みなので/, [/有限個.*割合.*毎回/,/確率の小ささ.*起こりうる/,null]],
    ['normal-judgment',3,2,/正規モデルでは等しく、離散モデルでは異なる/, [/離散モデル.*X＝5.*＜を≤.*加わる/,/正規モデル.*X＝5.*点の幅.*事象の差/,null,/両モデル.*P\(X＝5\).*＜を≤.*左右対称/]],
  ]
  for (const [id,input,answer,meaning,reasons] of cases) {
    const instance=generateLessonExercise('normal-distribution',id,input)
    const display=getExerciseQuestionDisplay(instance)
    const {evaluation,solution}=getExerciseGradingData(instance)
    assert.equal(display.response.type,'choice')
    assert.equal(evaluation.correctChoiceId,'choice-'+answer,id+' '+input)
    assert.match(display.response.choices[answer].text,meaning)
    assert.equal(display.response.choices.length,reasons.length)
    assert.equal(solution.choiceFeedback.length,reasons.length-1)
    for (const [index,choice] of display.response.choices.entries()) {
      // The UI accepts only the matching ID.
      assert.equal(choice.id===evaluation.correctChoiceId,index===answer)
      const feedback=solution.choiceFeedback.find(f=>f.choiceId===choice.id)
      if (index===answer) assert.equal(feedback,undefined)
      else {
        assert.match(feedback.misconception,reasons[index],id+' '+input+' '+index)
        assert.ok(feedback.reviewSectionRefs.length)
        assert.ok(feedback.reviewSectionRefs.every(ref=>ref.includes('#')))
      }
    }
  }
  const display=getExerciseQuestionDisplay(generateLessonExercise('normal-distribution','normal-judgment',1))
  const t=display.table
  assert.match(t.caption,/P\(0≤Z≤z\)/)
  assert.match(t.rowHeaderLabel,/小数第1位/)
  const row=t.rows.find(r=>r.label==='1.7'), col=t.columnLabels.indexOf('第2位 5')
  assert.ok(row && col>=0)
  const area=Number((integral(0,1.75)).toFixed(4))
  assert.equal(area,.4599)
  assert.equal(Number(row.values[col]),area)
  assert.equal((.5-area).toFixed(4),'0.0401')
})

test('registered 2A accepts signed standardization at the decimal rounding boundaries', () => {
  const instance=generateLessonExercise('normal-distribution','standardize-value')
  const display=getExerciseQuestionDisplay(instance)
  const {evaluation}=getExerciseGradingData(instance)
  assert.equal(display.table,undefined)
  assert.equal((11.5-12)/.4,-1.25)
  for (const [input,correct] of [
    ['-1.25',true],['−１．２５',true],['-1.25004',true],['-1.24995',true],
    ['-1.25005',false],['-1.24994',false],['1.25',false],['0',false],
  ]) {
    const result=gradeNumericExerciseAnswers(display.response.fields,evaluation.answers,{'answer-1':input})
    assert.equal(result.status,'graded')
    assert.equal(result.isCorrect,correct,input)
  }
  const invalid=gradeNumericExerciseAnswers(display.response.fields,evaluation.answers,{'answer-1':'-'})
  assert.equal(invalid.status,'invalid')
})

test('registered 2B diagnoses the first operation using the preceding stage values', () => {
  const instance=generateLessonExercise('normal-distribution','standardize-error')
  const display=getExerciseQuestionDisplay(instance), {evaluation,solution}=getExerciseGradingData(instance)
  const prompt=display.prompt
  assert.match(prompt,/前の段階で得た値を使ったものとして/)
  assert.match(prompt,/Zを求める操作として最初に誤った段階/)
  assert.match(prompt,/段階1：平均からのずれは84\.0−80\.0＝4\.0 mm/)
  assert.match(prompt,/段階2：標準偏差はσ＝2\.5 mm/)
  assert.match(prompt,/段階3：ずれとσを使い、4\.0×2\.5＝10\.0/)
  assert.match(prompt,/段階4：段階3の値を使ってZ＝10\.0/)
  assert.doesNotMatch(prompt,/割る|割り|掛ける|誤りは段階3/)
  assert.equal(4*2.5,10)
  assert.equal((84-80)/2.5,1.6)
  assert.equal(evaluation.correctChoiceId,'choice-2')
  assert.match(solution.steps.join(' '),/4.0 mm\/2.5 mm＝1.6/)
  const last=solution.choiceFeedback.find(f=>f.choiceId==='choice-3')
  assert.match(last.misconception,/段階4は段階3の値を使っています/)
  assert.ok(last.reviewSectionRefs.includes('normal-distribution#standardization'))
})

test('registered probability exercises and the piston-ring example follow their stated events', () => {
  const getCell=(table,z)=>{
    const n=Math.round(Math.abs(z)*100)
    const row=table.rows.find(r=>r.label===(Math.floor(n/10)/10).toFixed(1))
    const col=table.columnLabels.indexOf('第2位 '+n%10)
    assert.ok(row && col>=0)
    const value=Number(row.values[col])
    assert.equal(value,Number((.5+integral(0,Math.abs(z))).toFixed(4)))
    return value
  }
  const cases=[
    ['upper-tail',[(30.625-30)/.5],v=>1-v[0],'0.1056'],
    ['interval-probability',[(97.5-100)/5,(107.5-100)/5],v=>v[1]-(1-v[0]),'0.6247'],
  ]
  for (const [id,zs,calculate,expected] of cases) {
    const instance=generateLessonExercise('normal-distribution',id)
    const display=getExerciseQuestionDisplay(instance), {evaluation}=getExerciseGradingData(instance)
    assert.match(display.table.caption,/Φ\(z\).*P\(Z≤z\)/)
    const result=calculate(zs.map(z=>getCell(display.table,z)))
    assert.equal(result.toFixed(4),expected)
    for (const [answer,correct] of [[expected,true],[(result+.0001).toFixed(4),false],[(result-.0001).toFixed(4),false]]) {
      const grade=gradeNumericExerciseAnswers(display.response.fields,evaluation.answers,{'answer-1':answer})
      assert.equal(grade.status,'graded')
      assert.equal(grade.isCorrect,correct,id+' '+answer)
    }
  }
  const lesson=lessonRegistry.lessons.find(l=>l.lessonId==='normal-distribution')
  const body=JSON.stringify([lesson.overview,lesson.sections])
  assert.match(body,/49.70 mm＜X＜50.30 mm/)
  assert.match(body,/50.295 mm以上50.305 mm未満/)
  const tail=Number((integral(1.5,20)).toFixed(4))
  assert.equal(tail,.0668)
  assert.equal((2*tail).toFixed(4),'0.1336')
  assert.equal((1-2*tail).toFixed(4),'0.8664')
  for (const value of ['0.0668','0.1336','0.8664']) assert.ok(body.includes(value))
})

test('left-tail generation reflects the negative boundary without repeating fixed or judgment regions', () => {
  for (const [i,{a,b}] of normalCandidates('normal-tail').entries()) {
    assert.ok(a<0)
    assert.equal(a,b)
    assert.ok(![1.25,1.75].includes(Math.abs(a)))
    const q=generateNormalExercise('normal-tail',i+1)
    assert.match(q.prompt,/P\(X≤/u)
    assert.match(q.steps.join(' '),/Φ\(−/u)
    close(Number(q.answers[0]),normalCdf(a),.00005000001)
    assert.ok(q.solution && q.solution!==q.steps.join(' '))
  }
  for (const {generation} of normalInlineDefinitions) {
    const {solution}=generation.question
    assert.ok(solution.explanation && solution.explanation!==solution.steps.join(' '))
  }
  for (let i=0;i<4;i++) {
    const q=generateNormalExercise('normal-judgment',i)
    assert.ok(q.solution && q.solution!==q.steps.join(' '))
  }
})

test('fixed excerpts require locating the requested cells without a positional shortcut', () => {
  const get = id => normalInlineDefinitions.find(q=>q.exerciseId===id).generation.question
  for (const [id,targets,answer,mode] of [
    ['upper-tail',[125],'0.1056','tail'], ['interval-probability',[50,150],'0.6247','interval'],
  ]) {
    const t=get(id).display.table
    const cells=t.rows.flatMap((r,ri)=>r.values.map((v,ci)=>({
      z:Math.round(Number(r.label)*100)+Number(t.columnLabels[ci].slice(-1)),v:Number(v),ri,ci,
    })))
    for (const z of targets) {
      const c=cells.find(c=>c.z===z)
      assert.ok(c)
      assert.notEqual(c.ri,(t.rows.length-1)/2)
      assert.notEqual(c.ci,(t.columnLabels.length-1)/2)
    }
    assert.ok(t.rows.some((r,i)=>i>0 && Math.round(Number(r.label)*10)-Math.round(Number(t.rows[i-1].label)*10)>1))
    for (const l of cells) {
      if (mode==='tail') {
        if (l.z!==125) assert.equal(gradeDecimalAnswer((1-l.v).toFixed(4),answer,4).isCorrect,false)
      } else for (const r of cells) {
        if ((l.z===50 && r.z===150)||(l.z===150 && r.z===50)) continue
        assert.equal(gradeDecimalAnswer((l.v+r.v-1).toFixed(4),answer,4).isCorrect,false)
      }
    }
  }
})

test('all displayed figure probabilities and complements are excluded from numeric probability answers', () => {
  const displayed=[]
  const add=p=>{ if (p>=.0001 && p<=.9999) displayed.push(p.toFixed(4)) }
  for (const mu of [24,25,26]) for (const sd of [.2,.5,1]) {
    add(normalCdf((22-mu)/sd)+normalSurvival((28-mu)/sd))
    for (let i=0;i<32;i++) for (let j=i;j<32;j++) {
      const a=(Number((22.03+.19*i).toFixed(2))-mu)/sd
      const b=(Number((22.03+.19*j).toFixed(2))-mu)/sd
      add(normalInterval(a,b))
    }
  }
  for (let i=0;i<16;i++) for (const mode of ['right','left','two','middle']) {
    const p=normalRegion(i/5,mode)
    add(p); add(1-p)
  }
  displayed.push('0','1','0.5','0.00006','0.0035','0.6827','0.7569','0.5774','0.0455','0.0591')
  const values=[...new Set(displayed)]
  const answers=['0.1056','0.6247',...['normal-tail','normal-interval','normal-two-tail'].flatMap(type=>
    normalCandidates(type).map((_,i)=>generateNormalExercise(type,i+1).answers[0]))]
  for (const answer of answers) for (const value of values)
    assert.equal(gradeDecimalAnswer(value,answer,4).isCorrect,false,'figure '+value+' reveals '+answer)
})
test('interactive figure states do not reproduce assessed regions', () => {
  const targets = [
    {mode:'right',a:1.25}, {mode:'right',a:1.75}, {mode:'interval',a:-.5,b:1.5},
    ...['normal-tail','normal-interval','normal-two-tail'].flatMap(type =>
      normalCandidates(type).map(({a,b}) => ({mode:type==='normal-interval'?'interval':type==='normal-two-tail'?'two':'left',a,b}))),
  ]
  const same=(a,b)=>Math.abs(a-b)<1e-9
  const leaks=[]
  for (const mu of [24,25,26]) for (const sd of [.2,.5,1])
    for (let i=0;i<32;i++) for (let j=i;j<32;j++) {
      const a=(22.03+.19*i-mu)/sd, b=(22.03+.19*j-mu)/sd
      for (const t of targets) {
        if (t.mode==='interval' && ((same(a,t.a)&&same(b,t.b)) || (same(-b,t.a)&&same(-a,t.b))))
          leaks.push({mu,sd,i,j,t})
      }
    }
  for (let i=0;i<16;i++) for (const mode of ['right','left','two','middle']) {
    const z=i/5
    for (const t of targets) {
      const matches = t.mode==='interval' ? mode==='middle' && same(t.a,-z)&&same(t.b,z)
        : t.mode==='two' ? mode==='two' && same(t.a,z) : mode===t.mode && same(Math.abs(t.a),z)
      if (matches) leaks.push({mode,z,t})
    }
  }
  assert.deepEqual(leaks,[])
})

test('figure four distinguishes bounded support from zero probability beyond two standard deviations', () => {
  const a = Math.sqrt(6)
  const density = x => Math.max(0, (a - Math.abs(x)) / (a * a))
  const n = 100000, h = 2 * a / n
  let mass = 0, mean = 0, secondMoment = 0, outside = 0
  for (let i = 0; i < n; i++) {
    const x = -a + (i + .5) * h, weight = density(x) * h
    mass += weight
    mean += x * weight
    secondMoment += x * x * weight
    if (Math.abs(x) > 2) outside += weight
  }
  close(mass, 1, 1e-8)
  close(mean, 0, 1e-8)
  close(secondMoment, 1, 1e-8)
  close(outside, (1 - 2 / Math.sqrt(6)) ** 2, 2e-6)
  assert.ok(Math.sqrt(3) < 2 && a > 2)
  const lesson = lessonRegistry.lessons.find(l => l.lessonId === 'normal-distribution')
  const blocks = lesson.sections.find(s => s.sectionId === 'normality-check').blocks
  assert.ok(blocks.some(b => b.kind === 'paragraph' && b.parts.some(p => p.text?.includes('−√3〜√3') && p.text.includes('(1−2/√6)²'))))
})

test('boundary judgment hints diagnose each error without selecting the answer', () => {
  const instance = generateLessonExercise('normal-distribution', 'normal-judgment', 3)
  const {solution} = getExerciseGradingData(instance)
  const hints = [0, 1, 3].map(i => solution.choiceFeedback.find(f => f.choiceId === 'choice-' + i).misconception)
  assert.match(hints[0], /離散モデル.*X＝5.*＜を≤.*何が加わる/u)
  assert.match(hints[1], /正規モデル.*X＝5.*点の幅.*事象の差/u)
  assert.match(hints[2], /両モデル.*P\(X＝5\).*＜を≤.*加わる確率.*左右対称/u)
  for (const hint of hints) {
    assert.doesNotMatch(hint, /等しく|等しい|異なる|異なり|変わりません|大きくな|点確率が0|P\(X＝5\)＝0|P\(X＝5\)>0/u)
    assert.doesNotMatch(hint, /正規モデルでは.*離散モデルでは/u)
  }
  const steps = solution.steps.join(' ')
  assert.match(steps, /正規モデルではP\(X＝5\)＝0.*等しく/u)
  assert.match(steps, /P\(X≤5\)−P\(X<5\)＝P\(X＝5\).*離散モデル.*点確率が正/u)
})

test('rounding comparison explains the signed error and its doubling', () => {
  const {solution} = getExerciseGradingData(generateLessonExercise('normal-distribution', 'rounding-comparison'))
  const cdf = .5 + integral(0, 2)
  const error = cdf - .9772
  close(cdf, .9772498680518208, 1e-12)
  close(error, .00004987, 5e-9)
  close((1 - .9772) - (1 - cdf), error)
  close(2 * (1 - .9772) - 2 * (1 - cdf), 2 * error)
  assert.equal((2 * (1 - .9772)).toFixed(4), '0.0456')
  assert.equal((2 * (1 - cdf)).toFixed(4), '0.0455')
  assert.match(solution.steps.join(' '), /0.00004987.*片側確率.*0.00004987.*大きく.*2倍.*0.0000997/u)
  for (const hint of solution.choiceFeedback) {
    assert.doesNotMatch(hint.misconception, /0\.045[56]|両方とも指定された方法では正しく/u)
  }
})

test('numeric hints identify the relevant operation without giving a result', () => {
  const cases = [
    ['standardize-value', undefined, /平均との差.*標準偏差/u],
    ['upper-tail', undefined, /標準化.*右側/u],
    ['interval-probability', undefined, /両端.*引く順序/u],
    ['normal-z', 1, /平均との差の符号.*標準偏差.*演算/u],
    ['normal-tail', 1, /符号.*左裾.*対称性/u],
    ['normal-interval', 1, /両端.*負の境界.*引く順序/u],
    ['normal-two-tail', 1, /標準化.*左右の裾.*合わせる/u],
  ]
  for (const [id, input, diagnosis] of cases) {
    const {solution} = getExerciseGradingData(generateLessonExercise('normal-distribution', id, input))
    assert.match(solution.numericErrorHint, diagnosis, id)
    assert.doesNotMatch(solution.numericErrorHint, /[0-9０-９]/u, id)
  }
})
