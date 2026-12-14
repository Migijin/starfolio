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
assert.match(home, /Jo Example/);
assert.doesNotMatch(
  home,
  /Alex Mercer|portfolio.sqlite|Introduce yourself|unconfigured/,
);
for (const path of ["/projects", "/blog", "/resume", "/projects/queue"])
  assert.ok(home.includes('href="' + path + '"'), path);
const projects = await check("/projects", "text/html", /Garden Clock/);
assert.match(projects, /Orchard Queue/);
for (const query of [
  "search=offline",
  "category=Backend",
  "technology=SQLite",
  "search=orchard&category=Backend&technology=Python",
]) {
  const result = await check(
    "/projects?" + query,
    "text/html",
    /Orchard Queue/,
  );
  assert.doesNotMatch(result, /Garden Clock/);
}
await check(
  "/projects?search=clock&category=Backend",
  "text/html",
  /No matching projects/,
);
const detail = await check(
  "/projects/queue",
  "text/html",
  /Recovery after interruption/,
);
for (const label of ["GitHub", "GitLab", "PyPI", "Documentation"])
  assert.ok(detail.includes(label));
await check("/projects/clock", "text/html", /greenhouse/);
await check("/blog", "text/html", /href="\/blog\/retries"/);
await check("/blog/retries", "text/html", /Idempotence/);
await check("/resume", "text/html", /Example Workshop/);
await check("/favicon.svg", "image/svg+xml", /<svg/);
await check(home.match(/href="([^"]+\.css)"/)[1], "text/css", /\{/);
await check("/sitemap.xml", "application/xml", /projects\/queue/);
for (const path of [
  "/missing",
  "/projects/retries",
  "/blog/queue",
  "/blog/getting-started-with-astro",
])
  await check(path, "text/html", /Page Not Found/, 404);
