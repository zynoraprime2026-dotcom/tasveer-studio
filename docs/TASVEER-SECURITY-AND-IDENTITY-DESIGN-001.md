# Tasveer Security and Identity Design 001

**Status:** Design proposal — not an implementation approval  
**Date:** 2 January 2027  
**Product:** Tasveer — AI Creative Production Studio  
**Repositories:** `tasveer-studio` and shared `studio-api`

## 1. Purpose and decision boundary

This document defines a secure, staged design for Tasveer user identity, workspace and project ownership, service-to-service authentication, private media, production-job authorization and migration safety.

It is a design artifact only. It does not authorize:
- selecting or provisioning an authentication provider;
- creating a database, project, bucket, queue or paid service;
- changing schemas, running migrations or altering production data;
- revoking or rotating credentials;
- changing shared Studio API behavior;
- merging, deploying or launching a public release.

The guiding principle is to strengthen Tasveer without breaking other products that consume the shared Studio API.

## 2. Evidence-based current-state findings

The repository review supports these findings:

1. Tasveer's Vercel server-side proxy attaches one shared `STUDIO_API_KEY` when forwarding requests. The reviewed proxy path does not validate an individual end-user session first.
2. Studio API movie ownership is currently checked against the calling API key (`mvOwn(id, key)`). Requests proxied with the same service key therefore do not establish separate ownership for individual Tasveer visitors.
3. The Studio API's developer key validation uses direct lookup of the supplied key; the current design stores raw key values in the developer-key database field. This needs a hash-at-rest migration design.
4. `/media/:id` and `/media/video/:id` have been identified outside the general `/v1` API-key middleware. Their intended public/private access contract needs explicit definition.
5. Tasveer's browser-local draft library is not durable account storage.
6. Tasveer PR #15 removes a hardcoded credential fallback, but remains a draft and does not itself revoke the historical credential.
7. Studio API PR #28 adds owner-only checks to selected administrative routes. It does not provide per-user Tasveer identity or ownership.
8. Studio API issue #26 already tracks key hashing, media access, consumer mapping, tests and migration/rollback concerns.

These findings are scoped to the source reviewed. Runtime health, deployed configuration, production database state and every external API consumer have not been independently verified by this document.

## 3. Security objectives

Tasveer must provide:

- **Authenticated identity:** every protected request is associated with a verified, active user session.
- **Server-derived identity:** user identity is derived from validated session/token claims, never trusted from a browser-supplied user ID.
- **Explicit ownership:** every private workspace, project, scene, asset, job and export has an owner or workspace relationship.
- **Authorization on every operation:** read, create, update, delete, render, status, download, share and export paths enforce permissions.
- **Private by default:** private assets are not made public merely because their identifiers are difficult to guess.
- **Credential separation:** end-user sessions, Tasveer service credentials, Studio API developer keys and AI-provider secrets are distinct credential classes.
- **Least privilege:** each service credential has a bounded product, audience, operation set and rotation path.
- **Auditability:** security-sensitive actions have attributable audit events without logging secrets or unnecessary personal data.
- **Recoverability:** account access, project records, assets and long-running jobs have documented recovery paths.
- **Cost safety:** paid generation requires an explicit user action and a cost/usage disclosure before execution.

## 4. Proposed logical architecture

### 4.1 Request path

1. User signs in through an authentication provider that will be selected only after a separate assessment and approval.
2. The browser receives a session mechanism appropriate to the selected provider and hosting architecture. Prefer secure, HttpOnly, SameSite cookies where a server-managed session architecture is adopted; define CSRF protection for state-changing requests.
3. The Tasveer server/API boundary validates the session, expiry, issuer, audience and relevant claims.
4. The server resolves the authenticated user and workspace membership from trusted server-side context.
5. A policy layer checks the requested resource and operation.
6. The Tasveer backend calls shared Studio API using a separate product-scoped service credential.
7. User/workspace context is propagated only through a signed, short-lived, audience-restricted internal assertion or a server-side mapping. The shared API must not trust arbitrary client-supplied identity headers.
8. The result is returned only after response and media access policies are enforced.

### 4.2 Trust boundaries

- **Browser:** untrusted; may hold a user session, but never privileged provider or shared service secrets.
- **Tasveer application/API:** trusted enforcement boundary after authentication; owns authorization decisions and user-facing quotas.
- **Shared Studio API:** shared capability service; must authenticate product callers and enforce the agreed product/resource boundary.
- **AI providers:** external processors; receive only the minimum required prompt and asset data for an approved job.
- **Storage:** private by default; access mediated by authorization or narrowly scoped, short-lived signed URLs.

### 4.3 Separation of credentials

| Credential | Purpose | Where it may exist |
|---|---|---|
| User session | Authenticate an end user | Browser session mechanism and server validation |
| Tasveer service credential | Authenticate Tasveer server to shared API | Server-side secret manager only |
| Studio API developer key | Existing API-client authentication during transition | Server-side only; hash at rest in target design |
| Provider API secret | Call model/provider services | Provider gateway/server only |
| Signed media URL | Temporary access to a specific object | Short-lived client-visible URL, narrowly scoped |

