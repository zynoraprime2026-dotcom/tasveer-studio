# Tasveer Foundation: Architecture and Recovery Baseline

**Status:** Working baseline — not a production approval  
**Prepared:** 31 December 2026  
**Product:** Tasveer — AI Creative Production Studio  
**Scope:** Existing Tasveer frontend and its current companion API integration

## 1. Product direction

Tasveer is the Zynora Prime ecosystem's dedicated creative production workspace for turning ideas into finished visual stories. Filmmaking is the initial foundation; animation, documentaries, advertisements, episodic productions and other visual storytelling disciplines are staged expansions.

The product should support a continuous workflow:

1. Develop a concept, brief, screenplay or script.
2. Plan characters, environments, scenes and shots.
3. Review and approve a production plan.
4. Generate or import visual and audio assets.
5. Produce and assemble scenes.
6. Edit, subtitle, mix and export.
7. Preserve project history, assets and decisions.

Human approval is required before paid or consequential generation. The product must show expected usage/cost before generation, provide cancellation and retry controls, and never silently commit the user to paid work.

## 2. Product architecture principles

- **Project-centred:** A project is the durable unit connecting scripts, story bibles, characters, scenes, shots, assets, approvals, jobs and exports.
- **Provider-neutral:** Text, image, video, speech, music and storage providers sit behind replaceable adapters. Provider-specific identifiers and outputs must not become the product's core data model.
- **Durable by design:** User projects and approved assets must survive browser clearing, device changes, service restarts and worker replacement.
- **Private by default:** Every private project, asset, generation job and export must have a verified owner and server-side authorization on every request.
- **Cost-aware:** Usage estimates, quotas, rate limits, concurrency limits and per-project history are first-class capabilities.
- **Recoverable:** Long-running generation jobs need durable state, retries, idempotency, cancellation and observable failure reasons.
- **Accessible:** Guided workflows for beginners and professional controls for experienced creators should share one project foundation.
- **Modular:** Creative disciplines can grow independently without creating duplicate project, identity or asset systems.

## 3. Intended logical modules

- **Story Studio:** briefs, concepts, scripts, screenplays, dialogue, characters and story bibles.
- **Director Studio:** scene breakdowns, shot lists, storyboards, visual direction and approvals.
- **Visual Studio:** character sheets, environments, props, key art and reference assets.
- **Production Studio:** image/video generation, animation, narration and production jobs.
- **Post-production Studio:** editing/assembly, subtitles, sound, versions and exports.
- **Project Library:** projects, reusable assets, collaborators, revisions and archive.
- **Platform services:** identity, authorization, project data, media storage, provider adapters, usage ledger, queues, monitoring and audit events.

These are logical product modules, not a requirement to split the codebase into many services prematurely.

## 4. Current repository boundary

- Frontend: `zynoraprime2026-dotcom/tasveer-studio`
- Existing companion API: `zynoraprime2026-dotcom/studio-api`
- Current frontend deployment project: `realmotion-studio`
- Current API origin in frontend proxy: `https://studio-api-nqpm.onrender.com`

The existing `studio-api` is not Tasveer-only. Its server source documents and implements additional API domains, including portfolios, branching game projects, mosque services and classroom functionality, alongside media and movie generation.

**Boundary rule:** Do not make broad authentication, database, rate-limit or storage changes in `studio-api` until every dependent product and route has been mapped and regression-tested. Prefer a Tasveer-specific boundary or carefully isolated namespace and data ownership model. Do not silently repurpose another product's database or credentials.

## 5. Verified findings and limitations

- The Tasveer frontend repository contains a Vercel serverless proxy in `api/studio.ts`.
- The previous version of that file contained a hardcoded backend credential fallback. The current foundation branch removes that fallback and uses only deployment-managed `STUDIO_API_KEY`.
- Unit tests were added for the environment-only key resolver: configured key, missing key and blank key.
- The frontend's `package.json` declares `build`, `lint` and `test` scripts. The TypeScript app config includes `src`; the API proxy is separately lint-configured.
- The current Vercel project has a sensitive `STUDIO_API_KEY` configured for production and preview. Secret values were not decrypted or displayed during this audit.
- The Vercel environment inventory also includes a `REPLICATE_API_TOKEN` entry marked with a `readable-secret` security flag. Its value was not decrypted. Confirm whether the frontend project still needs this variable; if not, remove it after dependency review, or store it using the appropriate sensitive-secret type.
- The exposed historical credential has **not** been revoked. Removing it from the current file does not remove it from Git history or invalidate it.
- The latest API runtime checks returned HTTP 503. The end-to-end film-generation pipeline is therefore not verified.
- A preview deployment was not available for the hardening branch when checked. The Vercel commit status reported a build-rate-limit failure; this is a platform build-limit result, not evidence that the source change passed or failed compilation.
- Database, persistent disk, media object storage, provider credentials, and deployed usage limits still require direct operational verification.

