import { next } from "@vercel/functions/middleware";

// Vercel's static redirects retain the incoming query. Drop only the legacy
// language selector, preserving campaign parameters and repeated query keys.
export const config = {
  matcher: [
    "/", "/en/:path*", "/services/:path*", "/industry/:path*",
    "/it", "/inventowms", "/lineup", "/about", "/contact", "/privacy", "/terms",
  ],
};

export default function middleware(request: Request): Response {
  const url = new URL(request.url);
  if (url.searchParams.get("lang") !== "en") return next();

  // Keep the Vercel entrypoint independent of the React app's TypeScript build.
  const path = url.pathname.replace(/^\/en(?=\/|$)/, "").replace(/\/+$/, "");
  if (!/^\/(?:services|industry|it|inventowms|lineup|about|contact|privacy|terms)(?:\/|$)/.test(path) && path) return next();
  url.pathname = "/en" + path;
  url.searchParams.delete("lang");
  return Response.redirect(url, 308);
}