Do not reuse the user session as a Studio API key. Do not put any service or provider secret in a `VITE_` variable, browser bundle, local storage or client-readable configuration.

## 5. Identity and authorization contract

### 5.1 Minimum authenticated principal

The application should resolve a principal containing:

- stable internal user identifier;
- authentication issuer and subject mapping;
- account/session status;
- authentication time and expiry;
- current workspace context, if applicable;
- role/permission information loaded or validated server-side.

Email address is not a suitable primary ownership key because it can change.

### 5.2 Proposed resource relationships

| Resource | Required relationship |
|---|---|
| Workspace | Has an owner and membership/role records |
| Project | Belongs to one workspace; records creator |
| Screenplay / story bible | Belongs to a project |
| Character / environment / prop | Belongs to a project |
| Scene / shot | Belongs to a project |
| Approval | References a project item and approving principal |
| Production job | Belongs to project/workspace and records requester |
| Asset | Belongs to project/workspace and records creator, storage key and visibility |
| Export | Belongs to project/workspace and records creator and access policy |
| Share grant | Explicitly identifies resource, recipient/scope, permissions and expiry |

This is a logical model, not a proposed migration script or final physical schema.

### 5.3 Authorization rules

- Deny by default.
- Verify ownership or membership for every request, including status and retry endpoints.
- Never authorize by resource ID alone.
- Avoid exposing whether another user's private resource exists; use a consistent not-found response where appropriate.
- Enforce workspace role permissions server-side.
- Prevent users from assigning themselves an owner/admin role through request payloads.
- Validate access again when a queued job executes and when an asset is downloaded; authorization at job creation does not permanently authorize all future access.
- Revoke or expire share grants and sessions when appropriate.
- Keep public publishing as an explicit separate action.

## 6. Shared Studio API compatibility strategy

The shared Studio API serves more than Tasveer. It must not be converted into a Tasveer-only identity service.

Before implementation, produce a consumer inventory covering:
- product/repository and owner;
- API routes used;
- credential type and provisioning path;
- resource ownership model;
- media download behavior;
- rate-limit and usage expectations;
- compatibility requirements and release dependencies.

The inventory is incomplete until route usage has been checked against repositories, deployment configuration and available logs. Search results alone do not prove that a consumer does not exist.

Preferred migration strategy:

1. Add a Tasveer-specific authenticated boundary or namespace with explicit service identity.
2. Keep existing product routes and credentials working during a documented transition.
3. Introduce product-scoped authorization and ownership mapping for Tasveer resources.
4. Add compatibility tests for each known consumer before changing shared middleware.
5. Deprecate old paths/credentials only after consumer owners approve and migration evidence exists.

Do not solve Tasveer's identity gap by trusting an `X-User-ID` header from the browser or by making every visitor share one movie owner.

## 7. API-key protection and rotation

Target design for developer/service keys:

- Generate high-entropy, unguessable credentials.
- Store a cryptographic verifier, not the raw key. Use a reviewed password/key hashing approach; for high-entropy API keys, a keyed HMAC verifier with a separately managed pepper is a candidate, subject to security review.
- Show the full credential only at creation/rotation time.
- Store a non-secret key identifier/prefix for lookup and operations.
- Support expiry, revocation, last-used metadata and controlled overlap during rotation.
- Never log keys, hashes, cookies, authorization headers or provider secrets.
- Audit key creation, revocation and rotation.
- Provide a tested rollback and emergency revocation procedure.

The currently exposed historical credential must be treated as compromised until its issuer confirms revocation. This document does not revoke or rotate it.

## 8. Private media access

Default policy: private project media remains private.

Preferred access patterns:
- authenticated streaming through an authorization-checking endpoint; or
- short-lived signed object URLs scoped to one object and an appropriate HTTP method.

Requirements:
- Check user/workspace permission before issuing a signed URL.
- Keep URL expiry short and avoid logging complete signed URLs.
- Separate public published assets from private working assets.
- Apply content-type, size and object-key validation.
- Prevent path traversal and arbitrary filesystem access.
- Define deletion, retention, backup and legal-hold behavior.
- Test that an account cannot read another account's image, video, subtitle, audio, thumbnail or export.

An unguessable media ID is not an access-control policy.

## 9. Remote URL and SSRF protection

Any server-side feature that fetches a user-provided image, video, audio or reference URL must use a central safe-fetch policy.

The policy should:
- allow only explicitly supported schemes (normally HTTPS);
- reject loopback, private, link-local, multicast, reserved and metadata-service IP ranges;
- resolve DNS and validate the resulting addresses;
- revalidate every redirect destination and limit redirect count;
- defend against DNS rebinding and mixed public/private DNS answers;
- enforce connection/read timeouts and response-size limits;
- validate content type and file signatures rather than trusting extensions;
- restrict outbound network access where the hosting platform permits;
- record safe diagnostic metadata without storing credentials embedded in URLs.

