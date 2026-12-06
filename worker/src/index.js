import { shapeRepos, shapeRuns, shapeMergedPrs } from './shape.js'
import { makeLimiter } from './limit.js'

const GH = 'https://api.github.com'
const allow = makeLimiter({ limit: 60, windowMs: 60_000 })

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...extra },
  })

async function gh(path, env) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'portfolio-worker' }
  if (env.GITHUB_TOKEN) headers.authorization = `Bearer ${env.GITHUB_TOKEN}`
  const res = await fetch(GH + path, { headers })
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`)
  return res.json()
}

// Cache each answer at the edge so the free GitHub quota is never the bottleneck.
async function cached(request, ctx, ttl, produce) {
  const cache = caches.default
  const key = new Request(new URL(request.url).toString(), { method: 'GET' })
  const hit = await cache.match(key)
  if (hit) return hit
  const body = await produce()
  const res = json(body, 200, { 'cache-control': `public, max-age=${ttl}`, 'x-cache': 'MISS' })
  ctx.waitUntil(cache.put(key, res.clone()))
  return res
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405)

    const ip = request.headers.get('cf-connecting-ip') || 'anon'
    if (!allow(ip)) return json({ error: 'slow down' }, 429, { 'retry-after': '30' })

    const user = env.GITHUB_USER || 'ByteAcumen'
    const repo = env.PIPELINE_REPO || `${user}/hemanth-portfolio`

    try {
      switch (url.pathname) {
        case '/api/health':
          return json({ ok: true, time: new Date().toISOString() })

        case '/api/github':
          return await cached(request, ctx, 900, async () => {
            const repos = await gh(`/users/${user}/repos?per_page=100&sort=pushed`, env)
            const prs = await gh(`/search/issues?q=${encodeURIComponent(`author:${user} is:pr is:merged -user:${user}`)}&per_page=10&sort=updated`, env)
            return {
              user,
              publicRepos: repos.length,
              repos: shapeRepos(repos),
              mergedPrs: shapeMergedPrs(prs),
              fetchedAt: new Date().toISOString(),
            }
          })

        case '/api/pipeline':
          return await cached(request, ctx, 120, async () => {
            const runs = await gh(`/repos/${repo}/actions/runs?per_page=10`, env)
            return { repo, runs: shapeRuns(runs), fetchedAt: new Date().toISOString() }
          })

        default:
          return json({ error: 'not found' }, 404)
      }
    } catch {
      // Never leak upstream details; the site falls back to its static copy.
      return json({ error: 'upstream unavailable' }, 502)
    }
  },
}
