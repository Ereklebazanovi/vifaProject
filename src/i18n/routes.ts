// Which language a URL is in, and the same page's address in the other language.
// Georgian lives at the root (/services/web), English under /en (/en/services/web).
// Since 2026-12-17 the address alone decides the language, so every page has one
// language per URL: Google indexes both versions and links them with hreflang.

export type Language = "ka" | "en";

export const SITE_URL = "https://vifadigital.ge";

export const languageOfPath = (path: string): Language =>
  path === "/en" || path.startsWith("/en/") ? "en" : "ka";

/** The Georgian (root) form of a path: "/en/services/web" -> "/services/web", "/en" -> "/". */
export const pathWithoutLanguage = (path: string) =>
  languageOfPath(path) === "en" ? path.slice(3) || "/" : path;

/** Pages that exist in English: every public page except the blog (Georgian only), the 404 and the admin. */
export const hasEnglishVersion = (path: string) =>
  !/^\/(blog|studio|preview|api|404)(\/|$)/.test(pathWithoutLanguage(path));

/** The path of the same page in the given language; pages without English stay Georgian. */
export const localizedPath = (path: string, language: Language) => {
  const base = pathWithoutLanguage(path);
  if (language === "ka" || !hasEnglishVersion(base)) return base;
  return base === "/" ? "/en" : `/en${base}`;
};

/** Absolute URL of a page in the given language. */
export const localizedUrl = (path: string, language: Language) => `${SITE_URL}${localizedPath(path, language)}`;
