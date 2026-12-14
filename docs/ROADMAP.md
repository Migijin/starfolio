# Portfolio Roadmap

## Phase 1 — Self-hosting foundation

- Inspect upstream architecture and dependency compatibility.
- Replace Cloudflare adapter with compatible Astro Node adapter.
- Remove obsolete Cloudflare-specific integration.
- Preserve original template appearance and sample content.
- Verify reproducible pnpm installation.
- Verify Astro checks and production build.
- Start standalone production server on loopback.
- Verify homepage, blog routes, assets and error handling.
- Document local development and production startup.

## Phase 2 — Configuration and knowledge

- Single external YAML configuration.
- Typed schema and validation.
- Markdown knowledge resolution.
- Profile inheritance and authorization boundaries.
- Synthetic example configuration and fixtures.
- CLI configuration validation and profile preview.
- Automated isolation and inheritance tests.

## Phase 3 — Professional portfolio

- Professional biography, education and experience.
- Featured engineering achievements.
- GitHub, GitLab, PyPI and LinkedIn integration.
- Open-source project catalog.
- Home Assistant projects.
- Technical articles and project case studies.
- Accessible responsive navigation.
- Search engine metadata and printable resume.

## Phase 4 — Conversational interface

- Integrate assistant-ui using existing React components.
- Desktop sidebar and mobile drawer.
- Streaming responses and cancellation.
- Markdown and code rendering.
- Offline and error handling.
- Conversation disclosure and history controls.

## Phase 5 — Agent integration

- Dedicated isolated OpenClaw runtime.
- Public and invited agent configurations.
- Private inference integration.
- Model-specific reasoning verification.
- Effective tool and permission auditing.
- Usage budgets and concurrency limits.

## Phase 6 — Invitations and persistence

- SQLite schema and migrations.
- Invitation creation, expiration and revocation.
- Persistent browser-specific conversations.
- Employer and interviewer profile resolution.
- Cross-session isolation tests.
- Retention and deletion.
- Administrative conversation CLI.

## Phase 7 — Private administrative integration

- Read-only MCP interface.
- Conversation search and authorized transcript retrieval.
- Aggregate engagement reporting.
- Knowledge gap identification.
- Isolation from visitor-facing agents.

## Phase 8 — Production deployment

- Dedicated unprivileged service identities.
- Reproducible systemd deployment.
- Restricted runtime filesystem permissions.
- Health checks and bounded logging.
- Backup and recovery procedures.
- Private HTTPS integration testing.
- Public exposure only after explicit approval.

## Completion criteria

Each phase should include:
- Reproducible implementation.
- Relevant automated tests.
- Runtime verification.
- Updated documentation.
- Reviewable Git changes.
- Explicit reporting of unresolved issues.
