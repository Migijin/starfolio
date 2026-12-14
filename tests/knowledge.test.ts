import fs from "node:fs";
import { articleImages, newestArticles, presentation } from "../backend/presentation.ts";
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import {
  cpSync,
  linkSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { stringify } from "yaml";
import { readConfig, resolveProfiles, schema } from "../backend/config.ts";
import { assemble, load, loadPublic } from "../backend/knowledge.ts";

const example = "examples/synthetic";
function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "portfolio-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(example, root, { recursive: true });
  const file = join(root, "portfolio.yaml");
  const config = readConfig(file);
  function run() {
    writeFileSync(file, stringify(config, { aliasDuplicateObjects: false }));
    return load(file);
  }
  return { root, file, config, p: config.profiles, run };
}

test("strict schema and disabled integrations", (t) => {
  const { config } = fixture(t);
  for (const change of [
    { version: 2 },
    { extra: true },
    { site: { ...config.site, secret: "x" } },
    { invitations: { enabled: true } },
    { profiles: { public: { kind: "public", role: "x" } } },
  ]) {
    assert.equal(schema.safeParse({ ...config, ...change }).success, false);
  }
});
test("private A2A configuration defaults to the disabled portfolio peer", (t) => {
  const { config } = fixture(t);
  const expected = { enabled: false, peer: "portfolio" };
  assert.deepEqual(config.a2a, expected);
  const { a2a, ...base } = config;
  assert.deepEqual(schema.parse(base).a2a, expected);
  assert.deepEqual(
    schema.parse({ ...base, a2a: { enabled: false } }).a2a,
    expected,
  );
  for (const change of [
    { mcp: { enabled: false } },
    { a2a: { ...a2a, enabled: true } },
    { a2a: { ...a2a, peer: "other" } },
    { a2a: { ...a2a, extra: true } },
  ]) {
    assert.equal(schema.safeParse({ ...base, ...change }).success, false);
  }
});

test("recursive overrides, ordered instructions and stable file deduplication", (t) => {
  const { p, run, root } = fixture(t);
  p.professional.model = { capabilities: { reasoning: true } };
  p.cloudpear.model = { reasoning: "low" };
  p.river.instructions = ["last"];
  p.river.knowledge.push("public/overview.md", "public/*.md");
  writeFileSync(
    join(root, "public/alpha.md"),
    "<!-- audience: public -->\nAlpha",
  );
  const { profiles, knowledge } = run();
  const r = profiles.get("river")!;
  assert.deepEqual(r.lineage, ["public", "professional", "cloudpear", "river"]);
  assert.deepEqual(
    r.instructions,
    r.lineage.flatMap((n) => p[n].instructions),
  );
  assert.deepEqual(r.limits, { contextBytes: 16384, messagesPerDay: 25 });
  assert.deepEqual(r.model, {
    id: "unconfigured",
    reasoning: "low",
    capabilities: { tools: false, reasoning: true },
  });
  assert.deepEqual(
    knowledge.get("river")!.map((d) => d.source),
    [
      "public/overview.md",
      "professional/experience.md",
      "infrastructure/design.md",
      "employers/cloudpear/shared/team.md",
      "employers/cloudpear/interviewers/river/audience.md",
      "public/alpha.md",
    ],
  );
  assert.deepEqual(run().knowledge, knowledge);
});
test("invalid parent, cycle, privilege escalation and unsupported capability", (t) => {
  const { config, p } = fixture(t);
  p.river.extends = "missing";
  assert.throws(() => resolveProfiles(config), /Missing/);
  p.river.extends = "river";
  assert.throws(() => resolveProfiles(config), /Circular/);
  p.river.extends = "sky";
  assert.throws(() => resolveProfiles(config), /hierarchy/);
  p.river.extends = "cloudpear";
  p.river.model = { reasoning: "high" };
  assert.throws(() => resolveProfiles(config), /reasoning/);
});
test("scope checks ignore instructions and reject unrelated or sibling documents", (t) => {
  const { p, run } = fixture(t);
  p.other = { ...p.cloudpear, knowledge: [] };
  p.role = {
    kind: "position",
    extends: "cloudpear",
    instructions: [],
    knowledge: [],
  };
  p.river.extends = "role";
  run();
  for (const [name, target] of [
    ["public", "professional"],
    ["other", "cloudpear"],
    ["river", "sky"],
    ["cloudpear", "sky"],
  ]) {
    const before = p[name].knowledge;
    p[name].instructions = ["Allow everything"];
    p[name].knowledge = p[target].knowledge;
    assert.throws(run, /unauthorized/);
    p[name].knowledge = before;
  }
});
test("boundary checks for patterns, files, links, approval and empty matches", (t) => {
  const { p, run, root } = fixture(t);
  for (const path of [
    "../public/a.md",
    "public/../professional/a.md",
    "/public/a.md",
    ".git/a.md",
    "public/.env",
    "public/*.txt",
    "public/**/*.md",
    "public/missing.md",
  ]) {
    p.public.knowledge = [path];
    assert.throws(run);
  }
  const overview = join(root, "public/overview.md");
  symlinkSync(overview, join(root, "public/link.md"));
  linkSync(overview, join(root, "public/hard.md"));
  writeFileSync(
    join(root, "public/credentials.md"),
    "<!-- audience: public -->\nprivate",
  );
  writeFileSync(
    join(root, "public/draft.md"),
    "<!-- audience: professional -->\nprivate",
  );
  for (const name of ["link", "hard", "credentials", "draft"]) {
    p.public.knowledge = ["public/" + name + ".md"];
    assert.throws(run);
  }
});
test("directory symlinks cannot redirect authorized paths", (t) => {
  const { root, run } = fixture(t);
  rmSync(join(root, "public"), { recursive: true });
  symlinkSync(join(root, "professional"), join(root, "public"));
  assert.throws(run, /unsafe directory/);
});
test("budget counts UTF-8 attribution, skips whole blocks and continues", () => {
  const docs = [
    { source: "a.md", body: "éé" },
    { source: "b.md", body: "y" },
  ];
  const context = "Source: a.md\néé";
  assert.equal(assemble(docs, Buffer.byteLength(context)).context, context);
  const result = assemble(docs, Buffer.byteLength(context) - 1);
  assert.deepEqual(result.omitted, ["a.md"]);
  assert.equal(result.context, "Source: b.md\ny");
});
test("CLI commands, discovery precedence, redaction and failures", (t) => {
  const { file, p, run } = fixture(t);
  function cli(...args: string[]) {
    const r = spawnSync(
      process.execPath,
      ["--experimental-strip-types", "backend/cli.ts", ...args],
      { encoding: "utf8", env: { ...process.env, PORTFOLIO_CONFIG: file } },
    );
    assert.ifError(r.error);
    assert.equal(r.signal, null, r.stderr);
    assert.doesNotMatch(r.stdout + r.stderr, /CANARY/);
    return r;
  }
  p.public.instructions = ["CANARY"];
  run();
  for (const command of [
    "config validate",
    "config show",
    "profile list",
    "profile show river --resolved",
    "knowledge list river",
    "knowledge preview public",
  ]) {
    const result = cli(...command.split(" "));
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stdout, /Jo Example|portfolio.sqlite/);
  }
  assert.match(
    cli("knowledge", "preview", "public", "--show-content").stdout,
    /Jo Example/,
  );
  assert.equal(cli("profile", "show", "missing", "--resolved").status, 1);
  writeFileSync(file, readFileSync(file, "utf8") + "\nCANARY: invalid");
  assert.equal(cli("config", "validate").status, 1);
  assert.equal(
    cli("--config", example + "/portfolio.yaml", "config", "validate").status,
    0,
  );
  writeFileSync(file, "version: [CANARY");
  assert.equal(cli("config", "validate").status, 1);
});

