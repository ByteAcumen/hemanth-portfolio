// Fixed-window limiter. State lives in the isolate, so it is best-effort per
// location; Cloudflare's own rate limiting rule (see infra/) is the hard cap.
export function makeLimiter({ limit, windowMs, now = () => Date.now() }) {
  const hits = new Map()
  return function allow(key) {
    const t = now()
    const slot = Math.floor(t / windowMs)
    const cur = hits.get(key)
    if (!cur || cur.slot !== slot) {
      hits.set(key, { slot, n: 1 })
      if (hits.size > 5000) for (const [k, v] of hits) if (v.slot !== slot) hits.delete(k)
      return true
    }
    if (cur.n >= limit) return false
    cur.n += 1
    return true
  }
}
