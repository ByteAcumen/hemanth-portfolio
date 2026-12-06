# Pages project for the static site. Deploys come from GitHub Actions
# (wrangler pages deploy), so no Git integration is configured here.
resource "cloudflare_pages_project" "site" {
  account_id        = var.account_id
  name              = var.project_name
  production_branch = var.production_branch
}

resource "cloudflare_pages_domain" "custom" {
  count        = var.custom_domain == "" ? 0 : 1
  account_id   = var.account_id
  project_name = cloudflare_pages_project.site.name
  name         = var.custom_domain
}
