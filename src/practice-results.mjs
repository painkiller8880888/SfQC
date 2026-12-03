import { lessonRegistry } from './lesson-registry.mjs'

export const PRACTICE_RESULTS_KEY = 'sfqc:practice-results:v2'
export const PRACTICE_RESULTS_MAX_BYTES = 256 * 1024
export const PRACTICE_RESULTS_MAX_RECORDS = 25

const timestampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu

export class PracticeResultsError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'PracticeResultsError'
    this.code = code
  }
}

function fail(code, message) {
  throw new PracticeResultsError(code, message)
}

function isRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  const prototype = Object.getPrototypeOf(value)
  return (prototype === Object.prototype || prototype === null)
    && Reflect.ownKeys(value).every((key) => {
      const descriptor = typeof key === 'string' && Object.getOwnPropertyDescriptor(value, key)
      return descriptor?.enumerable === true && 'value' in descriptor && descriptor.value !== undefined
    })
}

function hasExactKeys(value, keys) {
  return isRecord(value) && Reflect.ownKeys(value).length === keys.length
    && Reflect.ownKeys(value).every((key) => keys.includes(key))
}

function isDenseArray(value) {
  return Array.isArray(value) && Object.getPrototypeOf(value) === Array.prototype
    && Reflect.ownKeys(value).length === value.length + 1
    && Array.from({ length: value.length }, (_, index) => {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index))
      return descriptor?.enumerable === true && 'value' in descriptor && descriptor.value !== undefined
    }).every(Boolean)
}

function isTimestamp(value) {
  if (typeof value !== 'string' || !timestampPattern.test(value)) return false
  try { return new Date(value).toISOString() === value } catch { return false }
}

function registeredCategories(registry) {
  const categories = registry?.exerciseCatalog?.categories
  if (!Array.isArray(categories)) return new Map()
  return new Map(categories.filter((category) => registry.lessons?.some((lesson) =>
    lesson.lessonId === category.lessonId && lesson.availability === 'included'))
    .map((category) => [`${category.lessonId}:${category.categoryId}`, category]))
}

export function getPracticeCategories(lessonId, registry = lessonRegistry) {
  return [...registeredCategories(registry).values()].filter((category) => category.lessonId === lessonId)
}

function checkSize(text) {
  if (new TextEncoder().encode(text).byteLength > PRACTICE_RESULTS_MAX_BYTES) {
    fail('too-large', '演習判定の保存サイズが上限（256 KiB）を超えています。')
  }
}

function validate(value, registry) {
  if (!isRecord(value)) fail('invalid-schema', '演習判定の保存形式が不正です。')
  if (value.schemaVersion !== 2) {
    if (typeof value.schemaVersion === 'number') fail('unsupported-version', '未対応の演習判定形式です。')
    fail('invalid-schema', '演習判定の保存形式が不正です。')
  }
  if (!hasExactKeys(value, ['schemaVersion', 'attempts']) || !isDenseArray(value.attempts)) {
    fail('invalid-schema', '演習判定の保存形式が不正です。')
  }
  const categories = registeredCategories(registry)
  const judgementIds = new Set()
  const lessonCounts = new Map()
  const attempts = value.attempts.map((attempt) => {
    if (!hasExactKeys(attempt, ['judgementId', 'lessonId', 'categoryId', 'isCorrect', 'attemptedAt'])
      || typeof attempt.judgementId !== 'string' || !uuidPattern.test(attempt.judgementId)
      || typeof attempt.lessonId !== 'string' || typeof attempt.categoryId !== 'string'
      || !categories.has(`${attempt.lessonId}:${attempt.categoryId}`)
      || typeof attempt.isCorrect !== 'boolean' || !isTimestamp(attempt.attemptedAt)
      || judgementIds.has(attempt.judgementId)) {
      fail('invalid-schema', '演習判定の形式、教材、カテゴリ、日時またはIDが不正です。')
    }
    judgementIds.add(attempt.judgementId)
    const count = (lessonCounts.get(attempt.lessonId) ?? 0) + 1
    if (count > PRACTICE_RESULTS_MAX_RECORDS) fail('invalid-schema', '教材ごとの演習判定が上限（25件）を超えています。')
    lessonCounts.set(attempt.lessonId, count)
    return {
      judgementId: attempt.judgementId,
      lessonId: attempt.lessonId,
      categoryId: attempt.categoryId,
      isCorrect: attempt.isCorrect,
      attemptedAt: attempt.attemptedAt,
    }
  })
  return { schemaVersion: 2, attempts }
}

function initialResults() {
  return { schemaVersion: 2, attempts: [] }
}

