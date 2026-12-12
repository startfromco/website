# startfrom

Monorepo for the startfrom.dev marketing sites. pnpm workspaces, Astro, Cloudflare.

```
apps/www            startfrom.dev
apps/<subdomain>    one folder per product site, <subdomain>.startfrom.dev
packages/helpers    shared helper functions only (no shared design)
```

```sh
pnpm install
pnpm dev                      # runs apps/www
pnpm --filter <app> dev       # runs another site
pnpm build                    # builds every site
```

## Add a product site

Each product owns its whole design system. Nothing is copied from `apps/www`.

1. `pnpm create astro apps/<subdomain>`, then set `"astro": "catalog:"` in its `package.json`.
2. Add `wrangler.jsonc` (copy `apps/www/wrangler.jsonc`, change `name`).
3. If you want an outlined wordmark, add `"@startfrom/helpers": "workspace:*"` and
   see `apps/www/scripts/build-wordmark.mjs`.
4. In Cloudflare, create a Worker connected to this repo (settings below) and add the
   custom domain `<subdomain>.startfrom.dev`.

## Cloudflare settings (per site)

| Setting | Value |
| --- | --- |
| Root directory | `apps/<name>` |
| Build command | `pnpm build` |
| Deploy command | `npx wrangler deploy` |
| Build watch paths | `apps/<name>/*`, `packages/*`, `pnpm-lock.yaml` |
