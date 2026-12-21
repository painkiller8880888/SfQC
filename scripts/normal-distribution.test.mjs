import assert from 'node:assert/strict'
import test from 'node:test'
import { normalCdf, normalSurvival, normalDensity, normalInterval, normalRegion, standardize, normalTableValue } from '../src/normal-distribution.mjs'
import { normalCandidates, generateNormalExercise, normalLookup, normalInlineDefinitions } from '../src/normal-exercises.mjs'
import { gradeDecimalAnswer } from '../src/question-grading.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'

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
