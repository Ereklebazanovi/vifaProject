import { forwardRef } from "react";
import { Link } from "react-router-dom";
import type { LinkProps, To } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import { localizedPath } from "../../i18n/routes";
import type { Language } from "../../i18n/routes";

// Internal links keep the current language: on an English page "/services/web" becomes
// "/en/services/web". Pages without English (the blog) keep their Georgian address.
const localizeTo = (to: To, language: Language): To => {
  if (language === "ka") return to;
  if (typeof to === "string") {
    if (!to.startsWith("/")) return to;
    const [, path, rest] = to.match(/^([^?#]*)(.*)$/) ?? ["", to, ""];
    return localizedPath(path, language) + rest;
  }
  return to.pathname?.startsWith("/") ? { ...to, pathname: localizedPath(to.pathname, language) } : to;
};

export const PageLink = forwardRef<HTMLAnchorElement, LinkProps>(function PageLink({ to, ...props }, ref) {
  const { currentLanguage } = useLanguage();
  const supported = typeof document !== "undefined" && typeof document.startViewTransition === "function";
  return <Link {...props} to={localizeTo(to, currentLanguage)} ref={ref} viewTransition={supported} />;
});
