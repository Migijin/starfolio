# Configuration and knowledge

Run from the application checkout with Node 22.12+ and pnpm. The administrative CLI uses Node's TypeScript stripping. Astro never imports this backend. Keep the real YAML and its Markdown tree in a separate private checkout outside the application, build output and web root.

```sh
pnpm portfolio config validate --config examples/synthetic/portfolio.yaml
export PORTFOLIO_CONFIG="$PWD/examples/synthetic/portfolio.yaml"
pnpm portfolio config show
pnpm portfolio profile list
pnpm portfolio profile show river --resolved
pnpm portfolio knowledge list river
pnpm portfolio knowledge preview river
pnpm portfolio knowledge preview river --show-content
pnpm test
```

The explicit option wins. Every command validates the whole tree and exits nonzero on failure. Use `pnpm --silent portfolio` for JSON stdout. Profile identifiers, relative paths, limits and capability flags are visible. Use nonsensitive slugs. Identity fields, URLs, database path, model ID, instructions and document text are hidden by default. Only use explicit content preview in a trusted terminal. Keep output private.

## Private agent configuration

The application accepts one declarative portfolio.yaml. Future Salt deployment can manage this file externally. Local validation and operation require no Salt installation.

The optional `a2a` section defaults to the following values. Remove the obsolete `mcp` key from older files before validation.

```yaml
a2a: { enabled: false, peer: portfolio }
```

Phase 2 accepts only these values. The peer name identifies a planned private agent for personal Migi and grants no visitor profile access. Future read-only local capabilities will cover conversation analysis, engagement statistics, knowledge gap identification and approved knowledge inspection. No runtime connection settings are defined.

## Authoring

Start with [the synthetic example](../examples/synthetic/portfolio.yaml). Version 1 requires strict keys, HTTPS site links and no YAML aliases. Keep secrets and runtime data outside the configuration. Storage and daily limits describe future settings. Integrations and tools stay disabled. Minimal reasoning is required for public access. Higher levels require an explicit reasoning capability.

Each profile has a globally unique lowercase slug and a required kind. The only root is public. Follow the hierarchy below. A child overrides individual model, capability and limit fields, appends instructions in ancestor order and inherits its ancestors' documents. Instructions cannot grant access. Every selected file must start with an exact approval line such as `<!-- audience: public -->`. Use the owning profile slug after audience. Approval includes all descendants.

| Kind | Parent kind | Additional directories relative to portfolio.yaml |
| --- | --- | --- |
| public | none | public/ |
| professional | public | professional/ and infrastructure/ |
| employer | professional | employers/COMPANY/shared/ |
| position | employer | employers/COMPANY/positions/ROLE/ |
| interviewer | employer or position | employers/COMPANY/interviewers/PERSON/ |

For example, add the following entries under profiles, create each referenced file and give each its corresponding approval line. Keep role material out of shared files when multiple positions exist. Extend the employer directly for an interviewer without a specific position.

```yaml
  starplum:
    kind: employer
    extends: professional
    knowledge: [employers/starplum/shared/overview.md]
  orchard-lead:
    kind: position
    extends: starplum
    knowledge: [employers/starplum/positions/orchard-lead/role.md]
  pat:
    kind: interviewer
    extends: orchard-lead
    knowledge: [employers/starplum/interviewers/pat/topics.md]
```

Review facts, sources, dates and confidentiality before marking a document approved. Use UTF-8 Markdown, lowercase letters, digits and hyphens with a .md suffix. Add a literal path or quote a single filename wildcard such as `"professional/project-*.md"`. Directory wildcards, recursive globs, hidden paths, credential filenames, links, unmatched patterns and unapproved matches fail validation. Keep drafts elsewhere. Run validation and inspect lists for the target, public and sibling profiles after edits.

Matches sort by filename within each pattern. The first occurrence of a relative path wins. Preview strips approval lines, normalizes CRLF and trims surrounding whitespace. The UTF-8 byte budget includes source labels and separators. Blocks that do not fit are omitted whole and later documents can still fit. Preview reports both lists. Instructions are separate from this document budget.

Use a trusted, stable checkout during validation. Filesystem checks assume no concurrent hostile writers. Approval markers are editorial controls and cannot detect arbitrary secrets embedded in approved prose.
