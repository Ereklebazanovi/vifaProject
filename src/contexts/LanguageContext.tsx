import React, { createContext, useCallback, useContext, useEffect } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { hasEnglishVersion, languageOfPath, localizedPath, pathWithoutLanguage } from "../i18n/routes";
import type { Language } from "../i18n/routes";

interface LanguageContextType {
  currentLanguage: Language;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

// Since 2026-12-17 the language comes from the address (/en/... is English), not from
// localStorage, so Google and visitors always see the same language at the same URL.
// The provider sits inside the router (AppShell) because it reads and changes the URL.
export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const currentLanguage = languageOfPath(pathname);

  // Old links with ?lang=en open the /en address (vercel.json does the same with a 301,
  // but Vercel keeps the query, so the leftover ?lang=en is dropped here on /en pages too;
  // otherwise the ქა button would land on /page?lang=en and bounce back to English).
  useEffect(() => {
    const params = new URLSearchParams(search);
    if (params.get("lang") !== "en" || !hasEnglishVersion(pathname)) return;
    params.delete("lang");
    const rest = params.toString();
    navigate({ pathname: localizedPath(pathname, "en"), search: rest ? `?${rest}` : "", hash }, { replace: true });
  }, [pathname, search, hash, currentLanguage, navigate]);

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    // Class-based font trigger: robust against Helmet resetting the lang attribute
    document.documentElement.classList.toggle("ka", currentLanguage === "ka");
  }, [currentLanguage]);

  // The EN/ქა button opens the same page in the other language. The blog is Georgian
  // only, so from there English opens the English home page.
  const toggleLanguage = useCallback(() => {
    const target = currentLanguage === "en"
      ? pathWithoutLanguage(pathname)
      : hasEnglishVersion(pathname) ? localizedPath(pathname, "en") : "/en";
    const params = new URLSearchParams(search);
    params.delete("lang");
    const rest = params.toString();
    navigate({ pathname: target, search: rest ? `?${rest}` : "", hash });
  }, [currentLanguage, pathname, search, hash, navigate]);

  return (
    <LanguageContext.Provider value={{ currentLanguage, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
