# hemanth-portfolio

Scroll-driven 3D portfolio of H H Hemanth Kumar: React, Three.js, GSAP, with a small Cloudflare Worker for live GitHub and pipeline data.

## Run it

```bash
npm ci
npm run dev        # site on localhost
npm run check      # lint, tests, build, size budget (same as CI)
cd worker && npx wrangler dev   # API on localhost
```

## Layout

| Path | What |
| --- | --- |
| `src/` | the site (scenes, character, effects, content in `data.js`) |
| `worker/` | Cloudflare Worker: `/api/health`, `/api/github`, `/api/pipeline` |
| `infra/` | Terraform for the Cloudflare Pages project |
| `.github/workflows/` | CI, CodeQL, manual deploy |
| `tests/` | Vitest unit tests |

## Content rules

- All copy lives in `src/data.js`. No employer name is committed; the page shows "Current role".
- Anything simulated on the page must be labelled "simulated". Live data comes from the Worker.

## Deploy

Manual for now: Actions, Deploy, Run workflow. It needs two repository secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and a `production` environment.

## Roadmap

See the Build Plan: live GitHub data, pipeline panel, then the AI agent.

MIT licensed.
