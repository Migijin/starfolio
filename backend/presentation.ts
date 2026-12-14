import { parseDocument } from "yaml";
import { z } from "zod";
import { ConfigError } from "./config.ts";

const text = z.string().trim().min(1);
const https = z.url({ protocol: /^https$/ }).refine((value) => {
  const url = new URL(value);
  return !url.username && !url.password;
});
const links = z.array(z.strictObject({ label: text, url: https }));
const common = {
  title: text,
  summary: text.optional(),
  links: links.default([]),
  technologies: z.array(text).default([]),
  image: https.optional(),
};
const period = {
  start: z.iso.date().optional(),
  end: z.iso.date().optional(),
};
const metadata = z.discriminatedUnion("type", [
  z.strictObject({ ...common, type: z.literal("bio") }),
  z.strictObject({
    ...common,
    ...period,
    type: z.literal("employment"),
    organization: text,
  }),
  z.strictObject({
    ...common,
    ...period,
    type: z.literal("education"),
    organization: text,
  }),
  z.strictObject({
    ...common,
    ...period,
    type: z.literal("project"),
    categories: z.array(text).default([]),
    featured: z.boolean().default(false),
    status: text.optional(),
    contribution: text.optional(),
  }),
  z.strictObject({ ...common, ...period, type: z.literal("contribution") }),
  z.strictObject({
    ...common,
    type: z.literal("article"),
    published: z.iso.date().optional(),
  }),
  z.strictObject({
    ...common,
    type: z.literal("skills"),
    technologies: z.array(text).min(1),
  }),
  z.strictObject({ ...common, type: z.literal("links"), links: links.min(1) }),
]);

export function presentation(source: string, body: string) {
  if (!body.startsWith("---\n") && body !== "---") return;
  const lines = body.split("\n");
  const end = lines.indexOf("---", 1);
  const prose = lines
    .slice(end + 1)
    .join("\n")
    .trim();
  try {
    if (end < 2 || !prose) throw new Error();
    const doc = parseDocument(lines.slice(1, end).join("\n"), {
      prettyErrors: false,
      stringKeys: true,
    });
    if (doc.errors.length || doc.warnings.length) throw new Error();
    const data = metadata.parse(doc.toJS({ maxAliasCount: 0 }));
    if ("start" in data && data.start && data.end && data.start > data.end)
      throw new Error();
    return { ...data, body: prose, slug: source.slice("public/".length, -3) };
  } catch {
    throw new ConfigError(
      source + ": invalid presentation metadata or missing prose",
    );
  }
}
export type Entry = NonNullable<ReturnType<typeof presentation>>;

export function newestArticles(entries: Entry[]) {
  return entries
    .filter((entry) => entry.type === "article")
    .sort((a, b) => (b.published ?? "").localeCompare(a.published ?? ""));
}

// Standalone image lines in approved articles explicitly select local PNGs.
export function articleImages(entry: Entry) {
  if (entry.type !== "article") return [];
  const pattern = /^!\[[^\]\n]*\]\(\/article-assets\/([a-z0-9-]+)\/([a-z0-9][a-z0-9-]*\.png)\)$/gm;
  return Array.from(entry.body.matchAll(pattern))
    .filter((match) => match[1] === entry.slug)
    .map((match) => match[2]);
}
