import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'
import { sampleMeans, density } from '../mockups/sampling-distributions.mjs'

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
test('mock controls, grading, review and reset', async () => {
  const html=await readFile(new URL('../mockups/sampling-distributions.html',import.meta.url),'utf8')
  const dom=new JSDOM(html)
  globalThis.document=dom.window.document
  try {
    await import('../mockups/sampling-distributions.mjs?ui')
    const d=dom.window.document
    assert.equal(d.querySelectorAll('[data-curve] svg').length,3)
    const size=d.getElementById('size')
    size.value='64';size.dispatchEvent(new dom.window.Event('change'))
    assert.match(d.getElementById('histText').textContent,/0.50/)
    d.getElementById('resetPlot').click();assert.equal(size.value,'4')
    const card=d.querySelector('[data-q=se]')
    const input=card.querySelector('input')
    input.value='bad';card.querySelector('button').click()
    assert.match(card.querySelector('.feedback').textContent,/有効/)
    input.value='3';card.querySelector('button').click()
    assert.match(card.querySelector('.feedback').textContent,/不正解/)
    card.querySelector('.feedback button').click()
    assert.equal(d.getElementById('review').hidden,false)
    d.getElementById('back').click()
    assert.equal(d.getElementById('review').hidden,true)
    assert.equal(input.value,'3')
    input.value='2';card.querySelector('button').click()
    assert.match(card.querySelector('.feedback').textContent,/正解/)
    card.querySelectorAll('button')[1].click()
    assert.equal(card.querySelector('p[hidden]'),null)
    card.querySelectorAll('button')[2].click();assert.equal(input.value,'')
    d.getElementById('next').click()
    assert.ok(d.querySelector('[data-q=independent] input[type=radio]'))
    d.getElementById('theme').click()
    assert.equal(d.documentElement.dataset.theme,'dark')
  } finally { delete globalThis.document; dom.window.close() }
})
