output "pages_subdomain" {
  description = "Free address of the site"
  value       = cloudflare_pages_project.site.subdomain
}
