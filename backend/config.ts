import { readFileSync } from "node:fs";
import { parseDocument } from "yaml";
import { z } from "zod";

export class ConfigError extends Error {}
const label = z.string().trim().min(1);
const slug = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,62}$/)
  .refine((s) => !Object.hasOwn(Object.prototype, s));
const count = z.int().positive();
const url = z.url({ protocol: /^https$/ }).refine((s) => {
  const u = new URL(s);
  return !u.username && !u.password && !u.search && !u.hash;
});
const limits = z.strictObject({ contextBytes: count, messagesPerDay: count });
const model = z.strictObject({
  id: label,
  reasoning: z.enum(["minimal", "low", "medium", "high"]),
  capabilities: z.strictObject({
    reasoning: z.boolean(),
    tools: z.literal(false),
  }),
});
const profile = z.strictObject({
  kind: z.enum([
    "public",
    "professional",
    "employer",
    "position",
    "interviewer",
  ]),
  extends: slug.optional(),
  knowledge: z.array(label).default([]),
  instructions: z.array(label).default([]),
  limits: limits.partial().optional(),
  model: model
    .partial()
    .extend({ capabilities: model.shape.capabilities.partial().optional() })
    .optional(),
});
const disabled = z.strictObject({ enabled: z.literal(false) });
export const schema = z.strictObject({
  version: z.literal(1),
  site: z.strictObject({
    owner: label,
    title: label,
    url,
    github: url,
    linkedin: url,
  }),
  storage: z.strictObject({ database: label }),
  openclaw: z.strictObject({ enabled: z.literal(false), model }),
  chat: z.strictObject({ limits }),
  profiles: z.record(slug, profile),
  invitations: disabled,
  a2a: disabled
    .extend({ peer: z.literal("portfolio").default("portfolio") })
    .default({ enabled: false, peer: "portfolio" }),
});
export type Config = z.infer<typeof schema>;
type Profile = Config["profiles"][string];
export type Resolved = {
  kind: Profile["kind"];
  lineage: string[];
  knowledge: string[];
  instructions: string[];
  limits: z.infer<typeof limits>;
  model: z.infer<typeof model>;
};

export function readConfig(file: string): Config {
  let doc;
  try {
    doc = parseDocument(readFileSync(file, "utf8"), {
      prettyErrors: false,
      uniqueKeys: true,
      stringKeys: true,
    });
  } catch {
    throw new ConfigError("Cannot read or parse configuration");
  }
  const issue = doc.errors[0] ?? doc.warnings[0];
  if (issue)
    throw new ConfigError(
      "Invalid YAML near line " + (issue.linePos?.[0]?.line ?? "unknown"),
    );
  let raw;
  try {
    raw = doc.toJS({ maxAliasCount: 0 });
  } catch {
    throw new ConfigError("Invalid YAML or unsupported alias");
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    const err = result.error.issues[0];
    const path = err.path
      .map((key, i) => (i === 1 && err.path[0] === "profiles" ? "*" : key))
      .join(".");
    throw new ConfigError((path || "configuration") + ": " + err.code);
  }
  return result.data;
}

const parents: Record<Profile["kind"], Profile["kind"][]> = {
  public: [],
  professional: ["public"],
  employer: ["professional"],
  position: ["employer"],
  interviewer: ["employer", "position"],
};
export function resolveProfiles(config: Config) {
  const resolved = new Map<string, Resolved>();
  const visiting = new Set<string>();
  function visit(name: string): Resolved {
    const cached = resolved.get(name);
    if (cached) return cached;
    if (visiting.has(name))
      throw new ConfigError("Circular profile inheritance");
    const p = config.profiles[name];
    if (!Object.hasOwn(config.profiles, name))
      throw new ConfigError("Missing parent or public profile");
    visiting.add(name);
    const parent = p.extends ? visit(p.extends) : undefined;
    if (
      (name === "public") !== (p.kind === "public") ||
      (parent ? !parents[p.kind].includes(parent.kind) : p.kind !== "public")
    )
      throw new ConfigError("Invalid audience hierarchy for " + name);
    const base = parent?.model ?? config.openclaw.model;
    const model = {
      ...base,
      ...p.model,
      capabilities: { ...base.capabilities, ...p.model?.capabilities },
    };
    if (
      model.reasoning !== "minimal" &&
      (!model.capabilities.reasoning || p.kind === "public")
    )
      throw new ConfigError("Unsupported reasoning for " + name);
    const result: Resolved = {
      kind: p.kind,
      lineage: [...(parent?.lineage ?? []), name],
      knowledge: [...new Set([...(parent?.knowledge ?? []), ...p.knowledge])],
      instructions: [...(parent?.instructions ?? []), ...p.instructions],
      limits: { ...(parent?.limits ?? config.chat.limits), ...p.limits },
      model,
    };
    visiting.delete(name);
    resolved.set(name, result);
    return result;
  }
  visit("public");
  for (const name of Object.keys(config.profiles)) visit(name);
  return resolved;
}