export function parsePracticeResults(text, registry = lessonRegistry) {
  if (typeof text !== 'string') fail('invalid-json', '演習判定のJSONを読み込めません。')
  checkSize(text)
  let value
  try { value = JSON.parse(text) } catch { fail('invalid-json', '演習判定のJSONを解析できません。') }
  try { return validate(value, registry) } catch (error) {
    if (error instanceof PracticeResultsError) throw error
    fail('invalid-schema', '演習判定の保存形式が不正です。')
  }
}

export function serializePracticeResults(value, registry = lessonRegistry) {
  try {
    const text = JSON.stringify(validate(value, registry))
    checkSize(text)
    return text
  } catch (error) {
    if (error instanceof PracticeResultsError) throw error
    fail('invalid-schema', '演習判定の保存形式が不正です。')
  }
}

function readFromStorage(storage, registry) {
  let raw
  try { raw = storage.getItem(PRACTICE_RESULTS_KEY) } catch {
    return { status: 'unreadable', error: new PracticeResultsError('storage-unavailable', '演習判定を読み取れません。') }
  }
  if (raw === null) return { status: 'missing', raw: null, results: initialResults() }
  if (typeof raw !== 'string') return { status: 'invalid', error: new PracticeResultsError('invalid-schema', '演習判定の保存形式が不正です。') }
  try { return { status: 'ok', raw, results: parsePracticeResults(raw, registry) } } catch (error) {
    const normalized = error instanceof PracticeResultsError ? error : new PracticeResultsError('invalid-schema', '演習判定の保存形式が不正です。')
    return { status: normalized.code === 'unsupported-version' ? 'unsupported' : 'invalid', raw, error: normalized }
  }
}

function getStorageSafely(getStorageFactory) {
  try { return getStorageFactory() } catch { return null }
}

export function readPracticeResults(getStorageFactory = () => window.localStorage, registry = lessonRegistry) {
  const storage = getStorageSafely(getStorageFactory)
  return storage
    ? readFromStorage(storage, registry)
    : { status: 'unreadable', error: new PracticeResultsError('storage-unavailable', '演習判定を読み取れません。') }
}

function result(status, expectedRaw, candidateRaw, latest, attempt, error) {
  return { status, expectedRaw, candidateRaw, latest, ...(attempt ? { attempt } : {}), ...(error ? { error } : {}) }
}

function sameAttempt(left, right) {
  return left.judgementId === right.judgementId && left.lessonId === right.lessonId
    && left.categoryId === right.categoryId && left.isCorrect === right.isCorrect
    && left.attemptedAt === right.attemptedAt
}

function attemptIn(read, attempt) {
  if (read.status !== 'ok') return null
  return read.results.attempts.find((saved) => saved.judgementId === attempt.judgementId) ?? null
}

function makeCandidate(baseline, attempt, registry) {
  const lessonAttempts = baseline.attempts.filter((saved) => saved.lessonId === attempt.lessonId)
  const removeIds = new Set(lessonAttempts.slice(0, Math.max(0, lessonAttempts.length - PRACTICE_RESULTS_MAX_RECORDS + 1))
    .map((saved) => saved.judgementId))
  return serializePracticeResults({ schemaVersion: 2, attempts: [
    ...baseline.attempts.filter((saved) => !removeIds.has(saved.judgementId)), attempt,
  ] }, registry)
}

function classifyAfterWrite(latest, expectedRaw, candidateRaw, attempt, registry, unknownIfMissing) {
  if (latest.status === 'unreadable') return 'unknown'
  const saved = attemptIn(latest, attempt)
  if (saved) return sameAttempt(saved, attempt) ? 'saved' : 'conflict'
  if (latest.raw === expectedRaw) return unknownIfMissing ? 'unknown' : 'not-written'
  return unknownIfMissing ? 'unknown' : 'conflict'
}

