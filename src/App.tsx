import { useLayoutEffect } from "react";
import type { ComponentType } from "react";
import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, RouterProvider, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import FacebookPixel from "./components/FacebookPixel";
import GoogleAnalytics from "./components/GoogleAnalytics";
import { LanguageProvider } from "./contexts/LanguageContext";
import { NavigationProvider } from "./contexts/NavigationContext";
import { itHref } from "./data/itServices";
import { languageOfPath, localizedPath, pathWithoutLanguage } from "./i18n/routes";
import type { Language } from "./i18n/routes";
import { marketingServices } from "./data/marketingServices";
import Layout from "./layout/Layout";
import Home from "./pages/organic/Home";

// Route-level code splitting: only the homepage ships in the initial bundle.
// Every other page loads on demand, shrinking first-load JS / improving CWV.
// Resolve the destination module before the router captures its transition.
const lazyRoute = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

const webDev = lazyRoute(() => import("./offeredServices/WebDev"));
const marketing = lazyRoute(() => import("./offeredServices/Marketing"));

// The admin and the design previews (/preview/*) are entered directly by URL,
// never via in-app navigation, so the initial path is enough to keep their
// visits out of GA and the Meta Pixel.
const isStudio =
  typeof window !== "undefined" && /^\/(studio|preview)(\/|$)/.test(window.location.pathname);

function AppShell() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (!/^\/studio(\/|$)/.test(pathname)) window.scrollTo(0, 0);
  }, [pathname]);

  // The language comes from the URL, so its provider lives inside the router.
  return (
    <LanguageProvider>
      {!isStudio && import.meta.env.VITE_GA_MEASUREMENT_ID && (
        <GoogleAnalytics measurementId={import.meta.env.VITE_GA_MEASUREMENT_ID} />
      )}
      {!isStudio && import.meta.env.VITE_FACEBOOK_PIXEL_ID && (
        <FacebookPixel pixelId={import.meta.env.VITE_FACEBOOK_PIXEL_ID} />
      )}
      <Outlet />
    </LanguageProvider>
  );
}

function AdvertisingRedirect() {
  const { pathname, search, hash } = useLocation();
  const target = localizedPath(marketingServices.advertising.href, languageOfPath(pathname));
  return <Navigate to={{ pathname: target, search, hash }} replace />;
}

// The blog is Georgian only: /en/blog/... opens the Georgian article.
function ToGeorgian() {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={{ pathname: pathWithoutLanguage(pathname), search, hash }} replace />;
}

// Every public page, once at the root (Georgian) and once under /en (English, since 2026-12-17).
const siteRoutes = (language: Language) => <>
  <Route index element={<Home />} />
  {/* Inside Layout so the hub gets the same UTM memory and WhatsApp click tracking as every page. */}
  <Route path={itHref.replace(/^\//, "")} lazy={lazyRoute(() => import("./pages/preview/ITHubPreview"))} />
  <Route path="services/web" lazy={webDev} />
  <Route path="services/web-development" lazy={webDev} />
  <Route path="industry/web/:slug" lazy={async () => ({
    Component: (await import("./pages/landing/IndustryLanding")).WebIndustryLanding,
  })} />
  <Route path="industry/marketing/:slug" lazy={async () => ({
    Component: (await import("./pages/landing/IndustryLanding")).MarketingIndustryLanding,
  })} />
  <Route path="services/ai-chatbot" lazy={lazyRoute(() => import("./pages/AIChatbot"))} />
  <Route path="inventowms" lazy={lazyRoute(() => import("./offeredServices/InventoLandingPage"))} />
  <Route path="lineup" lazy={lazyRoute(() => import("./offeredServices/LineupLandingPage"))} />
  <Route path="services/marketing" lazy={marketing} />
  <Route path="services/production" lazy={lazyRoute(() => import("./offeredServices/Production"))} />
  <Route path="services/social-media" lazy={lazyRoute(() => import("./offeredServices/SocialMedia"))} />
  <Route path="services/advertising" lazy={lazyRoute(() => import("./offeredServices/Advertising"))} />
  <Route path="services/branding" lazy={lazyRoute(() => import("./offeredServices/Branding"))} />
  <Route path="services/digital-advertising" element={<AdvertisingRedirect />} />
  <Route path="contact" lazy={lazyRoute(() => import("./pages/ContactPage"))} />
  <Route path="about" lazy={lazyRoute(() => import("./pages/AboutPage"))} />
  {language === "ka" ? <>
    <Route path="blog" lazy={lazyRoute(() => import("./pages/blog/BlogIndex"))} />
    <Route path="blog/:slug" lazy={lazyRoute(() => import("./pages/blog/BlogPost"))} />
  </> : <Route path="blog/*" element={<ToGeorgian />} />}
  <Route path="privacy" lazy={lazyRoute(() => import("./pages/PrivacyPolicy"))} />
  <Route path="terms" lazy={lazyRoute(() => import("./pages/TermsOfService"))} />
  <Route path="industry/:service/:slug" lazy={lazyRoute(() => import("./pages/landing/IndustryLanding"))} />
  <Route path="*" lazy={lazyRoute(() => import("./pages/NotFound"))} />
</>;

const loadingClass = /^\/studio(\/|$)/.test(window.location.pathname) ? "bg-[#050404]" : "bg-[#f5f5f7]";

const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<AppShell />} hydrateFallbackElement={<div className={`min-h-screen ${loadingClass}`} />}>
    <Route element={<Layout />}>
      {siteRoutes("ka")}
      <Route path="en">{siteRoutes("en")}</Route>
    </Route>

    {/* Admin routes use their own layout and navigation. */}
    <Route path="/studio" lazy={lazyRoute(() => import("./admin/AdminLayout"))}>
      <Route index element={<Navigate to="overview" replace />} />
      <Route path="overview" lazy={lazyRoute(() => import("./admin/overview/OverviewPage"))} />
      <Route path="pipeline" lazy={lazyRoute(() => import("./admin/pipeline/PipelinePage"))} />
      <Route path="contacts" lazy={lazyRoute(() => import("./admin/contacts/ContactsPage"))} />
      <Route path="sources" lazy={lazyRoute(() => import("./admin/sources/SourcesPage"))} />
      <Route path="chatbot" lazy={lazyRoute(() => import("./admin/chatbot/ChatbotDemoPage"))} />
      <Route path="campaigns" lazy={lazyRoute(() => import("./admin/send/SendPage"))} />
      <Route path="send" element={<Navigate to="/studio/campaigns" replace />} />
      <Route path="blog" lazy={lazyRoute(() => import("./pages/blog/BlogEditor"))} />
    </Route>

    {/* The old hidden address of the IT hub; vercel.json also redirects it permanently. */}
    <Route path="/preview/it" element={<Navigate to={itHref} replace />} />
    <Route path="/preview/type" lazy={lazyRoute(() => import("./pages/preview/TypeSpecimen"))} />
  </Route>,
));

const App = () => {
  return (
    <HelmetProvider>
      <NavigationProvider>
        <RouterProvider router={router} />
      </NavigationProvider>
    </HelmetProvider>
  );
};

export default App;
