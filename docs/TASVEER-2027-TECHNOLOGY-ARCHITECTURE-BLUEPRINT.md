# Tasveer 2027 Technology & Architecture Blueprint

**Status:** Founder strategy / architecture proposal  
**Date:** 2 January 2027  
**Repository:** `zynoraprime2026-dotcom/tasveer-studio`  
**Scope:** Documentation only. This blueprint does not authorize production code changes, database changes, provider activation, paid usage, deployment, merge, or launch.

## 1. Executive direction

Tasveer should become an **AI-assisted creative production system**, beginning with filmmaking. It should not compete by training an expensive foundation video model. Its durable advantage should be the production system around models:

- story and screenplay intelligence;
- director-controlled planning and shot decisions;
- continuity across characters, locations, props, wardrobe, lighting and visual style;
- orchestrated image, video, voice, music, sound and post-production tasks;
- reliable projects, assets, versions, approvals and production history;
- provider choice, transparent costs and user control.

**Product promise:** help a human creator move from an idea to a well-planned, reviewable and increasingly producible film—without pretending that every project can already be rendered automatically.

Tasveer remains distinct from Zynora Originals Studio (AI game creation) and the wider Zynora Studio/API concept. Shared infrastructure may be reused only behind explicit product boundaries and consumer-aware review.

## 2. Technology direction: what is changing

The following are technology signals, not guarantees that a feature is production-ready or affordable for Tasveer.

### 2.1 Multi-shot and long-form consistency

Google Research described a multi-agent approach to coherent long-form video in September 2026, emphasizing persistent visual memory, structured character/location/object state, shot chaining and iterative refinement. This directly reinforces the need for a **continuity bible and state-aware production workflow**, rather than independent prompts for every shot.

Source: https://research.google/blog/coherent-long-form-video-generation/

### 2.2 Real-time and iterative generation

Runway's September 2026 research described a direction toward streaming frames and reducing time-to-first-frame, so creators can direct and adjust while generation is happening instead of waiting for a finished clip. Treat this as a future capability to integrate when dependable APIs and economics justify it—not a dependency for the first release.

Source: https://runway.com/news/research/towards-instant-video-generation

### 2.3 Multimodal production

Video, speech, ambient sound, music and other modalities are increasingly being handled together by some model families. Tasveer should therefore model audio and visual work as coordinated but independently reviewable assets. Never assume every provider supports native audio, controllable dialogue, licensing suitable for commercial use, or consistent results.

### 2.4 Agentic orchestration and open integration

MCP provides a standard way to expose tools, resources and prompts to AI applications, with protocol versioning, capability negotiation, cancellation and authorization mechanisms. Tasveer may adopt MCP for selected integrations after threat modelling, permission design and implementation review. MCP is an integration option, not a requirement for the core architecture.

Sources:
- https://modelcontextprotocol.io/specification/2026-07-28
- https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- https://modelcontextprotocol.org/specification/2026-07-28/basic/authorization/security-considerations

### 2.5 Cost volatility is a product-design issue

Video APIs may charge by output second, resolution, model tier, audio, input-video duration, tokens or prepaid credits. A public pricing comparison published in late 2026 showed material differences between models and settings, including multi-dollar costs for a single short high-resolution clip. Prices and billing rules change frequently.

Tasveer must calculate and disclose an estimate before a paid job, record the actual provider charge when available, and prevent retries from silently multiplying spend.

Reference (pricing snapshot; re-check provider primary pricing before any implementation or purchase):
https://dev.runwayml.com/learn/ai-video-api-pricing

## 3. Product principles

1. **Human director remains in control.** AI proposes, explains and performs bounded tasks; the user approves creative direction and consequential spend.
2. **Truthful capability claims.** The interface distinguishes planning, generated assets, queued jobs, completed renders and verified exports.
3. **Provider-neutral by design.** No provider-specific model or API becomes the product's domain model.
4. **Durable work.** Projects, approved decisions, assets, prompts, job history and exports must eventually survive browser clearing and device changes.
5. **Continuity is a first-class feature.** Characters, places, props and visual rules are structured records, not only prompt text.
6. **Cost visibility before execution.** Estimates, caps, retries and cancellation are visible and enforceable.
7. **Security before scale.** Account isolation, private media, authorization, secrets and audit trails precede public collaboration or paid production.
8. **Modular, not over-engineered.** Start with a modular monolith and clear boundaries; split services only when measurable scale or operational needs justify it.
9. **Accessible, calm interface.** Professional light UI, responsive layouts, keyboard support, reduced motion and clear production status.
10. **Adopt technology only when it improves quality, cost, reliability or user benefit.**

