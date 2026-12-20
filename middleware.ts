import { next } from "@vercel/functions/middleware";
import { hasEnglishVersion, localizedPath } from "./src/i18n/routes.ts";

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
  if (url.searchParams.get("lang") !== "en" || !hasEnglishVersion(url.pathname)) return next();

  url.pathname = localizedPath(url.pathname.replace(/\/+$/, "") || "/", "en");
  url.searchParams.delete("lang");
  return Response.redirect(url, 308);
}
