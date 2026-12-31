# Tasveer — AI Creative Production Studio

Tasveer is a creative production workspace being developed to help people turn ideas into visual stories. Filmmaking is the first production discipline; animation, documentaries, advertisements, episodic productions and other visual storytelling workflows are planned as staged expansions.

**Product direction:** From imagination to finished visual stories.

## Current application

The frontend is a React 19, TypeScript and Vite application. The current interface includes:

- A creative landing and film discovery experience.
- A Director workspace with film-brief and shot-planning workflows.
- Editable production inputs and generation controls.
- Film and draft navigation, project reopening and deletion.
- A browser-local draft library using `localStorage`.
- A server-side Vercel proxy for calls to the companion Studio API.
- An optional server-side Sync API proxy for supported lip-sync workflows.

The browser-local draft library is not account storage: drafts do not automatically sync between devices and can be lost if browser site data is cleared.

## Important operational status

The frontend source contains calls for the Director/film workflow, including draft creation, film creation, status polling, re-shooting and assembly. The companion API documents the corresponding movie pipeline.

However, the companion API currently returns HTTP 503 in live health checks. Therefore, the complete end-to-end generation and export workflow is **not currently verified as operational**. A UI control or source-code route is not proof that the deployed provider, database, storage and rendering pipeline is healthy.

The existing companion API repository (`studio-api`) also serves other product domains. It must not be treated as a Tasveer-only service when making backend changes.

## Architecture and security

- Keep provider credentials server-side. Never use a `VITE_` prefix for secrets.
- The Studio proxy reads only the deployment-managed `STUDIO_API_KEY`; no source-code credential fallback is permitted.
- Do not commit API keys, tokens, passwords or private connection strings.
- A shared service credential is not a user identity system. Before public multi-user use, Tasveer needs authenticated accounts, per-user project ownership, server-side authorization and private media access.
- Durable projects, assets and generation jobs must survive browser resets and service restarts.
- Paid generation must require clear user approval and display cost/usage information first.
- Provider integrations should be replaceable, with server-side quotas, rate limits, retries and observability.

See [the Tasveer Foundation baseline](docs/TASVEER-FOUNDATION.md) for the staged architecture, current findings and recovery gates.

## Environment variables

Configure these only in the hosting provider's encrypted environment settings:

| Variable | Purpose |
|---|---|
| `STUDIO_API_URL` | Companion Studio API origin; defaults to the current Render service |
| `STUDIO_API_KEY` | Server-side key used by the Vercel Studio proxy |
| `STUDIO_PROXY_LIMIT` | Proxy request limit per IP per hour; source default is 40 |
| `SYNC_API_KEY` | Optional credential for the separate Sync/lip-sync proxy |

Do not paste secret values into source files, issues, pull requests or chat messages. The exposed historical Studio key still requires revocation/rotation; removing it from the current source does not invalidate it or remove it from Git history.

## Local development

Requires Node.js 20 or newer.

```bash
git clone https://github.com/zynoraprime2026-dotcom/tasveer-studio.git
cd tasveer-studio
npm ci
npm run dev
```

The Vite development server does not automatically provide Vercel serverless functions. To exercise `api/studio.ts` locally, use the Vercel development runtime:

```bash
npx vercel dev
```

Keep local secrets in an ignored local environment file and never commit it.

## Quality checks

```bash
npm ci
npm run lint
npm test
npm run build
```

GitHub Actions runs these checks on pull requests to `main`.

## Current foundation priorities

1. Revoke/rotate the credential exposed in source history and coordinate secure deployment configuration.
2. Restore and verify the companion API.
3. Verify database connectivity, backups and persistent media storage.
4. Implement real user identity and per-user authorization before public multi-user use.
5. Prove the complete filmmaking workflow, including a successful final export.
6. Improve project persistence, usage accounting, job recovery and observability.
7. Expand into additional creative disciplines only after the filmmaking foundation is reliable.

## Release policy

A successful frontend build is not a production-readiness certificate. Do not merge or deploy a release until security, account isolation, backend health, data persistence, provider configuration, generation costs, end-to-end workflow and rollback have been verified.
