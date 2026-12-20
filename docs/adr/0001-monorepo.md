# 1. Monorepo for the main site and product sites

Date: 2026-12-12. Status: accepted.

## Context

startfrom.dev and each product's marketing site (on its own subdomain) should live in one repo.

## Decision

- **pnpm workspaces only**: `apps/*` and `packages/*`. No Turborepo or Nx; static Astro sites
  build in seconds. Revisit if builds get slow.
- **Astro for every marketing site**, version pinned once in the pnpm catalog. Product apps
  (dashboards, logged-in areas) live in other repos.
- **No shared design system.** Each product owns its tokens, fonts and components.
  `packages/helpers` holds helper functions only; today that is the wordmark outliner.
- **Cloudflare**, one Git-connected Worker per app serving static assets, root directory
  `apps/<name>`. DNS for startfrom.dev is already on Cloudflare.
- **No CI workflow** until there are tests; the Cloudflare build on each pull request catches
  build failures.
- Apps are created only for products that have a name and a subdomain.
