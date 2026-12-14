import { loadPublic } from "../backend/knowledge";
import { defineMiddleware } from "astro:middleware";
import { securityHeaders } from "./security-headers.mjs";

export const onRequest = defineMiddleware(async (ctx, next) => {
  let response: Response | undefined;
  try {
    const file = process.env.PORTFOLIO_CONFIG;
    if (!file) throw new Error();
    ctx.locals.portfolio = loadPublic(file);
  } catch {
    response = new Response(
      "Portfolio unavailable. Check PORTFOLIO_CONFIG and validate knowledge.",
      { status: 503 },
    );
  }
  response ??= await next();
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }
  return response;
});
