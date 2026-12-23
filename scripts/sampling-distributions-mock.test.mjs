import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import { sampleMeans, density, upperProbability } from '../mockups/sampling-distributions.mjs'

const close = (a,b,t=1e-10) => assert.ok(Math.abs(a-b)<t, `${a} versus ${b}`)
test('fixed seed and standard error of independent normal means', () => {
  assert.deepEqual(sampleMeans(16),sampleMeans(16))
  assert.notDeepEqual(sampleMeans(16,172),sampleMeans(16))
  assert.throws(()=>sampleMeans(0),RangeError)
  for (const n of [4,16,64]) {
    const values=sampleMeans(n,171,20000)
    const mean=values.reduce((a,b)=>a+b,0)/values.length
    const variance=values.reduce((a,b)=>a+(b-mean)**2,0)/values.length
    close(mean,50,0.05)
    close(variance,16/n,0.12*(16/n))
  }
})
test('density identities, support and degrees of freedom', () => {
  close(density('t',1,1),1/(2*Math.PI))
  close(density('t',-2,6),density('t',2,6))
  close(density('chi-square',2,2),Math.exp(-1)/2)
  close(density('f',3,2,2),1/16)
  assert.notEqual(density('f',2,4,10),density('f',2,10,4))
  assert.equal(density('chi-square',-1,2),0)
  assert.equal(density('f',-1,2,2),0)
  assert.throws(()=>density('t',1,0),RangeError)
  close(1-Math.exp(-1)+Math.exp(-1),1)
  close(3/(1+3)+1/(1+3),1)
})
test('all four plot axes are unfilled and the chi-square exercise has a distinct verified tail', async () => {
  const css=await readFile(new URL('../mockups/sampling-distributions.css',import.meta.url),'utf8')
  assert.match(css,/svg \.axis\{[^}]*fill:none/)
  // Integrate the density independently of the exercise's exponential formula.
  let integral=0
  const step=0.001
  for(let i=0;i<45000;i++) integral+=density('chi-square',5+(i+0.5)*step,2)*step
  close(integral,Math.exp(-2.5),1e-8)
  assert.equal(Number(integral.toFixed(3)),0.082)
  assert.notEqual(Number(integral.toFixed(3)),Number(Math.exp(-1).toFixed(3)))
  close(upperProbability('chi-square',2,2),Math.exp(-1),1e-7)
  close(upperProbability('f',3,2,2),0.25,1e-7)
  close(upperProbability('t',1,2),0.5-1/(2*Math.sqrt(3)),1e-7)
  close(density('chi-square',0,2),0.5)
  close(density('f',0,2,6),1)
  // Independently integrate F(2,2) over [0,4] for the exercise.
  let cumulative=0
  for(let i=0;i<20000;i++) cumulative+=density('f',(i+0.5)*4/20000,2,2)*4/20000
  close(cumulative,4/5,1e-8)
  close(upperProbability('chi-square',0,2),1,1e-7)
  assert.equal(density('f',-2,2,2),0)
  close((12/6)/(8/4),1)
  close((12/4)/(8/4),12/8)
})
test('choice positions and distractor-specific feedback and review links', async () => {
  const html=await readFile(new URL('../mockups/sampling-distributions.html',import.meta.url),'utf8')
  const dom=new JSDOM(html)
  globalThis.document=dom.window.document
  try {
    await import('../mockups/sampling-distributions.mjs?choices')
    const d=dom.window.document
    assert.equal([...d.querySelectorAll('svg')].filter(svg=>svg.querySelector('.axis')).length,4)
    for (const id of ['common','t','chi-square','f']) {
      assert.match(d.querySelector('#'+id+' h2 + p').textContent,/でしょうか。$/)
      assert.ok(d.querySelector('#'+id+' .exercise'))
    }
    assert.match(d.querySelector('#common .figure').textContent,/操作結果は保存しません/)
    const chiCard=d.querySelector('[data-q=chi]')
    assert.match(chiCard.textContent,/x ≥ 0 のとき P\(Q > x\) = exp\(−x\/2\)/)
    assert.ok(chiCard.querySelector('p:last-child').hidden)
    const cases=[
      [d.querySelector('[data-q=t]'),1,['基本統計量','t 分布']],
      [d.querySelector('[data-q=f]'),2,['F 分布','カイ二乗分布']]
    ]
    d.getElementById('next').click()
    cases.push([d.querySelector('[data-q=independent]'),0,['基本統計量','t 分布']])
    for(const [card,correct,expected] of cases) {
      const inputs=card.querySelectorAll('input[type=radio]')
      if (card.dataset.q === 'f') {
        assert.deepEqual([...card.querySelectorAll('.choices label')].map(el=>el.textContent),['10, 4','14, 14','4, 10'])
      }
      const wrong=[0,1,2].filter(i=>i!==correct)
      const hints=[]
      for(const [j,i] of wrong.entries()) {
        inputs[i].checked=true;card.querySelector('button').click()
        const feedback=card.querySelector('.feedback')
        assert.match(feedback.textContent,/不正解/)
        hints.push(feedback.firstChild.textContent)
        assert.doesNotMatch(feedback.firstChild.textContent,/n−1 =|4, 10|自由度 11 のカイ二乗分布です/)
        assert.ok(feedback.textContent.includes(expected[j]))
        if (card.dataset.q === 'f' && i === 1) {
          assert.match(feedback.firstChild.textContent,/分子と分母の自由度を足した値を両方/)
          assert.deepEqual([...feedback.querySelectorAll('button')].map(b=>b.textContent),['F 分布 を復習','カイ二乗分布 を復習'])
        }
        assert.equal(card.querySelector('p[hidden]')!==null,true)
      }
      assert.notEqual(hints[0],hints[1])
      inputs[correct].checked=true;card.querySelector('button').click()
      assert.match(card.querySelector('.feedback').textContent,/^正解/)
    }
    const card=d.querySelector('[data-q=chi]'), input=card.querySelector('input')
    assert.match(card.textContent,/Q > 5/)
    for(const [value,expected] of [['0.082','正解'],['０．０８２','正解'],['0.0815','正解'],['0.0825','不正解'],['0.918','不正解'],['0.368','不正解'],['.082','回答を選ぶ'],['０．８．２','回答を選ぶ']]) {
      input.value=value;card.querySelector('button').click()
      assert.ok(card.querySelector('.feedback').textContent.startsWith(expected))
    }
    d.getElementById('next').click()
    const f=d.querySelector('[data-q=independent]'), fi=f.querySelector('input')
    assert.match(f.textContent,/小数第 3 位/)
    assert.match(f.textContent,/x = 4/)
    assert.ok(![...d.querySelector('[data-curve=f] .cut').options].some(o=>o.value==='4'))
    for(const [value,expected] of [['0.7995','正解'],['0.8004','正解'],['0.8005','不正解'],['0.800','正解'],['０．８００','正解'],['０．７９９５','正解'],['０．８００５','不正解'],['NaN','回答を選ぶ'],['1e-3','回答を選ぶ'],['０．８．０','回答を選ぶ']]) {
      fi.value=value;f.querySelector('button').click()
      assert.ok(f.querySelector('.feedback').textContent.startsWith(expected))
    }
    for(const fig of d.querySelectorAll('[data-curve]')) {
      const before=fig.querySelector('.readout').textContent
      fig.querySelector('.a').value='6';fig.querySelector('.cut').value='3'
      fig.querySelector('.a').dispatchEvent(new dom.window.Event('change'))
      const after=fig.querySelector('.readout').textContent
      assert.notEqual(before,after)
      assert.match(after,/境界 x = 3、密度 = \d\.\d{4}、上側確率 P\(X > 3\) ≈ 0\.\d{4}/)
      assert.match(after,fig.dataset.curve==='t'?/表示範囲 -5〜5/:/表示範囲 0〜10/)
      assert.ok(fig.querySelector('svg text[text-anchor="end"]'))
      fig.querySelector('.reset').click()
      assert.equal(fig.querySelector('.readout').textContent,before)
    }
  } finally { delete globalThis.document; dom.window.close() }
})
test('mock controls, grading, review and reset', async () => {
  const html=await readFile(new URL('../mockups/sampling-distributions.html',import.meta.url),'utf8')
  const dom=new JSDOM(html)
  globalThis.document=dom.window.document
  try {
    await import('../mockups/sampling-distributions.mjs?ui')
    const d=dom.window.document
    assert.equal(d.querySelectorAll('[data-curve] svg').length,3)
    const size=d.getElementById('size')
    for (const n of ['4','16','64']) {
      size.value=n;size.dispatchEvent(new dom.window.Event('change'))
      const bars=[...d.querySelectorAll('#hist .bar')]
      const top=Math.min(...bars.map(bar=>Number(bar.getAttribute('y'))))
      const max=Number(d.querySelector('#hist .max-count').textContent)
      const label=d.querySelector('#hist .max-count')
      assert.equal(Number(label.getAttribute('y'))-4,top)
      assert.equal(max,Math.max(...sampleMeans(+n).reduce((bins,x)=>{
        const i=Math.floor((x-34)/2)
        if(i>=0 && i<bins.length) bins[i]++
        return bins
      },Array(16).fill(0))))
      assert.ok(top>=32)
      assert.equal(label.getAttribute('text-anchor'),'end')
    }
    size.value='64';size.dispatchEvent(new dom.window.Event('change'))
    assert.match(d.getElementById('histText').textContent,/0.50/)
    d.getElementById('resetPlot').click();assert.equal(size.value,'4')
    const card=d.querySelector('[data-q=se]')
    const input=card.querySelector('input')
    input.value='bad';card.querySelector('button').click()
    assert.match(card.querySelector('.feedback').textContent,/有効/)
    input.value='3';card.querySelector('button').click()
    assert.match(card.querySelector('.feedback').textContent,/不正解/)
    const reviewLink=card.querySelector('.feedback button')
    reviewLink.focus();reviewLink.click()
    assert.equal(d.getElementById('review').hidden,false)
    d.getElementById('back').click()
    assert.equal(d.getElementById('review').hidden,true)
    assert.equal(d.activeElement,reviewLink)
    assert.match(card.querySelector('.feedback').textContent,/不正解/)
    assert.equal(input.value,'3')
    input.value='2';card.querySelector('button').click()
    assert.match(card.querySelector('.feedback').textContent,/正解/)
    card.querySelectorAll('button')[1].click()
    assert.equal(card.querySelector('p[hidden]'),null)
    card.querySelectorAll('button')[2].click();assert.equal(input.value,'')
    const independent=d.querySelector('[data-q=independent]')
    const independentInput=independent.querySelector('input')
    independentInput.value='3';independent.querySelector('button').click()
    independent.querySelector('.feedback button').focus()
    independent.querySelector('.feedback button').click()
    assert.equal(d.getElementById('review').hidden,false)
    d.getElementById('next').click()
    assert.ok(independent.querySelector('input[type=radio]'))
    assert.equal(d.getElementById('review').hidden,true)
    assert.equal(d.activeElement,independent.querySelector('p'))
    independent.querySelectorAll('input')[1].checked=true
    independent.querySelector('button').click()
    independent.querySelector('.feedback button').focus()
    independent.querySelector('.feedback button').click()
    independent.querySelectorAll('button')[2].click()
    assert.equal(d.getElementById('review').hidden,true)
    assert.equal(d.activeElement,independent.querySelectorAll('button')[2])
    independent.querySelectorAll('input')[1].checked=true
    independent.querySelector('button').click()
    independent.querySelector('.feedback button').focus()
    independent.querySelector('.feedback button').click()
    independent.querySelector('button').click()
    assert.equal(d.getElementById('review').hidden,true)
    assert.equal(d.activeElement,independent.querySelector('button'))
    d.getElementById('theme').click()
    assert.equal(d.documentElement.dataset.theme,'dark')
  } finally { delete globalThis.document; dom.window.close() }
})
