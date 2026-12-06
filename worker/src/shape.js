// Pure helpers: turn GitHub API payloads into the small objects the site needs.
// Kept free of fetch/env so they can be unit-tested.

export function shapeRepos(repos, { max = 12 } = {}) {
  return repos
    .filter((r) => !r.fork && !r.archived && !r.private)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, max)
    .map((r) => ({
      name: r.name,
      description: r.description || '',
      language: r.language || null,
      stars: r.stargazers_count,
      forks: r.forks_count,
      pushedAt: r.pushed_at,
      url: r.html_url,
      topics: r.topics || [],
    }))
}

export function shapeRuns(payload, { max = 8 } = {}) {
  const runs = (payload && payload.workflow_runs) || []
  return runs.slice(0, max).map((r) => {
    const start = Date.parse(r.run_started_at || r.created_at)
    const end = Date.parse(r.updated_at)
    return {
      id: r.id,
      workflow: r.name,
      branch: r.head_branch,
      sha: (r.head_sha || '').slice(0, 7),
      status: r.status,
      conclusion: r.conclusion,
      seconds: Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, Math.round((end - start) / 1000)) : null,
      url: r.html_url,
      at: r.run_started_at || r.created_at,
    }
  })
}

export function shapeMergedPrs(payload, { max = 10 } = {}) {
  const items = (payload && payload.items) || []
  return items
    .slice(0, max)
    .map((i) => ({
      title: i.title,
      repo: i.repository_url.split('/repos/')[1] || '',
      number: i.number,
      url: i.html_url,
      mergedAt: i.pull_request && i.pull_request.merged_at ? i.pull_request.merged_at : i.closed_at,
    }))
}
