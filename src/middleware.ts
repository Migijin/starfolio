import { defineMiddleware } from "astro:middleware";
import { securityHeaders } from "./security-headers.mjs";

export const onRequest = defineMiddleware(async (_ctx, next) => {
  const response = await next();
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }
  return response;
});
