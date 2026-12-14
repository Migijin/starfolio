import type { APIRoute } from "astro";
export const GET: APIRoute = ({ locals }) => {
  const { url, entries } = locals.portfolio;
  const paths = ["/", "/projects", "/blog", "/resume"];
  for (const item of entries) {
    if (item.type === "project") paths.push("/projects/" + item.slug);
    if (item.type === "article") paths.push("/blog/" + item.slug);
  }
  const origin = new URL(url).origin.replaceAll("&", "&amp;");
  return new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths
        .map((path) => "<url><loc>" + origin + path + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
};
