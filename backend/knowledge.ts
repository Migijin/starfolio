import { presentation, type Entry } from "./presentation.ts";
import fs, { lstatSync, readdirSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import {
  ConfigError,
  readConfig,
  resolveProfiles,
  type Resolved,
} from "./config.ts";

type Document = { source: string; body: string; entry?: Entry };
function roots(profile: Resolved) {
  const [, professional, employer, position] = profile.lineage;
  const directories = new Map([["public", "public"]]);
  if (professional) {
    directories.set("professional", professional);
    directories.set("infrastructure", professional);
  }
  if (employer) {
    const prefix = "employers/" + employer;
    directories.set(prefix + "/shared", employer);
    if (
      position &&
      (profile.kind === "position" || profile.lineage.length === 5)
    )
      directories.set(prefix + "/positions/" + position, position);
    if (profile.kind === "interviewer") {
      const name = profile.lineage.at(-1)!;
      directories.set(prefix + "/interviewers/" + name, name);
    }
  }
  return directories;
}

// Only match the filename in a directly authorized directory.
function documents(root: string, profile: Resolved) {
  const allowed = roots(profile);
  const files = new Map<string, Document>();
  for (const [index, pattern] of profile.knowledge.entries()) {
    const at = profile.lineage.at(-1) + " knowledge #" + (index + 1);
    const split = pattern.lastIndexOf("/");
    const dir = pattern.slice(0, split),
      file = pattern.slice(split + 1);
    const audience = allowed.get(dir);
    if (
      !audience ||
      !/^[a-z0-9*-]+\.md$/.test(file) ||
      file.split("*").length > 2
    )
      throw new ConfigError(
        at + ": unauthorized directory or invalid Markdown pattern",
      );
    let path = root;
    for (const part of dir.split("/")) {
      path = join(path, part);
      if (!lstatSync(path).isDirectory())
        throw new ConfigError(at + ": unsafe directory");
    }
    const matcher = new RegExp(
      "^" + file.slice(0, -3).split("*").join(".*") + "\\.md$",
    );
    const names = readdirSync(path)
      .filter((n) => matcher.test(n))
      .sort();
    if (!names.length) throw new ConfigError(at + ": no matching documents");
    for (const name of names) {
      const source = dir + "/" + name;
      if (files.has(source)) continue;
      const full = join(path, name);
      const stat = lstatSync(full);
      if (
        !/^[a-z0-9][a-z0-9-]*\.md$/.test(name) ||
        /(^|-)(credentials?|secrets?|passwords?|tokens?|keys?)(-|\.)/.test(
          name,
        ) ||
        !stat.isFile() ||
        stat.nlink !== 1 ||
        realpathSync(full) !== full
      )
        throw new ConfigError(at + ": unsafe document");
      const [header, ...lines] = new TextDecoder("utf8", { fatal: true })
        .decode(fs.readFileSync(full))
        .split(/\r?\n/);
      const body = lines.join("\n").trim();
      if (
        header !== "<!-- audience: " + audience + " -->" ||
        !body ||
        body.includes("\0")
      )
        throw new ConfigError(
          at + ": missing approval, audience mismatch or empty document",
        );
      const entry =
        audience === "public" ? presentation(source, body) : undefined;
      files.set(source, entry ? { source, body, entry } : { source, body });
    }
  }
  return [...files.values()];
}

export function load(file: string) {
  const config = readConfig(file);
  const profiles = resolveProfiles(config);
  const root = realpathSync(dirname(resolve(file)));
  const knowledge = new Map<string, Document[]>();
  for (const [name, profile] of profiles) {
    try {
      knowledge.set(name, documents(root, profile));
    } catch (error) {
      if (error instanceof ConfigError) throw error;
      throw new ConfigError(
        "Cannot read knowledge for " + name + " (check paths and UTF-8)",
      );
    }
  }
  return { config, profiles, knowledge };
}

export function assemble(docs: Document[], budget: number) {
  let context = "",
    bytes = 0;
  const included: string[] = [],
    omitted: string[] = [];
  for (const { source, body } of docs) {
    const block = (context ? "\n\n" : "") + "Source: " + source + "\n" + body;
    const size = Buffer.byteLength(block);
    if (bytes + size > budget) {
      omitted.push(source);
      continue;
    }
    context += block;
    bytes += size;
    included.push(source);
  }
  return { context, bytes, budget, included, omitted };
}

// Never call the administrative load() here. It opens every profile's documents.
export function loadPublic(file: string) {
  const config = readConfig(file);
  const profile = resolveProfiles(config).get("public")!;
  const docs = documents(realpathSync(dirname(resolve(file))), profile);
  const { owner, title, url, github, linkedin } = config.site;
  return {
    owner,
    title,
    url,
    github,
    linkedin,
    entries: docs.flatMap((doc) => (doc.entry ? [doc.entry] : [])),
  };
}
export type Portfolio = ReturnType<typeof loadPublic>;
