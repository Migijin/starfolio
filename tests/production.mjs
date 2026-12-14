import assert from "node:assert/strict";

const origin = "http://127.0.0.1:4321";
const headers = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

async function check(path, type, pattern, status = 200) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin);
  const response = await fetch(url, { redirect: "error" });
  assert.equal(response.status, status, path);
  assert.ok(response.headers.get("content-type")?.startsWith(type), path);
  for (const [name, value] of Object.entries(headers)) {
    assert.equal(response.headers.get(name), value, path + " " + name);
  }
  const body = await response.text();
  assert.match(body, pattern, path);
  console.log(status, path);
  return body;
}

const home = await check("/", "text/html", /astro-island/);
assert.match(home, /rel="canonical"/);
assert.match(home, /property="og:title"/);
const blog = await check("/blog", "text/html", /href="\/blog\//);
const second = await check("/blog?page=2", "text/html", /href="\/blog\//);
assert.notEqual(blog.match(/href="\/blog\/[^"]+"/)[0], second.match(/href="\/blog\/[^"]+"/)[0]);
const article = await check("/blog/getting-started-with-astro", "text/html", /Why Astro/);
assert.match(article, /BlogPosting/);
await check("/favicon.svg", "image/svg+xml", /<svg/);
await check(home.match(/href="([^"]+\.css)"/)[1], "text/css", /\{/);
await check("/sitemap-index.xml", "application/xml", /sitemapindex/);
await check("/missing-phase-one", "text/html", /Page Not Found/, 404);
