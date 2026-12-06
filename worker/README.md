# portfolio-api

One Cloudflare Worker, plain JavaScript, no framework.

| Route | What it returns | Edge cache |
| --- | --- | --- |
| `/api/health` | `{ ok, time }` | none |
| `/api/github` | public repos, merged PRs to other projects | 15 min |
| `/api/pipeline` | last runs of this repo's GitHub Actions | 2 min |

Local run: `cd worker && npx wrangler dev`. Deploy is manual until approved: see `.github/workflows/deploy.yml`.