## 6. Identity and ownership requirement

The current proxy uses a single server-side service credential. This is suitable only as a temporary service-to-service credential; it is not a user identity system. If every visitor's request is proxied with the same key, the backend sees one owner identity unless an independently authenticated user context and ownership mapping are implemented.

Before public multi-user use, Tasveer must have:
- authenticated user identity;
- server-side session validation;
- explicit project ownership and membership;
- authorization checks on every read, write, render, status, media and export route;
- private media delivery (signed, short-lived URLs or an equivalent access-controlled mechanism);
- safe account recovery and session revocation;
- tests proving one user cannot access another user's data.

No authentication provider is selected by this document. Any provider or new database project requires a separate technical assessment and explicit approval before provisioning.

### Additional shared-API findings requiring remediation

The read-only inspection of the companion API found three additional concerns:

- The public Vercel proxy handler does not validate an individual user session before forwarding movie actions. It attaches one shared `STUDIO_API_KEY`. The backend's movie ownership checks are keyed to that API key, so requests from different visitors can be treated as the same owner. Movie listing, status and media operations therefore do not provide per-visitor privacy isolation.
- The shared API stores developer API keys in the `developers.key` database column and validates them by direct lookup. This indicates keys are stored as plaintext in the current schema. A future migration should store a cryptographic hash (preferably HMAC with a separately managed pepper), support controlled key rotation, and never log or return stored hashes.
- The shared API exposes `/media/:id` and `/media/video/:id` outside the API-key middleware. This may be intentional for published/public assets, but the access policy must be explicit. Private project media must use owner checks or short-lived signed access; unguessable IDs alone are not authorization.

These concerns affect the shared Studio API and potentially other products. Do not patch its global auth or media behavior as a Tasveer-only fix. First map every consumer and data class, then implement a backward-compatible migration with tests. Until per-user isolation exists, the public Director/film workflow must not be treated as safe for private multi-user projects.

## 7. Security and operational recovery sequence

1. Revoke/rotate the credential exposed in source history at the issuing service.
2. Store the replacement only in encrypted deployment configuration; verify preview and production targets separately.
3. Remove the fallback from source (implemented on the foundation branch) and coordinate any history rewrite only after rotation.
4. Recover the API and establish a truthful readiness endpoint that distinguishes process liveness from database/provider readiness.
5. Verify database connectivity, migrations, backup/restore and persistent media storage.
6. Establish per-user identity and authorization before exposing private projects.
7. Verify durable job processing, retry/idempotency, cancellation, rate limits and cost accounting.
8. Run an end-to-end test with a non-billable or explicitly approved low-cost test workflow.
9. Run security, regression, build and accessibility checks before considering production rollout.

## 8. Cost and human-impact safeguards

- Never start paid generation without clear user action and an understandable cost/usage estimate.
- Provide low-cost drafts/previews and let users approve the final production settings.
- Enforce per-user and per-project quotas server-side; in-memory counters alone are not sufficient for production billing or abuse controls.
- Make providers replaceable to avoid lock-in and preserve service continuity.
- Support export and user-controlled data deletion/retention policies.
- Avoid claims such as guaranteed realism, copyright clearance, absolute security or guaranteed commercial results.
- Build for creators with limited budgets, bandwidth and hardware, not only high-end studios.

## 9. Approval and release gates

This baseline authorizes staged engineering work in isolated branches. It does not authorize automatic merging, production deployment, public launch, new paid services, new infrastructure, destructive database operations or changes to shared product services.

