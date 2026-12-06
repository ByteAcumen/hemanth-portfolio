# infra

Terraform for the Cloudflare side of the portfolio. Free plan only.

Managed here: the Pages project and an optional custom domain.
Not managed here: the Worker, which `wrangler deploy` ships from CI.

```bash
export CLOUDFLARE_API_TOKEN=...   # token scoped to Pages edit only
cd infra
terraform init
terraform plan -var account_id=<id>
```

Nothing is applied automatically. CI runs `fmt`, `init -backend=false` and `validate` only.
State stays local and git-ignored until a remote backend is chosen.
