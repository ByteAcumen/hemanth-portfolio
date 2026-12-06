import { describe, it, expect } from 'vitest'
import { shapeRepos, shapeRuns, shapeMergedPrs } from '../worker/src/shape.js'

const repo = (o) => ({ name: 'r', fork: false, archived: false, private: false, stargazers_count: 0, forks_count: 0, pushed_at: '2026-01-01T00:00:00Z', html_url: 'u', ...o })

describe('shapeRepos', () => {
  it('drops forks, archived and private repos', () => {
    const out = shapeRepos([repo({ name: 'a' }), repo({ name: 'f', fork: true }), repo({ name: 'x', archived: true }), repo({ name: 'p', private: true })])
    expect(out.map((r) => r.name)).toEqual(['a'])
  })
  it('sorts by stars then recency and caps the list', () => {
    const out = shapeRepos([repo({ name: 'old', pushed_at: '2025-01-01T00:00:00Z' }), repo({ name: 'new', pushed_at: '2026-06-01T00:00:00Z' }), repo({ name: 'star', stargazers_count: 5 })], { max: 2 })
    expect(out.map((r) => r.name)).toEqual(['star', 'new'])
  })
  it('fills safe defaults', () => {
    const [r] = shapeRepos([repo({ description: null, language: null })])
    expect(r.description).toBe('')
    expect(r.language).toBeNull()
    expect(r.topics).toEqual([])
  })
})

describe('shapeRuns', () => {
  it('computes duration and short sha', () => {
    const [r] = shapeRuns({ workflow_runs: [{ id: 1, name: 'CI', head_branch: 'main', head_sha: 'abcdef1234', status: 'completed', conclusion: 'success', run_started_at: '2026-12-06T10:00:00Z', updated_at: '2026-12-06T10:01:30Z', html_url: 'u' }] })
    expect(r.seconds).toBe(90)
    expect(r.sha).toBe('abcdef1')
    expect(r.conclusion).toBe('success')
  })
  it('handles empty or missing payloads', () => {
    expect(shapeRuns(undefined)).toEqual([])
    expect(shapeRuns({})).toEqual([])
  })
  it('returns null duration for bad dates', () => {
    const [r] = shapeRuns({ workflow_runs: [{ id: 2, updated_at: 'nope', created_at: 'nope' }] })
    expect(r.seconds).toBeNull()
  })
})

describe('shapeMergedPrs', () => {
  it('extracts repo name from the API url', () => {
    const [p] = shapeMergedPrs({ items: [{ title: 'Fix docs', number: 7, html_url: 'u', repository_url: 'https://api.github.com/repos/org/proj', pull_request: { merged_at: '2026-02-02T00:00:00Z' }, closed_at: 'x' }] })
    expect(p.repo).toBe('org/proj')
    expect(p.mergedAt).toBe('2026-02-02T00:00:00Z')
  })
})
