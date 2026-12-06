import { describe, it, expect } from 'vitest'
import { makeLimiter } from '../worker/src/limit.js'

describe('makeLimiter', () => {
  it('blocks after the limit and resets next window', () => {
    let t = 0
    const allow = makeLimiter({ limit: 2, windowMs: 1000, now: () => t })
    expect([allow('a'), allow('a'), allow('a')]).toEqual([true, true, false])
    expect(allow('b')).toBe(true)
    t = 1000
    expect(allow('a')).toBe(true)
  })
})
