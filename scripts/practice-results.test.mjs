import assert from 'node:assert/strict'
import test from 'node:test'
import { validateLessonRegistry } from '../src/lesson-contract.mjs'
import { lessonRegistry } from '../src/lesson-registry.mjs'
import {
  PRACTICE_RESULTS_KEY, PRACTICE_RESULTS_MAX_BYTES, PRACTICE_RESULTS_MAX_RECORDS, PracticeResultsError,
  appendPracticeResult, parsePracticeResults, readPracticeResults, recheckPracticeResult, serializePracticeResults,
} from '../src/practice-results.mjs'

const otherLessonRegistry = structuredClone(lessonRegistry)
const categoryDefinition = otherLessonRegistry.exerciseCatalog.definitions.find((item) =>
  item.lessonId === 'data-types' && item.exerciseId === 'defect-aggregation')
otherLessonRegistry.exerciseCatalog.categories.push({
  lessonId: 'data-types', categoryId: 'independent-fixture', title: 'テスト用独立演習', exerciseIds: ['independent-fixture-question'],
})
otherLessonRegistry.exerciseCatalog.definitions.push({
  ...structuredClone(categoryDefinition), exerciseId: 'independent-fixture-question', revision: 1,
  placement: { kind: 'category', categoryId: 'independent-fixture' },
})
assert.equal(validateLessonRegistry(otherLessonRegistry), true)

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  const access = []
  const reads = new Map()
  const writes = []
  const config = { failGet: () => false, failSet: () => false }
  const storage = {
    getItem(key) {
      access.push(['getItem', key])
      const count = (reads.get(key) ?? 0) + 1
      reads.set(key, count)
      if (config.failGet(key, count)) throw new Error('read failed')
      return values.get(key) ?? null
    },
    setItem(key, value) {
      access.push(['setItem', key])
      writes.push([key, value])
      if (config.failSet(key, value, writes.length)) throw new Error('write failed')
      values.set(key, value)
    },
    removeItem(key) { access.push(['removeItem', key]); values.delete(key) },
  }
  return { storage, values, access, reads, writes, config }
}

function id(index) {
  return `00000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`
}

function attempt(index, lessonId = 'descriptive-statistics', categoryId = 'mean-deviation', attemptedAt = '2026-11-12T00:00:00.000Z') {
  return { judgementId: id(index), lessonId, categoryId, isCorrect: index % 2 === 0, attemptedAt }
}

function emptyResults() {
  return { schemaVersion: 2, attempts: [] }
}

test('practice results validate schema, UUID, UTC time, and registered lesson/category pairs', () => {
  const raw = serializePracticeResults({ schemaVersion: 2, attempts: [attempt(1), attempt(2, 'data-types', 'independent-fixture')] }, otherLessonRegistry)
  assert.deepEqual(parsePracticeResults(raw, otherLessonRegistry), {
    schemaVersion: 2,
    attempts: [attempt(1), attempt(2, 'data-types', 'independent-fixture')],
  })
  assert.equal(PRACTICE_RESULTS_KEY, 'sfqc:practice-results:v2')
  assert.equal(PRACTICE_RESULTS_MAX_BYTES, 262_144)
  for (const invalid of [
    { schemaVersion: 1, attempts: [] },
    { schemaVersion: 2, records: [] },
    { schemaVersion: 2, attempts: [{ ...attempt(1), categoryId: 'unknown' }] },
    { schemaVersion: 2, attempts: [{ ...attempt(1), lessonId: 'data-types' }] },
    { schemaVersion: 2, attempts: [{ ...attempt(1), judgementId: 'not-a-uuid' }] },
    { schemaVersion: 2, attempts: [{ ...attempt(1), isCorrect: 'true' }] },
    { schemaVersion: 2, attempts: [{ ...attempt(1), attemptedAt: '2026-02-30T00:00:00.000Z' }] },
    { schemaVersion: 2, attempts: [{ ...attempt(1), extra: 'leak' }] },
    { schemaVersion: 2, attempts: [attempt(1), attempt(1)] },
    { schemaVersion: 2, attempts: Array.from({ length: 26 }, (_, index) => attempt(index)) },
  ]) assert.throws(() => serializePracticeResults(invalid, otherLessonRegistry), PracticeResultsError)
  assert.throws(() => parsePracticeResults('{', otherLessonRegistry), (error) => error.code === 'invalid-json')
  assert.throws(() => parsePracticeResults('{"schemaVersion":1,"attempts":[]}', otherLessonRegistry),
    (error) => error.code === 'unsupported-version')
})