## 4. Target architecture

The target architecture is logical. It is not a claim that these components currently exist.

### 4.1 Experience layer

- **Guided Mode:** step-by-step support for new creators, plain-language explanations and safe defaults.
- **Professional Mode:** detailed control over screenplay, scenes, shots, references, generation settings and review.
- Both modes use the same project records and permissions. They must not create separate incompatible data models.

### 4.2 Tasveer application domain

Recommended bounded modules:

- **Project & Story:** project brief, logline, synopsis, screenplay, versions and approvals.
- **Continuity Bible:** characters, appearance, wardrobe, props, locations, environment state, visual style, voice references and canonical reference assets.
- **Director & Planning:** scene breakdown, shot list, camera intent, blocking, duration, transitions and production notes.
- **Asset Library:** source files, generated images/video/audio, thumbnails, metadata, provenance, rights notes and version relationships.
- **Production Orchestrator:** durable jobs, dependency graph, queues, retries, cancellation and state transitions.
- **Provider Gateway:** capability discovery, model selection, adapters, cost estimates and provider-specific request/response translation.
- **Review & Approval:** shot approval, asset selection, script revisions, budget approval and release/export approval.
- **Post-production:** assembly, edit decisions, audio mix, subtitles, captions, export profiles and delivery checks.
- **Operations & Audit:** usage, costs, failures, security events, user-visible job history and operational diagnostics.

### 4.3 Modular monolith first

Keep one deployable application/API initially, but enforce internal modules and contracts. Use a queue/worker boundary for long-running jobs when the backend is reliable enough. Do not create microservices merely because the product has many named studios.

Suggested conceptual flow:

`Web app → Tasveer API → Auth/Policy → Project Domain → Job Orchestrator → Provider Adapters → Asset Storage`

The browser must not hold provider secrets. Providers must never receive unrestricted access to Tasveer's database or arbitrary user files.

### 4.4 Durable core entities

Design and validate the domain before migrations. Candidate entities:

- `users` / `workspaces` / `memberships`
- `projects` / `project_versions`
- `stories` / `screenplay_versions` / `scenes` / `shots`
- `continuity_entities` / `continuity_snapshots` / `reference_links`
- `assets` / `asset_versions` / `asset_provenance` / `asset_rights`
- `production_jobs` / `job_steps` / `job_events`
- `approvals` / `approval_events`
- `provider_connections` / `model_capabilities` / `usage_ledger`
- `exports` / `audit_events`

Every project-owned record must carry an explicit tenant/workspace boundary. Define retention, deletion, export and recovery behavior before production storage is introduced.

## 5. Production workflow

1. **Brief:** capture purpose, audience, format, duration, language, genre, constraints and rights supplied by the creator.
2. **Story development:** generate options for logline, synopsis, outline and screenplay. Preserve versions and explain material changes.
3. **Continuity setup:** create and approve canonical character, location, prop, wardrobe and visual-style references.
4. **Director planning:** break the screenplay into scenes and shots; define camera intent, action, duration, sound and continuity dependencies.
5. **Pre-production review:** validate missing references, contradictions, content constraints, rights notes and estimated costs.
6. **Shot approval:** user approves the selected plan and any paid generation budget.
7. **Generation:** orchestrator submits bounded jobs through adapters; captures provider IDs, parameters, timestamps, cost and outputs.
8. **Quality review:** compare outputs against the approved brief, shot intent and continuity bible. Allow accept, reject, revise or regenerate.
9. **Assembly and post-production:** assemble only approved assets; support edit decisions, sound, voice, subtitles and export as capabilities become verified.
10. **Delivery:** validate file integrity, duration, audio/video streams, subtitle tracks and export metadata before calling a delivery complete.

A failed downstream shot should be traceable to its source prompt, reference assets, continuity snapshot, model/version and upstream dependencies.

## 6. Continuity intelligence

Continuity is a strategic differentiator and must be represented explicitly.

Each continuity entity should support:
- stable ID and canonical name;
- textual description and approved reference assets;
- attributes that must remain stable;
- attributes allowed to change by scene;
- scene/shot appearances and state changes;
- user-approved overrides;
- version history and source provenance.

