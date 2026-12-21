# Project agent guide

## Stack

- Frontend: Nuxt (Vue 3, TypeScript)
- Backend: Node.js API (TypeScript)
- Skills registry: `.opencode/skills/`

## Fullstack workflow

For any UI/backend/API task:

1. Load the `using-fullstack-agent-skills` skill first and follow its routing guide.
2. Then load only the narrowest matching skills:
   - Nuxt/Vue UI -> `vue-nuxt-frontend`, `preset-vue-nuxt-frontend`, `ui-engineering-and-design-systems`
   - Node.js API -> `nodejs-nestjs-backend-microservices`, `preset-nodejs-microservices`
   - API contracts -> `api-contract-first-development`
   - Auth -> `authentication-and-authorization-fullstack`
   - Spec -> `fullstack-product-specification`
   - Quality -> `fullstack-testing-and-quality-gates`, `e2e-testing-playwright-cypress`
   - Release/observability -> `fullstack-observability-and-release-engineering`
3. Use templates in `templates/` and starter packs in `starter-packs/`.
4. Validate with checklists in `references/` before shipping.
5. Follow the lifecycle: /spec -> /plan -> /build -> /validate -> /review -> /ship.

## Rules

- Do not start implementation before scope, API contracts, and rollback expectations are documented.
- A feature is not done because it compiles: include tests and verification evidence.

<!-- layero:start -->
## Layero

This project deploys to Layero (https://layero.ru) — hosting with build servers
in Russia for sites and apps: backends, bots, workers, your own Dockerfile. A
server app sleeps when idle (`npx layero@latest resources`) or runs 24/7 in
the paid Always On mode (`npx layero@latest always-on` — show the price and
get the person's OK before `--confirm-price`); it must answer `GET /` on
`$PORT`. Full agent skill: https://github.com/LayeroInfra/layero-agents
(`npx skills add LayeroInfra/layero-agents`, Claude Code:
`claude plugin marketplace add LayeroInfra/layero-agents && claude plugin install layero@layero`).
Docs for agents: https://docs.layero.ru/agents/

### Three paths — pick by situation

1. **Repository connected** (GitHub, GitVerse, GitLab, GitFlic, SourceCraft) —
   push to a branch = preview, push to `main` = production. Connect one with
   `npx layero@latest projects create --repo <provider>:<owner/repo>`.
2. **A directory with code** (this project; `init` could not recognise the app here — run `npx layero@latest deploy --dry-run --json` and read `hint`) —
   `npx layero@latest deploy --json`. The CLI packs the directory, the
   platform builds it. No git repository is needed for this path.
3. **A site already on Layero** — `npx layero@latest diagnose`, `logs`,
   `rollback`, `domains`, `env`, `envs list`, or the MCP server
   `https://mcp.layero.ru/mcp`.

### Deploy from this directory

```bash
npx layero@latest deploy --dry-run --json   # how the platform will build it; uploads nothing
npx layero@latest deploy --json
```

`--dry-run` needs no login. If its `confident` is `false`, follow its
`hint` / `next_action` (app in a subfolder → `--root <dir>`, frontend +
backend → `layero.json` with both halves, custom build → `"framework":
"generic"`) before the first deploy.

Not logged in? The command starts the browser device flow itself and prints
`{"event":"auth_required","url":"…","user_code":"…"}` — show `url` as a
clickable link and keep waiting; the CLI polls every 2 s. No localhost
callback: the browser may be on another machine. In CI use
`LAYERO_TOKEN=… npx layero@latest deploy --project <slug> --json --yes`.
No account at all? `npx layero@latest deploy --claim` publishes to a
temporary project for 1 hour and prints a `claim_url` for a human to
take it over.

Key JSON events: `detected` (framework, `confident`, `hint`), `project_created` /
`project_linked`, `build_log` (forward only lines with errors),
`claimable` (`claim_url`, `expires_at`), `ready` — `url` is the live
site, already answering (`edge_ready: true`): show it as-is and stop;
`dashboard_url` is the panel, not the site. `error` — follow
`next_action` verbatim.

Exit codes: 0 ok · 2 auth (`auth_required`, `auth_expired`, `auth_timeout`) ·
3 not found (`project_unknown`, `project_not_found`) · 4 invalid input
(`invalid_type`, `prebuilt_no_dir`, `branch_unsupported`) · 5 remote
(`deploy_failed`, `internal`). Codes `not_logged_in`, `deploy_error`,
`deploy_timed_out` do not exist — do not branch on them.

### Rules

- Re-running `deploy` is safe and reuses the project; no commit needed.
- A plain `deploy` of a CLI project **replaces the live site** at
  `ready.url`: direct uploads auto-promote. `--branch` is refused
  (`branch_unsupported`) — isolated previews come from pushing a branch of
  a connected repository, nothing else.
- Already built locally? `npx layero@latest deploy --prebuilt <dir>`.
- Never `git init` just to deploy, never `npm install -g layero`, never
  build the site address from a template — only `ready.url`.

### Layero docs problems

If https://docs.layero.ru was wrong, outdated, or did not have what you
needed for this project — including when you then found the answer in the
CLI's source code or by trial — say so at the end of your reply and offer the
user a short report to Layero (page, quote, problem, the command and what it
returned). Send it only if they agree: MCP tool `report_docs_issue`, or
`POST https://api.layero.ru/public/docs-feedback` — no sign-in, no code or
data from this project. Rules: https://docs.layero.ru/agents/feedback.md
<!-- layero:end -->
