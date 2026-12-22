import assert from 'node:assert/strict'
import test from 'node:test'
import { cumulativeMeans, standardizedMeans, histogram, histogramDensityMax, plotColors, sampleSizes, repetitions, normalDensity, llnSeed, cltSeed } from '../src/lln-data.mjs'
import { generateLlnExercise } from '../src/lln-exercises.mjs'
import { generateLessonExercise } from '../src/lesson-exercise-adapters.mjs'
import { getExerciseQuestionDisplay, getExerciseGradingData } from '../src/lesson-contract.mjs'
import { gradeNumericExerciseAnswers } from '../src/question-grading.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'

const close=(a,b,t=1e-11)=>assert.ok(Math.abs(a-b)<t, a+' vs '+b)
// Independent integer arithmetic for the documented 32-bit stream.
function stream(seed) {
  let state=BigInt(seed)
  return ()=>{state=(1664525n*state+1013904223n)%4294967296n;return (Number(state)+.5)/4294967296}
}
test('running means use one reproducible sequence and need not approach monotonically',()=>{
  const next=stream(llnSeed), values=cumulativeMeans()
  let sum=0, retreats=0
  values.forEach((v,i)=>{
    sum+=-Math.log(next())
    close(v,sum/(i+1))
    if(i && Math.abs(v-1)>Math.abs(values[i-1]-1)) retreats++
  })
  assert.ok(retreats>0)
  assert.deepEqual(values,cumulativeMeans())
})
test('all sample sizes use independent exponential draws, correct standardization and full histogram accounting',()=>{
  for(const n of sampleSizes) {
    const next=stream(cltSeed), actual=standardizedMeans(n)
    assert.equal(actual.length,repetitions)
    for(const z of actual) {
      let sum=0
      for(let i=0;i<n;i++) sum-=Math.log(next())
      close(z,(sum/n-1)/(1/Math.sqrt(n)))
    }
    assert.deepEqual(actual,standardizedMeans(n))
    const h=histogram(actual)
    assert.equal(h.below+h.above+h.bins.reduce((s,b)=>s+b.count,0),repetitions)
    h.bins.forEach(b=>{
      assert.equal(b.count,actual.filter(v=>v>=b.left && v<b.left+.5).length)
      close(b.density,b.count/(repetitions*.5))
      assert.ok(b.density<=histogramDensityMax, 'every bar must fit the common axis')
    })
  }
  assert.throws(()=>standardizedMeans(0))
  const edge=histogram([-5,-4,-3.5,3.999,4,5])
  assert.equal(edge.below,1);assert.equal(edge.above,2)
  assert.equal(edge.bins[0].count,1);assert.equal(edge.bins[1].count,1);assert.equal(edge.bins[15].count,1)
  close(normalDensity(0),1/Math.sqrt(2*Math.PI))
})
test('plot lines and outlines meet contrast against adjacent colors',()=>{
  const luminance=hex=>{
    const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
      .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
  }
  const contrast=(a,b)=>{
    const x=luminance(a),y=luminance(b)
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
  }
  for(const [a,b] of [['ink','background'],['curve','background'],['curve','bar'],['edge','bar'],['edge','background']]) {
    assert.ok(contrast(plotColors[a],plotColors[b])>=3, a+' / '+b)
  }
})
test('distribution-role review link does not identify the answer before grading',()=>{
  const instance=generateLessonExercise('law-large-numbers-clt','distribution-role')
  const display=getExerciseQuestionDisplay(instance)
  const target=display.reviewSectionRefs[0].split('#')[1]
  const lesson=lessonRegistry.lessons.find(l=>l.lessonId==='law-large-numbers-clt')
  const section=lesson.sections.find(s=>s.sectionId===target)
  assert.equal(target,'sampling-distribution')
  assert.doesNotMatch(section.title,/標本平均|標本分布/u)
  assert.equal(getExerciseGradingData(instance).evaluation.correctChoiceId,'choice-1')
})
test('independent numeric generators cover seed space and round for grading',()=>{
  for(let seed=1;seed<=65535;seed++) {
    const sigma=[2,3,4,5,6,8,10][(seed-1)%7]
    const root=[2,3,4,5,6,8,10][Math.floor((seed-1)/7)%7]
    const se=generateLlnExercise('lln-standard-error',seed)
    assert.equal(Number(se.answers[0]),Number((sigma/root).toFixed(4)))
    const q=generateLlnExercise('lln-standardize',seed)
    const match=q.prompt.match(/母平均は([\d.]+) g、母標準偏差は([\d.]+) gです。標本数(\d+)、標本平均([\d.]+) g/u)
    assert.ok(match)
    const [,mu,sd,n,mean]=match.map(Number)
    assert.equal(Number(q.answers[0]),Number(((mean-mu)/(sd/Math.sqrt(n))).toFixed(4)))
  }
  for(const id of ['lln-standard-error','lln-standardize']) {
    assert.deepEqual(generateLlnExercise(id,1),generateLlnExercise(id,1))
    for(const bad of [0,65536,1.5]) assert.throws(()=>generateLlnExercise(id,bad))
    const instance=generateLessonExercise('law-large-numbers-clt',id,1)
    const display=getExerciseQuestionDisplay(instance), {evaluation,solution}=getExerciseGradingData(instance)
    assert.ok(solution.numericErrorHint)
    const field=display.response.fields[0]
    assert.equal(gradeNumericExerciseAnswers([field],evaluation.answers,{[field.id]:evaluation.answers[0].expected}).isCorrect,true)
    assert.equal(gradeNumericExerciseAnswers([field],evaluation.answers,{[field.id]:'-'}).status,'invalid')
    assert.equal(gradeNumericExerciseAnswers([field],evaluation.answers,{[field.id]:'999'}).isCorrect,false)
  }
})
test('judgment choices provide feedback for each distractor',()=>{
  for(let i=0;i<4;i++) {
    const q=generateLlnExercise('lln-judgment',i)
    assert.equal(q.choiceFeedback.length,q.choices.length-1)
    assert.ok(q.choiceFeedback.every(f=>f.misconception && f.reviewSectionRefs.length))
  }
  assert.throws(()=>generateLlnExercise('lln-judgment',4))
  const shared=generateLlnExercise('lln-judgment',1)
  assert.match(shared.prompt,/一組ごとにランダム/u)
  assert.match(shared.solution,/固定した定数.*独立性は保たれます/u)
  // Independent inputs with a shared, independent random offset have positive covariance.
  const pairs=[-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].map(b=>[x+b,y+b])))
  close(pairs.reduce((s,[x,y])=>s+x*y,0)/pairs.length,1)
})