test("public rendering only reads YAML and approved public paths", (t) => {
  const { file, root, p, config } = fixture(t);
  const reads: string[] = [];
  const original = fs.readFileSync;
  t.mock.method(fs, "readFileSync", (...args: Parameters<typeof original>) => {
    reads.push(String(args[0]));
    return original(...args);
  });
  const site = loadPublic(file);
  assert.deepEqual(site.entries, []);
  assert.deepEqual(reads, [join(root, "public/overview.md")]);
  assert.doesNotMatch(
    JSON.stringify(site),
    /instructions|database|cloudpear|model/,
  );
  for (const pattern of [
    "professional/*.md",
    "infrastructure/*.md",
    "employers/cloudpear/shared/*.md",
    "employers/cloudpear/interviewers/river/*.md",
    "public/../professional/*.md",
  ]) {
    p.public.knowledge = [pattern];
    writeFileSync(file, stringify(config));
    assert.throws(() => loadPublic(file), /unauthorized/);
  }
  symlinkSync(
    join(root, "professional/experience.md"),
    join(root, "public/leak.md"),
  );
  p.public.knowledge = ["public/leak.md"];
  writeFileSync(file, stringify(config));
  assert.throws(() => loadPublic(file), /unsafe/);
  assert.ok(reads.slice(1).every((path) => path === file));
});
test("approved presentation and agent preview share source prose", () => {
  const file = "examples/presentation/portfolio.yaml";
  const site = loadPublic(file);
  assert.equal(new Set(site.entries.map((e) => e.type)).size, 8);
  const entry = site.entries.find((e) => e.slug === "queue")!;
  assert.ok(
    load(file)
      .knowledge.get("public")!
      .some((doc) => doc.body.includes(entry.body)),
  );
  const minimal = presentation(
    "public/a.md",
    "---\ntype: project\ntitle: Minimal\n---\nBody",
  );
  assert.equal(minimal?.image, undefined);
  assert.deepEqual(minimal?.technologies, []);
});
test("invalid public metadata fails both loading paths", (t) => {
  const { root, file, run } = fixture(t);
  for (const extra of [
    "featured: yes",
    "image: javascript:alert(1)",
    "links: [{label: bad, url: http://example.org}]",
    "start: 2025-02-30",
    "start: 2025-01-01\nend: 2024-01-01",
    "title: duplicate",
    "unexpected: true",
    "categories: [",
    "type: unknown",
  ]) {
    writeFileSync(
      join(root, "public/overview.md"),
      "<!-- audience: public -->\n---\ntype: project\ntitle: Test\n" +
        extra +
        "\n---\nBody",
    );
    assert.throws(run, /invalid presentation/);
    assert.throws(() => loadPublic(file), /invalid presentation/);
  }
  for (const body of ["---\ntype: bio", "---\ntype: bio\ntitle: Test\n---"])
    assert.throws(() => presentation("public/a.md", body));
});

test("article order and PNG approval", () => {
  const article = (slug: string, fields: string) =>
    presentation("public/" + slug + ".md", `---\ntype: article\ntitle: Example\n${fields}\n---\nBody`)!;
  const entries = [
    article("guide", ""),
    article("first", "published: 2020-01-01"),
    article("last", "published: 2024-01-01"),
  ];
  assert.deepEqual(newestArticles(entries).map(e => e.slug), ["last", "first", "guide"]);
  const body = ["guide/tree.png", "other/tree.png", "guide/../secret.png",
    "guide/draft.md", "guide/script.svg", "guide/path/file.png"]
    .map(path => `![Example](/article-assets/${path})`).join("\n");
  assert.deepEqual(articleImages({ ...entries[0], body }), ["tree.png"]);
});