For each shot, construct a **continuity packet** containing only relevant canonical references and current scene state. The packet should be versioned and reproducible. Do not rely on a model's implicit memory between separate generation calls.

Quality checks may compare generated outputs with reference images and structured constraints, but automated scores are advisory until validated. Human review remains the final creative decision.

## 7. AI agents: bounded roles, one accountable orchestrator

Begin with one orchestrator and small, bounded capabilities—not a swarm of autonomous agents.

Possible roles:
- Story Analyst: identifies story structure, gaps and contradictions.
- Screenplay Assistant: drafts and revises text with version tracking.
- Continuity Supervisor: detects likely visual/state inconsistencies.
- Director Assistant: proposes shot composition and production notes.
- Visual Planner: prepares image/visual prompts and reference plans.
- Production Coordinator: schedules jobs and tracks dependencies.
- Post-production Assistant: suggests edit, subtitle and sound tasks.
- Quality Reviewer: checks outputs against explicit acceptance criteria.

Every agent action must declare its inputs, outputs, tools, permission scope, cost class and whether human approval is required. Agents cannot approve their own consequential actions, expand permissions, or initiate unbounded paid retries.

## 8. Provider and model strategy

### 8.1 Adapter contract

Each provider adapter should implement a stable internal contract for:
- capability discovery;
- request validation and normalization;
- estimate/quote where supported;
- submit and status polling/webhook handling;
- cancellation where supported;
- result normalization and asset ingestion;
- provider error classification;
- usage/cost reporting;
- provider/model/version metadata.

Keep provider-specific fields in adapter metadata, not in core project records.

### 8.2 Capability registry

Store a dated capability snapshot for each model:
- task type (text, image, video, speech, music, sound, editing);
- input modalities and accepted references;
- output formats, duration, resolution and aspect ratios;
- audio support and control options;
- consistency/reference features;
- latency and availability observations;
- pricing unit and estimate method;
- licensing/usage terms URL and review date;
- geographic/age/content restrictions where applicable;
- known limitations and tested status.

A provider's marketing claim is not an acceptance test. Re-test before enabling a model for users.

### 8.3 Routing policy

Select models by task quality, continuity capability, latency, cost, terms, privacy and reliability—not by popularity alone. Use a cheap planning model for text tasks where quality is sufficient; reserve expensive video models for approved shots.

Fallback is allowed only when the alternative model is compatible with the task and the user-approved budget. Never silently change the creative result or cost class.

### 8.4 Provider-neutrality test

Tasveer should be able to replace one image or video provider without rewriting screenplay, continuity, project, asset or approval logic. A provider outage must not make project records inaccessible.

## 9. Cost, quota and paid-action controls

Before a paid action:
- show provider/model, duration, resolution, audio options, estimated cost and estimate uncertainty;
- show remaining project/account budget;
- require explicit approval for the first paid job and any material increase;
- support project and monthly spending caps;
- set maximum attempts and retry policy;
- use idempotency keys to prevent duplicate charges;
- make cancellation visible and honest about provider limitations;
- record estimates and actuals in a usage ledger.

No automatic paid retry after timeout unless the provider's job state is reconciled and the retry is within the approved policy. A timed-out HTTP request must not be assumed to mean the provider did not start work.

## 10. Security, privacy and rights

These are release blockers, not optional polish.

- Authenticate users and authorize every project, asset, job and export against the owning workspace.
- Do not use one shared service API key as a substitute for end-user identity.
- Hash API keys at rest; display raw secrets only once where appropriate.
- Store provider credentials in server-side secret storage, never frontend bundles or logs.
- Use private object storage by default; deliver media through short-lived, scoped signed URLs or authenticated streaming.
- Define public sharing as an explicit user action with revocation and expiry.
- Validate uploads by size, MIME sniffing, file signature, malware policy and safe processing.
- Protect URL-fetch features against SSRF: strict host policy, DNS/IP validation, redirect revalidation, private/link-local address blocking, egress restrictions and timeouts. Do not accept arbitrary remote URLs merely because they begin with HTTPS.
- Apply rate limits, quotas, abuse controls and per-user job limits.
- Keep audit events for auth, access, generation, approval, sharing, deletion and billing.
- Document data retention, export, deletion, backups and recovery.
- Record user-supplied rights/permissions and provider terms; do not imply generated output is automatically copyright-clear or commercially licensed.

