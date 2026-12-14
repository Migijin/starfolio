# Portfolio Engineering

## Mission

Build a professional engineering portfolio with an embedded,
context-aware conversational assistant named Migi.

The portfolio must remain useful when AI inference is unavailable.

## Development principles

- Preserve upstream Starfolio compatibility where practical.
- Prefer established libraries over custom implementations.
- Prefer maintainable, typed interfaces and explicit validation.
- Preserve the existing design unless a milestone requires changes.
- Avoid unnecessary dependencies and infrastructure.
- Implement one milestone at a time.
- Read docs/ROADMAP.md before beginning substantive work.
- Inspect installed versions and current source before making assumptions.

## Architecture

- Astro with the Node.js adapter in standalone server mode.
- React, TypeScript, Tailwind CSS and shadcn/ui.
- assistant-ui for conversational interfaces.
- Desktop chat sidebar and responsive mobile chat drawer.
- Dedicated OpenClaw installation for portfolio agents.
- Private OpenAI-compatible inference endpoint.
- SQLite for runtime persistence.
- YAML configuration with Markdown knowledge documents.
- Backend CLI for administration.
- Planned private A2A peer named `portfolio` for personal Migi.
- Native systemd deployment on Linux ARM64.

No required Salt, MooseFS, Docker, or Authentik dependency.

## Repository boundaries

This repository is PUBLIC.

Never commit:
- Private knowledge documents or resolved private profiles.
- Employer-specific or interviewer-specific information.
- Personal infrastructure addresses or internal hostnames.
- Credentials, invitation tokens, conversations or databases.
- Private deployment configuration.
- Real visitor information.

Use synthetic fixtures and example configuration for tests.

The sibling knowledge repository is private and independently
versioned. Do not copy its contents into this repository.

## Configuration

The application consumes one declarative external portfolio.yaml file.
Keep it suitable for future deployment by Salt without requiring Salt
for validation or operation.

Implement a validated, versioned configuration schema.

Support:
- Recursive profile inheritance.
- Scalar overrides and recursive mapping merges.
- Ordered, deduplicated knowledge inheritance.
- Ordered instruction inheritance.
- Cycle detection and missing-parent rejection.
- Strict public knowledge boundaries.
- Explicit model capability and reasoning configuration.
- Configuration validation and resolved-profile inspection.

Keep secrets and mutable runtime state outside YAML.

## Agent isolation

Public and invited agents must be isolated.

Public:
- Publicly approved professional knowledge only.
- Minimal reasoning and conservative usage limits.

Invited:
- Explicitly authorized additional knowledge.
- Application-specific and audience-specific instructions.
- Configurable reasoning and usage limits.

Neither visitor-facing agent may access:
- Personal agent memory or conversations.
- Terminal execution or unrestricted filesystem tools.
- Development credentials.
- Administrative integrations.
- Live infrastructure management interfaces.
- Arbitrary network tools.

Enforce permissions outside model instructions.
Verify effective runtime capabilities.

## Invitations and conversations

- Support opaque invitation tokens using the q URL parameter.
- Generate cryptographically random tokens.
- Store token digests rather than raw token values.
- Exchange invitations for protected browser sessions.
- Remove invitation parameters from the browser URL.
- Prevent token exposure through logs and referrers.
- Support expiration, revocation and profile reassignment.
- Revalidate authorization on every privileged request.
- Separate visitor identity from invitation identity.
- Never share conversation history between visitors.
- Persist conversations across browser restarts.
- Support new conversations and history deletion.
- Prevent expired or revoked sessions from retrieving privileged history.
- Provide transparent conversation retention disclosure.
- Treat visitor content as untrusted data.

## Administration

Prefer a CLI over an administrative web interface.

Support configuration validation, profile inspection,
invitation lifecycle management, conversation inspection,
search and aggregate usage reporting.

Keep the planned A2A peer `portfolio` disabled by default, private,
authenticated and independently authorized. Personal Migi may use it
only through read-only local application capabilities for conversation
analysis, engagement statistics, knowledge gap identification and
approved knowledge inspection. Deny visitor-facing agents access.
Inspect the installed OpenClaw runtime before defining runtime settings.

## Deployment

Development and production must use separate identities.

Production must not access developer home directories,
Git credentials, GitHub credentials or Codex authentication.

Bind application services to loopback by default.
Use private HTTPS testing before public exposure.
Keep inference and agent gateway endpoints private.

Do not enable public exposure without explicit authorization.

## Git workflow

- origin is the maintained fork.
- upstream is the original Starfolio repository.
- Use focused feature branches and commits.
- Preserve existing unrelated changes.
- Never force push.
- Never merge your own pull requests.
- Review staged changes for private information.
- Do not publish changes without authorization.

## Verification

Run appropriate type checks, builds and automated tests.
Verify behavior using the actual runtime where possible.
Document failures and unresolved assumptions.
A successful build alone does not establish working behavior.
