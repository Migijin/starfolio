import { articleImages } from "../../../../backend/presentation";
import type { APIRoute } from "astro";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const GET: APIRoute = ({ locals, params }) => {
  const { slug, name } = params;
  const article = locals.portfolio.entries.find((entry) => entry.slug === slug);
  if (article?.type === "article" && name && articleImages(article).includes(name)) {
    try {
      const root = realpathSync(dirname(resolve(process.env.PORTFOLIO_CONFIG!)));
      const path = join(root, "public", "article-assets", article.slug, name);
      const stat = lstatSync(path);
      if (stat.isFile() && stat.nlink === 1 && realpathSync(path) === path) {
        const bytes = readFileSync(path);
        if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
          return new Response(bytes, { headers: { "Content-Type": "image/png" } });
      }
    } catch {
      // Do not expose filesystem diagnostics.
    }
  }
  return new Response(null, { status: 404 });
};
