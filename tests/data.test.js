import { describe, it, expect } from 'vitest'
import { profile, projects } from '../src/data.js'

describe('site content guards', () => {
  it('hides the current employer by default', () => {
    expect(profile.showCurrentEmployer).toBe(false)
  })
  it('does not commit an employer name', () => {
    expect(profile.employer).toBe('')
  })
  it('every project has a name and blurb, and any url is https', () => {
    for (const p of projects) {
      expect(p.name).toBeTruthy()
      expect(p.blurb.length).toBeGreaterThan(20)
      if (p.url !== null) expect(p.url).toMatch(/^https:\/\//)
    }
  })
  it('project ids are unique', () => {
    const ids = projects.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
