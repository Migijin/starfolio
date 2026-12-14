import { securityHeaders } from "./src/security-headers.mjs";

process.env.HOST = "127.0.0.1";
process.env.PORT = "4321";
process.env.ASTRO_NODE_AUTOSTART = "disabled";

const { startServer } = await import("./dist/server/entry.mjs");
const { server } = startServer();

// The standalone adapter serves prerendered pages and assets before Astro middleware.
server.server.prependListener("request", (_request, response) => {
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.setHeader(name, value);
  }
});