MCP or other tool integrations must use least privilege, scoped credentials, explicit consent for consequential actions and tool-level audit logs.

## 11. Storage, jobs and reliability

- Database stores durable project metadata and job state; object storage stores large media.
- Use immutable asset versions where practical; do not overwrite the only copy of an approved asset.
- Model jobs as explicit state machines: `draft → awaiting_approval → queued → running → succeeded/failed/cancelled`.
- Persist job events so the UI can recover after refresh or reconnect.
- Use idempotent workers and bounded retries with exponential backoff and jitter.
- Reconcile provider state after network failures before resubmitting.
- Use checksums and metadata validation on ingested assets.
- Define backup/restore and deletion workflows before production use.
- Separate transient previews from approved/final assets.

## 12. Post-production and interoperability

Treat editing as a staged capability. First build a dependable internal assembly/export path; then evaluate integrations with established editing tools and interchange formats. Keep edit decisions and timeline structure portable where practical. Avoid promising a complete professional nonlinear editor until the application can deliver and test that scope.

MCP can later expose selected Tasveer resources and tools to external creative assistants. Start read-only, then narrowly scoped write actions, and only later consider high-impact actions with approvals. Keep the core API usable without MCP.

## 13. Interface and accessibility direction

- Professional light interface with neutral surfaces and restrained accent colors.
- Clear separation between Story, Director, Visual, Production, Post-production and Library workspaces.
- Persistent project status, current stage, next action and unresolved review items.
- Clear labels: planned, generating, generated, reviewed, approved, assembled, exported.
- No fake online/ready badges when services are unavailable.
- Keyboard-operable dialogs with focus containment and focus restoration.
- Respect reduced-motion settings from initial render.
- Responsive on modest laptops and mobile screens; avoid heavy background video where it harms performance.
- Explain provider, generation and storage failures in plain language with a safe recovery path.

## 14. Delivery roadmap and acceptance gates

Roadmap is capability-led, not a promise that every quarter's scope will ship. Re-plan after evidence from each gate.

### Gate A — Recover and secure the foundation

- Reconcile frontend and shared API branches before integration.
- Restore backend health and inspect runtime, database and storage without destructive changes.
- Map every consumer of the shared API before global changes.
- Resolve end-user identity, tenant authorization, private media access, key hashing/rotation and SSRF design.
- Classify tracked generated media before any deletion or migration.
- Add reproducible CI, dependency/security checks and safe test fixtures.

**Acceptance:** no cross-user access in authorization tests; media is private by default; secrets are absent from frontend bundles and source; health and diagnostics are reliable; rollback/recovery is documented.

### Gate B — Durable project foundation

- Approve domain model and data ownership.
- Implement project, story, scene, shot, continuity and asset version records only after schema review and explicit database approval.
- Add user-owned project persistence and export/backup path.
- Add job state and audit history.

**Acceptance:** project survives logout, browser clearing and another device; ownership tests pass; version history and deletion/export behavior are verified.

### Gate C — Creative intelligence and continuity

- Implement screenplay/scene/shot workflows on the durable model.
- Add continuity bible, reference assets and per-shot continuity packets.
- Add bounded assistant roles and evaluation fixtures.
- Keep AI output editable and versioned.

**Acceptance:** a test project can be planned from brief to approved shot list; revisions are traceable; continuity checks identify seeded inconsistencies without silently changing approved creative choices.

### Gate D — Controlled generation pipeline

- Add one provider adapter at a time, starting with the lowest-risk useful capability.
- Add model capability registry, preflight estimates, spending caps, approvals, idempotency and cancellation behavior.
- Run test jobs with explicit budgets and non-production data.

**Acceptance:** estimate is shown before paid work; no job runs without approval; failures do not create unbounded duplicate charges; outputs and provider metadata are linked to the correct project.

### Gate E — Assembly, audio and delivery

- Add verified video/audio ingestion, assembly, subtitles and export.
- Validate file integrity, sync, duration, format and playback.
- Test recovery after worker restart and provider timeout.

**Acceptance:** repeatable end-to-end test from approved shots to a playable, validated export, with costs, provenance and errors visible.

### Gate F — Advanced direction