This needs tests for IPv4, IPv6, redirects, DNS rebinding cases, oversized responses and deceptive URL syntax.

## 10. Jobs, quotas and cost controls

- Persist each production job with requester, workspace, project, requested capability, provider/model selection, cost estimate, approval record, idempotency key and lifecycle state.
- Require approval before any billable generation.
- Make retries idempotent so network retries do not create duplicate paid jobs.
- Support cancellation and clear cancellation semantics for providers that cannot stop work already submitted.
- Enforce quotas and concurrency at user/workspace level in durable shared storage, not only process memory.
- Re-check authorization before status, retry, cancel, result retrieval and asset delivery.
- Record estimated and actual usage/cost, provider request IDs and failure reasons.
- Do not automatically retry expensive or billable failures without an explicit policy and user approval.

## 11. Audit, privacy and account lifecycle

Audit events should cover sign-in/security events, membership changes, permission denials, sharing, publishing, deletion, credential lifecycle and paid job approval.

Audit logs must not contain passwords, raw API keys, bearer tokens, cookies, full signed URLs or unnecessary prompt/private content.

Define:
- session expiry and revocation;
- account recovery and email/identity changes;
- workspace member removal;
- export and deletion requests;
- asset retention and backup lifecycle;
- incident response and breach notification responsibilities;
- data minimization and provider data-sharing disclosures.

Exact legal and regulatory obligations require a separate review for the jurisdictions and customer types Tasveer serves.

## 12. Testing and acceptance criteria

### Authentication
- Unauthenticated requests to protected routes are rejected.
- Expired, revoked, wrong-issuer and wrong-audience sessions are rejected.
- Browser-supplied user IDs cannot override the verified principal.
- Session fixation, CSRF and cookie settings are tested for the chosen architecture.

### Authorization and isolation
- User A cannot list, read, update, delete, render, retry, cancel, download or export User B's resources.
- Workspace members receive only their assigned permissions.
- Removing membership immediately blocks future protected access.
- Guessing or changing IDs does not bypass checks.
- Job workers and media delivery re-check the ownership policy.

### Credentials and service boundaries
- No service/provider secret appears in browser bundles, source history or logs.
- Invalid, expired and revoked service credentials fail closed.
- Key hashes cannot be used as credentials.
- Tasveer credentials cannot call unrelated privileged product operations.
- Known non-Tasveer API consumers pass regression tests.

### Media and URL fetching
- Private assets require authorization or a valid short-lived signed URL.
- Expired/revoked links fail.
- SSRF test cases are blocked, including redirects to private destinations.
- File size, content type and object key constraints are enforced.

### Jobs and costs
- Duplicate submissions with the same idempotency key do not create duplicate billable jobs.
- Quotas are enforced across server instances.
- No paid generation begins without a recorded approval.
- Cancellation, timeout and retry states are recoverable and auditable.

### Recovery and release
- Database backup and restore are demonstrated.
- Migration rollback is rehearsed on a non-production copy.
- CI, integration, security and end-to-end tests pass.
- Production rollout has monitoring, a staged plan and a rollback owner.

## 13. Staged implementation plan

| Stage | Deliverable | Gate |
|---|---|---|
| 0 | Complete shared API consumer and route inventory | No global auth changes before completion |
| 1 | Final identity provider and session architecture decision | Explicit approval |
| 2 | Tasveer-specific identity and authorization boundary | Isolated branch and automated tests |
| 3 | Ownership model and migration plan | Backup/restore and rollback evidence |
| 4 | Hashed service credentials and rotation | Consumer compatibility and explicit credential approval |
| 5 | Private media and safe URL fetching | Cross-user and SSRF tests |
| 6 | Durable jobs, quotas and cost ledger | Idempotency and billing safety tests |
| 7 | Multi-user security validation | Independent review and explicit release approval |

## 14. Decisions intentionally left open

1. Authentication provider and account recovery mechanism.
2. Whether Tasveer needs personal workspaces only initially or team workspaces at first release.
3. Exact database/storage placement and ownership boundaries.
4. Whether shared Studio API gains a dedicated Tasveer namespace or Tasveer uses a separate gateway service.
5. Exact service-credential format, verifier/pepper management and rotation overlap.
6. Private media storage and signed URL implementation.
7. Retention, deletion and backup policies.
8. Consumer inventory and compatibility owners for every shared API domain.

These decisions require evidence and, where they create infrastructure or alter production, separate approval.

## 15. Release and governance rules

- Documentation and isolated branch work may proceed without production side effects.
- No production deployment, public launch, merge, paid infrastructure, provider activation, credential rotation or database mutation is implied by this design.
- Shared API changes require a consumer impact assessment and regression coverage.
- Preserve existing user data and approved scope.
- Report work as read-only, implemented, tested, previewed or deployed accurately; never conflate these states.

**Design principle:** Build a strong foundation today, create room for tomorrow, and never lose sight of the people we are trying to benefit.
