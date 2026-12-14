import { parseArgs } from "node:util";
import { ConfigError } from "./config.ts";
import { load, assemble } from "./knowledge.ts";

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      config: { type: "string" },
      resolved: { type: "boolean" },
      "show-content": { type: "boolean" },
    },
  });
  const [group, action, name] = positionals;
  const command = group + " " + action;
  const simple = ["config validate", "config show", "profile list"];
  const named = ["profile show", "knowledge list", "knowledge preview"];
  if (
    positionals.length !==
      (simple.includes(command) ? 2 : named.includes(command) ? 3 : -1) ||
    Boolean(values.resolved) !== (command === "profile show") ||
    (values["show-content"] && command !== "knowledge preview")
  )
    throw new ConfigError(
      "Expected config validate|show, profile list, profile show NAME --resolved or knowledge list|preview NAME",
    );
  const file = values.config ?? process.env.PORTFOLIO_CONFIG;
  if (!file) throw new ConfigError("Specify --config or PORTFOLIO_CONFIG");
  const { config, profiles, knowledge } = load(file);
  if (command === "config validate")
    return { valid: true, profiles: profiles.size };
  if (command === "config show") return config;
  if (command === "profile list") return [...profiles.keys()];
  const profile = profiles.get(name);
  if (!profile) throw new ConfigError("Unknown profile");
  if (command === "profile show") return profile;
  const docs = knowledge.get(name)!;
  if (command === "knowledge list") return docs.map((doc) => doc.source);
  const result = assemble(docs, profile.limits.contextBytes);
  if (!values["show-content"]) result.context = "[redacted]";
  return result;
}

try {
  const hidden = new Set([
    "owner",
    "title",
    "url",
    "github",
    "linkedin",
    "database",
    "id",
    "instructions",
  ]);
  console.log(
    JSON.stringify(
      main(),
      (key, value) => (hidden.has(key) ? "[redacted]" : value),
      2,
    ),
  );
} catch (error) {
  console.error(
    error instanceof ConfigError
      ? error.message
      : "Invalid arguments or unreadable configuration",
  );
  process.exitCode = 1;
}