export function appendPracticeResult(input, expectedRaw, getStorageFactory = () => window.localStorage, registry = lessonRegistry) {
  let validInput = false
  try {
    validInput = hasExactKeys(input, ['judgementId', 'lessonId', 'categoryId', 'isCorrect', 'attemptedAt'])
      && typeof input.judgementId === 'string' && uuidPattern.test(input.judgementId)
      && typeof input.lessonId === 'string' && typeof input.categoryId === 'string'
      && registeredCategories(registry).has(`${input.lessonId}:${input.categoryId}`)
      && typeof input.isCorrect === 'boolean' && isTimestamp(input.attemptedAt)
  } catch { /* Treat hostile objects like any other malformed input. */ }
  if (!validInput) {
    const latest = readPracticeResults(getStorageFactory, registry)
    return result('not-written', expectedRaw, null, latest, null,
      new PracticeResultsError('invalid-schema', '追加する演習判定が不正です。'))
  }
  if (expectedRaw !== null && typeof expectedRaw !== 'string') {
    const latest = readPracticeResults(getStorageFactory, registry)
    return result('not-written', null, null, latest, null,
      new PracticeResultsError('invalid-schema', '保存前の演習判定を特定できません。'))
  }
  const attempt = { ...input }
  let baseline
  try { baseline = expectedRaw === null ? initialResults() : parsePracticeResults(expectedRaw, registry) } catch (error) {
    return result('not-written', expectedRaw, null, readPracticeResults(getStorageFactory, registry), null, error)
  }
  const existing = baseline.attempts.find((saved) => saved.judgementId === attempt.judgementId)
  if (existing) return result(sameAttempt(existing, attempt) ? 'saved' : 'conflict', expectedRaw,
    expectedRaw, readPracticeResults(getStorageFactory, registry), attempt,
    sameAttempt(existing, attempt) ? undefined : new PracticeResultsError('judgement-id-conflict', '演習判定IDが異なる内容で使われています。'))
  let candidateRaw
  try { candidateRaw = makeCandidate(baseline, attempt, registry) } catch (error) {
    return result('not-written', expectedRaw, null, readPracticeResults(getStorageFactory, registry), attempt, error)
  }
  const storage = getStorageSafely(getStorageFactory)
  if (!storage) return result('not-written', expectedRaw, candidateRaw,
    readPracticeResults(() => { throw new Error() }, registry), attempt,
    new PracticeResultsError('storage-unavailable', '演習判定を読み取れません。'))
  const latest = readFromStorage(storage, registry)
  if (latest.status === 'unreadable') return result('not-written', expectedRaw, candidateRaw, latest, attempt, latest.error)
  if (latest.raw !== expectedRaw) return result('conflict', expectedRaw, candidateRaw, latest, attempt)
  if (latest.status === 'invalid' || latest.status === 'unsupported') return result('not-written', expectedRaw, candidateRaw, latest, attempt, latest.error)
  try { storage.setItem(PRACTICE_RESULTS_KEY, candidateRaw) } catch {
    const after = readFromStorage(storage, registry)
    const status = classifyAfterWrite(after, expectedRaw, candidateRaw, attempt, registry, false)
    return result(status, expectedRaw, candidateRaw, after, attempt,
      status === 'saved' ? undefined : after.error ?? new PracticeResultsError(status === 'unknown'
        ? 'storage-result-unknown' : 'storage-write-failed', status === 'unknown' ? '演習判定の保存結果を確認できません。' : '演習判定を保存できませんでした。'))
  }
  const confirmed = readFromStorage(storage, registry)
  if (confirmed.status === 'unreadable') return result('unknown', expectedRaw, candidateRaw, confirmed, attempt, confirmed.error)
  const status = confirmed.raw === candidateRaw ? 'saved'
    : classifyAfterWrite(confirmed, expectedRaw, candidateRaw, attempt, registry, true)
  return result(status, expectedRaw, candidateRaw, confirmed, attempt,
    status === 'saved' ? undefined : status === 'conflict'
      ? new PracticeResultsError('judgement-id-conflict', '演習判定IDが異なる内容で使われています。')
      : new PracticeResultsError('storage-result-unknown', '演習判定の保存結果を確認できません。'))
}

export function recheckPracticeResult(pending, getStorageFactory = () => window.localStorage, registry = lessonRegistry) {
  const latest = readPracticeResults(getStorageFactory, registry)
  let validPending = false
  try {
    if (pending?.status === 'unknown'
      && (typeof pending.expectedRaw === 'string' || pending.expectedRaw === null)
      && typeof pending.candidateRaw === 'string' && pending.attempt) {
      const attempt = validate({ schemaVersion: 2, attempts: [pending.attempt] }, registry).attempts[0]
      const baseline = pending.expectedRaw === null ? initialResults() : parsePracticeResults(pending.expectedRaw, registry)
      const candidate = makeCandidate(baseline, attempt, registry)
      validPending = candidate === pending.candidateRaw
    }
  } catch { validPending = false }
  if (!validPending) {
    return result('not-written', pending?.expectedRaw ?? null, null, latest, null,
      new PracticeResultsError('invalid-schema', '再確認する演習判定が不正です。'))
  }
  if (latest.status === 'unreadable') return result('unknown', pending.expectedRaw, pending.candidateRaw, latest, pending.attempt, latest.error)
  const saved = attemptIn(latest, pending.attempt)
  if (saved) return result(sameAttempt(saved, pending.attempt) ? 'saved' : 'conflict', pending.expectedRaw,
    pending.candidateRaw, latest, pending.attempt,
    sameAttempt(saved, pending.attempt) ? undefined : new PracticeResultsError('judgement-id-conflict', '演習判定IDが異なる内容で使われています。'))
  return result('unknown', pending.expectedRaw, pending.candidateRaw, latest, pending.attempt,
    new PracticeResultsError('storage-result-unknown', '演習判定の保存結果を確認できません。'))
}