Only after earlier gates are stable:
- real-time/streaming previews where APIs justify it;
- collaboration and review links;
- selected MCP integrations;
- additional model providers and optional local/open-model routes;
- advanced quality evaluation and assisted editing.

**Acceptance:** every advanced feature has a security review, cost model, user control, fallback path and measurable benefit.

## 15. Current known baseline and blockers

This section records the latest audited baseline available when this blueprint was prepared. It must be rechecked before implementation.

- The frontend's main-branch README describes a frontend-first storyboard planner, with browser-local projects and no verified video-model rendering in that baseline.
- Draft PR #15 removes a hardcoded API-key fallback and documents serious shared-API security issues; it remains unmerged.
- Draft PR #17 adds validation, browser-storage resilience, reduced-motion handling and more truthful interface claims; it remains unmerged and is stacked on PR #15.
- The companion shared API health endpoint previously returned HTTP 503; live generation/export has not been verified.
- Existing public proxy architecture does not yet prove per-user project authorization or private media isolation.
- API-key plaintext-at-rest, exposed historical credential, media access boundaries and SSRF risks require separate remediation and verification.
- Browser visual QA and a verified full end-to-end production/export test remain outstanding.

**Important:** this document is an architecture proposal, not evidence that these controls or capabilities have been implemented. Do not merge stacked PRs or claim a release-ready platform based on documentation alone.

## 16. Explicit non-goals for the initial foundation

- Training Tasveer's own foundation image/video model.
- Promising automatic feature-length films from one prompt.
- Building a full professional nonlinear editor before a reliable production pipeline exists.
- Running autonomous agents with unrestricted tools or spending.
- Requiring MCP or any single model/provider.
- Assuming local video generation is viable on low-memory consumer hardware.
- Adding crypto custody, token promises or financial features.
- Activating paid providers, subscriptions or infrastructure without an approved budget and explicit authorization.

## 17. Technology horizon review

Review this blueprint monthly at a lightweight level and formally each quarter. Track:

- model quality, multi-shot continuity and reference control;
- real-time generation and time-to-first-frame;
- native speech, music, ambience and sound effects;
- provider APIs, pricing units, quotas and refund/retry behavior;
- model licensing, output rights, provenance and watermarking;
- MCP and other interoperability standards;
- open-source/local models and realistic hardware requirements;
- security incidents, privacy practices and provider data retention;
- editing/assembly interoperability.

For every candidate technology, record: **what changed, evidence/source date, Tasveer use case, quality gain, total cost, legal/rights implications, privacy/security impact, maturity, test plan, decision and review date.** Adopt only after a small controlled evaluation.

## 18. Decision and approval log

| Decision | Current position |
|---|---|
| Product direction | AI-assisted creative production platform, filmmaking first |
| Core advantage | Production workflow, continuity, human control and reliability |
| Model strategy | Provider-neutral adapters; do not train a foundation model initially |
| Architecture | Modular monolith first; durable jobs and storage |
| AI agents | One orchestrator with bounded specialist capabilities |
| User experience | Guided and Professional modes over one project model |
| Paid generation | Explicit approval, preflight estimate and hard caps |
| Database changes | Require a separate reviewed proposal and explicit approval |
| Production deployment / public launch | Not authorized by this blueprint |
| Merge of existing draft PRs | Not authorized by this blueprint |
| Paid infrastructure/provider activation | Not authorized by this blueprint |
| Cross-product shared API changes | Require consumer mapping, regression plan and explicit approval |

## 19. Source references

1. Google Research, *Automating coherent long-form video generation*, 24 September 2026: https://research.google/blog/coherent-long-form-video-generation/
2. Runway Research, *Towards Instant Video Generation*, 10 September 2026: https://runway.com/news/research/towards-instant-video-generation
3. Model Context Protocol, *Specification 2026-07-28*: https://modelcontextprotocol.io/specification/2026-07-28
4. Model Context Protocol, *Authorization*: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
5. Model Context Protocol, *Authorization Security Considerations*: https://modelcontextprotocol.org/specification/2026-07-28/basic/authorization/security-considerations
6. Runway Dev, *How much does an AI video API cost? Pricing per second in 2026* (pricing snapshot; revalidate before use): https://dev.runwayml.com/learn/ai-video-api-pricing

---
**Founder principle:** Build a strong foundation today, create room for tomorrow, and never lose sight of the people we are trying to benefit.
