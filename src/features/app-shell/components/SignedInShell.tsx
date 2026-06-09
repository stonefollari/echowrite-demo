import { useEffect, useState } from "react";
import type React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import type { AppState, User } from "../../../appTypes";
import { mobileNavButtonClass } from "../../../classNames";
import { DemoBanner } from "../../../components/DemoBanner";
import { Wordmark } from "../../../components/brand";
import { HamburgerIcon } from "../../../components/ui";
import { assetPath } from "../../../lib/demoEnv";

export function SignedInShell({ user, state, children }: { user: User; state: AppState; children: React.ReactNode }) {
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const avatarLetter = user.email.trim().charAt(0).toUpperCase() || "E";

  useEffect(() => {
    setIsDrawerOpen(false);
    setIsAccountOpen(false);
  }, [location.pathname]);

  const navigateAndClose = (path: string) => {
    setIsDrawerOpen(false);
    state.navigate(path);
  };

  const navigateAccount = (path: string) => {
    setIsAccountOpen(false);
    state.navigate(path);
  };
  const resetToRewriteDashboard = () => {
    setIsDrawerOpen(false);
    setIsAccountOpen(false);
    state.clearWorkspace();
    state.navigate("/dashboard");
  };
  const navItemClass = (path: string) => (
    location.pathname === path
      ? "cursor-pointer rounded-full px-3 py-2 text-sm font-semibold bg-[#173447] text-[#e8f8ff] shadow-[0_10px_28px_rgba(23,52,71,0.18)] transition hover:bg-[#173447] hover:text-[#e8f8ff]"
      : "cursor-pointer rounded-full px-3 py-2 text-sm font-semibold text-[#5f7280] transition hover:bg-white/40 hover:text-[#173447]"
  );
  const mobileItemClass = (path: string) => `${mobileNavButtonClass} ${location.pathname === path ? "bg-[#173447] text-[#e8f8ff] hover:bg-[#173447] hover:text-[#e8f8ff]" : ""}`.trim();

  return (
    <main className="echo-mirror-root min-h-screen overflow-hidden text-[#10202c]">
      <EchoAtmosphere />
      <DemoBanner />
      <header className="relative z-40 bg-transparent">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          <button className="no-button-effect flex min-w-0 items-center gap-3 text-left" type="button" onClick={resetToRewriteDashboard}>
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
          <div className="relative ml-auto flex items-center gap-1">
            <nav className="hidden items-center gap-1 rounded-full border border-white/45 bg-white/24 p-1 text-sm font-semibold text-[#5f7280] shadow-[0_12px_42px_rgba(77,126,148,0.12)] backdrop-blur-xl lg:flex">
              <button className={navItemClass("/dashboard")} type="button" onClick={() => state.navigate("/dashboard")}>Rewrite</button>
              <button className={navItemClass("/voice")} type="button" onClick={() => state.navigate("/voice")}>Voice</button>
              <button className={navItemClass("/dev")} type="button" onClick={() => state.navigate("/dev")}>Developer</button>
            </nav>
            <button className="hidden size-10 place-items-center rounded-full border border-white/45 bg-white/36 font-semibold text-[#173447] shadow-[0_12px_42px_rgba(77,126,148,0.12)] backdrop-blur-xl transition hover:border-[#6eafc8] hover:bg-white/60 lg:grid" type="button" aria-label="Open account menu" aria-expanded={isAccountOpen} onClick={() => setIsAccountOpen((value) => !value)}>
              {avatarLetter}
            </button>
            <AnimatePresence>
              {isAccountOpen ? (
                <motion.div
                  key="account-popover"
                  className="account-popover"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="truncate border-b border-[#e2e8f0] px-3 pb-3 text-sm text-[#64748b]">{user.email}</p>
                  <button className={mobileNavButtonClass} type="button" onClick={() => navigateAccount("/account")}>Account</button>
                  <button className={mobileNavButtonClass} type="button" onClick={() => navigateAccount("/settings")}>Settings</button>
                  <button className={`${mobileNavButtonClass} text-[#991b1b] hover:text-[#991b1b]`} type="button" onClick={() => { setIsAccountOpen(false); void state.logout(); }}>Log out</button>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <button className="grid size-10 place-items-center rounded-full border border-white/45 bg-white/30 text-[#173447] backdrop-blur-xl transition hover:text-[#0f172a] lg:hidden" type="button" aria-label="Open navigation" aria-expanded={isDrawerOpen} onClick={() => setIsDrawerOpen(true)}>
              <HamburgerIcon />
            </button>
          </div>
        </div>
      </header>
      {createPortal(
        <AnimatePresence>
          {isDrawerOpen ? (
            <motion.div
              key="signed-in-drawer"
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
                  <div className="min-w-0">
                    <Wordmark />
                  </div>
                  <button className="grid size-9 place-items-center rounded-md text-[#64748b] transition hover:bg-[#f8fafc] hover:text-[#142b44]" type="button" aria-label="Close navigation" onClick={() => setIsDrawerOpen(false)}>
                    <CloseIcon />
                  </button>
                </div>
                <nav className="flex flex-col gap-2">
                  <button className={mobileItemClass("/dashboard")} type="button" onClick={() => navigateAndClose("/dashboard")}>Rewrite</button>
                  <button className={mobileItemClass("/voice")} type="button" onClick={() => navigateAndClose("/voice")}>Voice</button>
                  <button className={mobileItemClass("/dev")} type="button" onClick={() => navigateAndClose("/dev")}>Developer</button>
                </nav>
                <div className="mt-5 border-t border-[#e2e8f0] pt-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full border border-[#cbd5e1] bg-white font-semibold text-[#142b44] shadow-sm">
                      {avatarLetter}
                    </div>
                    <p className="min-w-0 truncate text-sm text-[#64748b]">{user.email}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button className={mobileNavButtonClass} type="button" onClick={() => navigateAndClose("/account")}>Account</button>
                    <button className={mobileNavButtonClass} type="button" onClick={() => navigateAndClose("/settings")}>Settings</button>
                    <button className={`${mobileNavButtonClass} text-[#991b1b] hover:text-[#991b1b]`} type="button" onClick={() => { setIsDrawerOpen(false); void state.logout(); }}>Log out</button>
                  </div>
                </div>
              </motion.aside>
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body
      )}
      <div className="relative z-10 mx-auto max-w-[1600px] px-0 sm:px-6 lg:px-8 sm:pt-2">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </div>
    </main>
  );
}

function EchoAtmosphere() {
  return null;
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M6 6L18 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M18 6L6 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}
