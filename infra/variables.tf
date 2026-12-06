variable "account_id" {
  description = "Cloudflare account id"
  type        = string
}

variable "project_name" {
  description = "Cloudflare Pages project name"
  type        = string
  default     = "portfolio"
}

variable "production_branch" {
  description = "Git branch that counts as production"
  type        = string
  default     = "main"
}

variable "custom_domain" {
  description = "Optional custom domain, for example hemanth.dev. Leave empty to use the free pages.dev address."
  type        = string
  default     = ""
}