A release candidate is not complete until the build and tests pass, authorization and isolation tests pass, backup/restore is demonstrated, the film workflow is verified, cost controls are proven, and rollback is documented.


## 10. Companion API configuration and runtime readiness

A follow-up read-only review of the shared API's current README, environment template, package manifest and test inventory adds important operational detail:

- The API's documented startup path does not require PostgreSQL. Without `DATABASE_URL`, developer API keys are memory-only, usage counters reset on restart, and the movie asset mirror is unavailable. A service can therefore start while lacking the persistence needed for reliable production use.
- The Dockerfile is documented as setting `WORK_DIR=/data`, but that path only survives restarts if the hosting service has a persistent disk mounted. The README explicitly warns that Render's free-tier disk is ephemeral.
- The API documents provider degradation rather than hard failure for some missing settings: image generation can fall back to Pollinations; image-to-video can fall back to Ken Burns motion; missing `GROQ_API_KEY` disables script generation and the movie orchestrator. A successful process response alone would not prove that the intended production capability is available.
- The API README describes `GET /v1/health` as authenticated and as reporting provider/database readiness and degradation reasons. Its example can report an overall `status: ok` while `database: false` and important features are degraded. Tasveer must therefore define its own release readiness criteria rather than treating a generic HTTP 200 or process health as production readiness.
- The API package manifest uses Node's built-in test runner (`node --test tests/*.test.js`) and declares Express and PostgreSQL client dependencies. The repository currently contains a broader test suite than the older README's stated two-file/17-assertion summary; test documentation should be reconciled before relying on that count.

**Operational conclusion:** restore the deployed service first, then inspect Render service events/logs and verify its actual environment, database connectivity, persistent disk and provider readiness. Do not guess the cause of HTTP 503 from source code alone. Do not add or change paid infrastructure as a workaround without approval.



## 11. Proxy validation test coverage expansion

The foundation branch now includes additional unit tests for the existing serverless proxy's request-validation and control helpers:

- missing/unsupported actions;
- image prompt length and dimension clamping;
- HTTPS requirement for image-to-video inputs;
- draft and approved-scene requirements for film creation;
- malformed movie/series identifiers and series input limits;
- fixed upstream route mapping, including the backend's `re-shoot` spelling;
- per-client in-memory rate-limit behavior and window expiry;
- forwarded/real client IP fallback behavior.

These tests improve regression coverage but do not establish production security or multi-user isolation. The rate limiter remains process-local and can be bypassed across serverless instances; a durable shared limiter remains a platform-level requirement. Test execution for this latest commit has not yet been confirmed by CI.


## 12. Series suggestion input boundary

The isolated input-guardrails branch adds a 2,000-character maximum for the `series-suggestions` prompt, matching the existing 2,000-character series-bible limit. Requests above the limit are rejected by the Vercel proxy before they reach the shared API. Boundary tests cover exactly 2,000 characters and 2,001 characters. This is request-size validation only; it does not replace provider-side limits or user authentication.

The image-to-video source URL review found that the shared API currently checks only for an `https://` prefix and forwards the URL to external Replicate/Fal model providers. The backend's separate `downloadImage` helper also uses `fetch(url)` with automatic redirect behavior, although that helper is used by the still-image video route rather than the real-motion image-to-video route. A complete safe policy needs to cover URL parsing, DNS/IP restrictions, redirects and the provider fetch boundary while preserving legitimate Tasveer-generated asset hosts. No claim of SSRF protection is made by the current HTTPS-only check. Backend changes remain deferred to the shared-API consumer/security assessment so other products are not affected.


## 13. Browser-local draft resilience

The frontend now reads project drafts through a small storage boundary that validates the project and scene shape before passing records into the React UI. Invalid records are hidden and reported instead of being trusted through a TypeScript cast. The current Tasveer storage key and the earlier Realmotion key remain supported.

Writes are guarded so blocked or full browser storage does not crash the application; the Drafts section displays a warning when saving fails. The first render deliberately does not rewrite stored data, which avoids silently overwriting malformed records before a user makes a library change.

**Limit remains:** this is still browser-local storage, not cloud persistence, account sync, backup or cross-device recovery. Users should export important treatments. Durable cloud storage remains gated on authenticated identity, project ownership, authorization, private media controls, backups and the shared-API consumer assessment.
