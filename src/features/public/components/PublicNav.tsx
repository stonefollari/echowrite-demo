import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import type { AppState } from "../../../appTypes";
import { mobileNavButtonClass, navLinkClass, primaryButtonClassNoMargin, secondaryButtonClass } from "../../../classNames";
import { DemoBanner } from "../../../components/DemoBanner";
import { Wordmark } from "../../../components/brand";
import { Button, HamburgerIcon } from "../../../components/ui";
import { assetPath } from "../../../lib/demoEnv";

export function PublicNav({ state, minimal = false }: { state: AppState; minimal?: boolean }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const location = useLocation();
  const currentPath = location.pathname;

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [currentPath]);

  const navigateAndClose = (path: string) => {
    setIsDrawerOpen(false);
    state.navigate(path);
  };
  const navigateToSection = (id: string) => state.navigate(`/#${id}`);
  const navigateToSectionAndClose = (id: string) => navigateAndClose(`/#${id}`);
  const isPath = (path: string) => currentPath === path;
  const publicNavClass = (path: string, baseClass: string) => `${baseClass} ${isPath(path) ? "bg-[#173447] text-[#e8f8ff] shadow-[0_10px_28px_rgba(23,52,71,0.18)] hover:bg-[#173447] hover:text-[#e8f8ff]" : ""}`.trim();
  const mobilePublicNavClass = (path: string) => `${mobileNavButtonClass} ${isPath(path) ? "bg-[#173447] text-[#e8f8ff] hover:bg-[#173447] hover:text-[#e8f8ff]" : ""}`.trim();

  return (
    <header className="relative z-40 bg-transparent">
      <DemoBanner />
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6 lg:px-8">
        <button className="no-button-effect flex min-w-0 items-center gap-3 text-left" type="button" onClick={() => state.navigate("/")}>
          <div className="grid size-9 shrink-0 place-items-center rounded-full border border-white/45 bg-[#173447] text-sm font-semibold text-white shadow-[0_0_26px_rgba(169,216,234,0.42)]">
            <img src={assetPath("icon/icon_logo.png")} width="18px" height="18px" style={{
              filter: 'brightness(0) invert(1)',
            }}></img>
          </div>
          <div className="min-w-0">
            <Wordmark />
            <p className="truncate text-sm leading-none text-[#64748b]">Voice-aware rewriting</p>
          </div>
        </button>
        {!minimal ? <nav className="hidden items-center gap-1 rounded-full border border-white/45 bg-white/24 p-1 text-sm font-semibold text-[#5f7280] shadow-[0_12px_42px_rgba(77,126,148,0.12)] backdrop-blur-xl lg:flex">
          {currentPath !== "/" ? <button className={publicNavClass("/", navLinkClass)} type="button" onClick={() => state.navigate("/")}>Home</button> : null}
          <button className={publicNavClass("/benefits", navLinkClass)} type="button" onClick={() => navigateToSection("benefits")}>Benefits</button>
          <button className={publicNavClass("/use-cases", navLinkClass)} type="button" onClick={() => navigateToSection("use-cases")}>Use cases</button>
          <button className={publicNavClass("/pricing", navLinkClass)} type="button" onClick={() => navigateToSection("pricing")}>Pricing</button>
          <button className={publicNavClass("/api", navLinkClass)} type="button" onClick={() => state.navigate("/api")}>API</button>
          <button className={publicNavClass("/login", secondaryButtonClass)} type="button" onClick={() => state.navigate("/login")}>Log in</button>
          <button className={publicNavClass("/signup", primaryButtonClassNoMargin)} type="button" onClick={() => state.navigate("/signup")}>Sign up</button>
        </nav> : null}
        {!minimal ? <button className="grid size-10 place-items-center rounded-full border border-white/45 bg-white/30 text-[#173447] backdrop-blur-xl transition hover:text-[#0f172a] lg:hidden" type="button" aria-label="Open navigation" aria-expanded={isDrawerOpen} onClick={() => setIsDrawerOpen(true)}>
          <HamburgerIcon />
        </button> : null}
      </div>
      {!minimal ? createPortal(
        <AnimatePresence>
          {isDrawerOpen ? (
            <motion.div
              key="public-drawer"
              className="mobile-drawer-root lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <button className="mobile-drawer-overlay" type="button" aria-label="Close navigation" onClick={() => setIsDrawerOpen(false)} />
              <motion.aside
                className="mobile-drawer-panel"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 34, mass: 0.9 }}
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#e2e8f0] pb-4">
                  <Wordmark />
                  <button className="grid size-9 place-items-center rounded-md text-[#64748b] transition hover:bg-[#f8fafc] hover:text-[#142b44]" type="button" aria-label="Close navigation" onClick={() => setIsDrawerOpen(false)}>
                    <CloseIcon />
                  </button>
                </div>
                <nav className="flex flex-col gap-2 text-sm font-semibold text-[#475569]">
                  {currentPath !== "/" ? <button className={mobilePublicNavClass("/")} type="button" onClick={() => navigateAndClose("/")}>Home</button> : null}
                  <button className={mobilePublicNavClass("/benefits")} type="button" onClick={() => navigateToSectionAndClose("benefits")}>Benefits</button>
                  <button className={mobilePublicNavClass("/use-cases")} type="button" onClick={() => navigateToSectionAndClose("use-cases")}>Use cases</button>
                  <button className={mobilePublicNavClass("/pricing")} type="button" onClick={() => navigateToSectionAndClose("pricing")}>Pricing</button>
                  <button className={mobilePublicNavClass("/api")} type="button" onClick={() => navigateAndClose("/api")}>API</button>
                </nav>
                <div className="mt-auto grid gap-2">
                  <Button kind="secondary" size="full" onClick={() => navigateAndClose("/login")}>Log in</Button>
                  <Button kind="primaryNoMargin" size="full" onClick={() => navigateAndClose("/signup")}>Sign up</Button>
                </div>
              </motion.aside>
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body
      ) : null}
    </header>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M6 6L18 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M18 6L6 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}