test('practice history keeps the newest 25 for each lesson without mixing shared category names', () => {
  const statisticsAttempts = Array.from({ length: 25 }, (_, index) => attempt(index,
    'descriptive-statistics', 'mean-deviation', `2099-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`))
  const otherAttempts = Array.from({ length: 25 }, (_, index) => attempt(index + 100,
    'data-types', 'independent-fixture', `2098-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`))
  const raw = serializePracticeResults({ schemaVersion: 2, attempts: [...statisticsAttempts, ...otherAttempts] }, otherLessonRegistry)
  const fixture = memoryStorage({ [PRACTICE_RESULTS_KEY]: raw })
  const next = { judgementId: id(300), lessonId: 'descriptive-statistics', categoryId: 'mean-deviation',
    isCorrect: true, attemptedAt: '2020-01-01T00:00:00.000Z' }
  const saved = appendPracticeResult(next, raw, () => fixture.storage, otherLessonRegistry)
  assert.equal(saved.status, 'saved')
  const parsed = parsePracticeResults(saved.candidateRaw, otherLessonRegistry)
  assert.equal(parsed.attempts.length, 50)
  assert.deepEqual(parsed.attempts.filter((item) => item.lessonId === 'descriptive-statistics'),
    [...statisticsAttempts.slice(1), next])
  assert.deepEqual(parsed.attempts.filter((item) => item.lessonId === 'data-types'), otherAttempts)
  assert.ok(saved.attempt.attemptedAt < statisticsAttempts.at(-1).attemptedAt)
  assert.equal(fixture.writes.length, 1)
})

test('practice save distinguishes known conflicts, failed writes, and ambiguous writes', () => {
  const empty = serializePracticeResults(emptyResults())
  const candidate = attempt(500)
  const failing = memoryStorage()
  failing.config.failSet = () => true
  const noWrite = appendPracticeResult(candidate, null, () => failing.storage)
  assert.equal(noWrite.status, 'not-written')
  assert.equal(failing.values.has(PRACTICE_RESULTS_KEY), false)

  const persistedThenThrew = memoryStorage()
  persistedThenThrew.config.failSet = (key, value) => { persistedThenThrew.values.set(key, value); return true }
  assert.equal(appendPracticeResult(candidate, null, () => persistedThenThrew.storage).status, 'saved')

  const invalid = memoryStorage({ [PRACTICE_RESULTS_KEY]: '{' })
  assert.equal(readPracticeResults(() => invalid.storage).status, 'invalid')
  assert.equal(appendPracticeResult(candidate, '{', () => invalid.storage).status, 'not-written')
  assert.equal(invalid.values.get(PRACTICE_RESULTS_KEY), '{')

  const changed = memoryStorage({ [PRACTICE_RESULTS_KEY]: empty })
  const external = serializePracticeResults({ schemaVersion: 2, attempts: [attempt(600)] })
  changed.values.set(PRACTICE_RESULTS_KEY, external)
  const conflict = appendPracticeResult(candidate, empty, () => changed.storage)
  assert.equal(conflict.status, 'conflict')
  assert.equal(changed.values.get(PRACTICE_RESULTS_KEY), external)
  assert.equal(changed.writes.length, 0)
})

test('ambiguous judgement lookup never retries an absent UUID after the retention window', () => {
  const fixture = memoryStorage()
  fixture.config.failGet = (key, count) => key === PRACTICE_RESULTS_KEY && count === 2
  const unknown = appendPracticeResult(attempt(700), null, () => fixture.storage)
  assert.equal(unknown.status, 'unknown')
  assert.equal(parsePracticeResults(unknown.candidateRaw).attempts.length, 1)
  assert.equal(fixture.writes.length, 1)
  fixture.config.failGet = () => false
  assert.equal(recheckPracticeResult(unknown, () => fixture.storage).status, 'saved')
  assert.equal(fixture.writes.length, 1)

  const later = { schemaVersion: 2, attempts: Array.from({ length: PRACTICE_RESULTS_MAX_RECORDS }, (_, index) =>
    attempt(index + 800, 'descriptive-statistics', 'mean-deviation')) }
  fixture.values.set(PRACTICE_RESULTS_KEY, serializePracticeResults(later))
  const stillUnknown = recheckPracticeResult(unknown, () => fixture.storage)
  assert.equal(stillUnknown.status, 'unknown')
  assert.equal(stillUnknown.attempt.judgementId, attempt(700).judgementId)
  assert.equal(fixture.writes.length, 1)
})

test('new reads leave legacy practice data untouched and never inspect its key', () => {
  const legacyRaw = '{"schemaVersion":1,"records":[]}'
  const fixture = memoryStorage({ 'sfqc:practice-results:v1': legacyRaw })
  const read = readPracticeResults(() => fixture.storage)
  assert.equal(read.status, 'missing')
  assert.equal(fixture.values.get('sfqc:practice-results:v1'), legacyRaw)
  assert.ok(fixture.access.every(([, key]) => key === PRACTICE_RESULTS_KEY))
  assert.equal(PRACTICE_RESULTS_MAX_RECORDS, 25)
})
