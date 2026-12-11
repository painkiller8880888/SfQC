function requireNonnegativeInteger(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a nonnegative integer`)
  }
}

export function factorial(value) {
  requireNonnegativeInteger(value, 'value')
  let product = 1
  for (let factor = 2; factor <= value; factor += 1) product *= factor
  return product
}

export function permutationCount(n, r) {
  requireNonnegativeInteger(n, 'n')
  requireNonnegativeInteger(r, 'r')
  if (r > n) return 0
  let product = 1
  for (let factor = n - r + 1; factor <= n; factor += 1) product *= factor
  return product
}

export function combinationCount(n, r) {
  requireNonnegativeInteger(n, 'n')
  requireNonnegativeInteger(r, 'r')
  if (r > n) return 0
  const selectedCount = Math.min(r, n - r)
  let result = 1
  for (let index = 1; index <= selectedCount; index += 1) {
    result = result * (n - selectedCount + index) / index
  }
  return result
}

export function enumeratePermutations(n, r) {
  requireNonnegativeInteger(n, 'n')
  requireNonnegativeInteger(r, 'r')
  if (r > n) return []
  const results = []
  const selected = []
  const used = new Set()

  function visit() {
    if (selected.length === r) {
      results.push([...selected])
      return
    }
    for (let item = 0; item < n; item += 1) {
      if (used.has(item)) continue
      used.add(item)
      selected.push(item)
      visit()
      selected.pop()
      used.delete(item)
    }
  }

  visit()
  return results
}

export function enumerateCombinations(n, r) {
  requireNonnegativeInteger(n, 'n')
  requireNonnegativeInteger(r, 'r')
  if (r > n) return []
  const results = []
  const selected = []

  function visit(start) {
    if (selected.length === r) {
      results.push([...selected])
      return
    }
    for (let item = start; item < n; item += 1) {
      selected.push(item)
      visit(item + 1)
      selected.pop()
    }
  }

  visit(0)
  return results
}

export function enumerateRepeatedSelections(n, r, limit = Number.POSITIVE_INFINITY) {
  requireNonnegativeInteger(n, 'n')
  requireNonnegativeInteger(r, 'r')
  if (!(limit === Number.POSITIVE_INFINITY || Number.isSafeInteger(limit) && limit >= 0)) {
    throw new RangeError('limit must be a nonnegative integer')
  }
  const results = []
  const selected = []

  function visit() {
    if (results.length >= limit) return
    if (selected.length === r) {
      results.push([...selected])
      return
    }
    for (let item = 0; item < n && results.length < limit; item += 1) {
      selected.push(item)
      visit()
      selected.pop()
    }
  }

  visit()
  return results
}
