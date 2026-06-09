import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties, FormEvent } from "react";
import { useEffect, useState } from "react";
import type { AppState } from "../../../appTypes";
import { FeedbackLine } from "../../../components/ui";

type TrialMode = "style" | "voice";
type PreviewPhase = "compose" | "loading" | "results";
const PREVIEW_CHARACTER_LIMIT = 1000;
const MIN_PREVIEW_LOADING_MS = 720;

export function QuickRewriteForm({ state }: { state: AppState }) {
  const [trialMode, setTrialMode] = useState<TrialMode>(() => getInitialTrialMode());
  const [viewportWidth, setViewportWidth] = useState(() => (typeof window === "undefined" ? 1024 : window.innerWidth));
  const [previewPhase, setPreviewPhase] = useState<PreviewPhase>(() => {
    if (state.isLoading) return "loading";
    if (state.result) return "results";
    return "compose";
  });
  const showResults = previewPhase === "results" && Boolean(state.result);
  const showLoading = (previewPhase === "loading" || (previewPhase === "results" && !state.result)) && trialMode === "style";

  async function submitPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trialMode !== "style" || state.isLoading || previewPhase === "loading" || state.sourceText.trim().length === 0) return;
    const startedAt = window.performance.now();
    setPreviewPhase("loading");
    try {
      await state.runRewrite({
        variantCount: 1,
        evaluationEnabled: false,
        improvedFinalEnabled: false
      });
      const elapsed = window.performance.now() - startedAt;
      const remaining = Math.max(0, MIN_PREVIEW_LOADING_MS - elapsed);
      if (remaining > 0) await new Promise((resolve) => window.setTimeout(resolve, remaining));
    } finally {
      setPreviewPhase("results");
    }
  }

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (state.sourceText.length > PREVIEW_CHARACTER_LIMIT) {
      state.setSourceText(state.sourceText.slice(0, PREVIEW_CHARACTER_LIMIT));
    }
  }, [state.sourceText, state.setSourceText]);

  useEffect(() => {
    if (state.isLoading && previewPhase !== "loading") {
      setPreviewPhase("loading");
      return;
    }
    if (!state.result && !state.isLoading && previewPhase === "results") {
      if (state.error) setPreviewPhase("compose");
    }
  }, [previewPhase, state.error, state.isLoading, state.result]);

  return (
    <form className="grid gap-3" onSubmit={submitPreview}>
      <AnimatePresence mode="wait" initial={false}>
        {showResults ? (
          <motion.div
            className="grid gap-3"
            key="trial-results"
            initial={{ opacity: 0, y: -4, scale: 0.998 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14, scale: 0.998 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.58, ease: [0.16, 1, 0.3, 1] } }}
          >
            <TrialResults state={state} viewportWidth={viewportWidth} />
          </motion.div>
        ) : showLoading ? (
          <motion.div
            className="grid gap-3"
            key="trial-loading"
            initial={{ opacity: 0, y: 18, scale: 0.998 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.998 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.58, ease: [0.16, 1, 0.3, 1] } }}
          >
            <TrialLoading state={state} viewportWidth={viewportWidth} />
          </motion.div>
        ) : (
          <motion.div
            className="grid gap-3"
            key="trial-compose"
            initial={{ opacity: 0, y: 10, scale: 0.996 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -22, scale: 0.998 }}
            transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.58, ease: [0.16, 1, 0.3, 1] } }}
          >
            <div className="echo-compose-stack">
              <motion.section
                className="echo-glass-panel echo-source-panel relative h-[340px] p-4 pt-4 shadow-[0_24px_80px_rgba(77,126,148,0.14)] sm:h-[385px] sm:p-8 sm:pt-4"
                exit={{ opacity: 0, y: 36, scale: 0.998 }}
                transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e3a5f]">Source</p>
                  <span className="echo-chip px-2.5 py-1 text-xs font-semibold text-[#1e3a5f]">
                    Preview · {state.sourceText.length.toLocaleString()} / {PREVIEW_CHARACTER_LIMIT.toLocaleString()}
                  </span>
                </div>
                <textarea
                  className="h-[280px] w-full resize-none bg-transparent font-medium tracking-[-0.025em] text-[#10202c] outline-none transition-[font-size,line-height] duration-200 placeholder:text-[#8ba1ad] sm:h-[325px]"
                  style={getAdaptiveTextareaStyle(state.sourceText.length, viewportWidth, {
                    minRem: 0.94,
                    maxRem: 2.25,
                    startChars: 120,
                    endChars: 980,
                    largeStartChars: 54,
                    largeEndChars: 430,
                    mobileStartChars: 46,
                    mobileEndChars: 360,
                    minLineHeight: 1.16,
                    maxLineHeight: 1.18
                  })}
                  value={state.sourceText}
                  maxLength={PREVIEW_CHARACTER_LIMIT}
                  onChange={(e) => state.setSourceText(e.target.value.slice(0, PREVIEW_CHARACTER_LIMIT))}
                  placeholder="Paste a rough draft, stiff paragraph, or AI-sounding text..."
                  required
                />
                <div className="pointer-events-none absolute inset-x-4 bottom-4 h-px bg-gradient-to-r from-transparent via-[#9acfe3]/70 to-transparent sm:inset-x-8 sm:bottom-5" />
              </motion.section>
              <motion.section
                layoutId="public-preview-reflection"
                className="echo-glass-panel echo-reflection-panel echo-reflection-panel--clipped relative h-[205px] p-4 px-3 py-2 sm:h-[220px] sm:p-6 sm:py-2"
                exit={{ opacity: 0, y: 24, scale: 0.996 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="echo-reflection-sheen" />
                <div className="relative z-[1]">
                  <div className="mb-0 flex flex-wrap items-center justify-between gap-2">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4f7e90]"
                        key={`reflection-label-${trialMode}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {trialMode === "style" ? "Style reflection" : "Voice preview"}
                      </motion.p>
                    </AnimatePresence>
                    <TrialTabs trialMode={trialMode} setTrialMode={setTrialMode} />
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={trialMode}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {trialMode === "style" ? (
                        <textarea
                          className="min-h-[100px] w-full resize-none bg-transparent font-medium tracking-[-0.02em] text-[#304858]/90 outline-none transition-[font-size,line-height] duration-200 placeholder:text-[#8ba1ad] sm:min-h-[135px]"
                          style={getAdaptiveTextareaStyle(state.styleSample.length, viewportWidth, {
                            minRem: 0.88,
                            maxRem: 1.72,
                            startChars: 95,
                            endChars: 760,
                            largeStartChars: 42,
                            largeEndChars: 340,
                            mobileStartChars: 38,
                            mobileEndChars: 300,
                            minLineHeight: 1.18,
                            maxLineHeight: 1.25
                          })}
                          value={state.styleSample}
                          onChange={(e) => state.setStyleSample(e.target.value)}
                          placeholder="Paste a sample of the voice you want to echo."
                        />
                      ) : (
                        <div className="grid min-h-[100px] content-center gap-1 text-[#2a4655] sm:min-h-[135px] sm:gap-4">
                          <p className="text-base font-semibold leading-6 pt-1">Voice-aware rewriting needs an account.</p>
                          <div className="flex flex-wrap gap-1">
                            <span className="echo-chip px-2.5 py-1 text-xs font-semibold">Saved voices</span>
                            <span className="echo-chip px-2.5 py-1 text-xs font-semibold">Writing modes</span>
                            <span className="echo-chip px-2.5 py-1 text-xs font-semibold">Echo Explore</span>
                          </div>
                          <p className="text-sm leading-6 text-[#5f7280]">Saved voices & writing modes are where EchoWrite learns your real patterns across emails, posts, notes, and longer drafts.</p>
                   
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                      </div>
              </motion.section>
            </div>
            <motion.button
              layoutId="public-preview-action"
              className={`echo-button group relative w-full overflow-hidden rounded-[2rem] bg-[#173447] px-6 py-4 text-center text-[clamp(1rem,1.45vw,1.38rem)] font-semibold tracking-[0.24em] text-[#e8f8ff] disabled:cursor-not-allowed disabled:opacity-70 sm:px-8 sm:py-5 ${previewPhase === "loading" && trialMode === "style" ? "is-loading" : ""}`}
              type={trialMode === "voice" ? "button" : "submit"}
              disabled={trialMode === "style" && (state.isLoading || previewPhase === "loading" || state.sourceText.trim().length === 0)}
              onClick={trialMode === "voice" ? () => state.navigate("/signup") : undefined}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  className="echo-button-label relative z-10 gap-3"
                  key={trialMode === "voice" ? "signup" : previewPhase === "loading" ? "echoing" : "echo"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {trialMode === "voice" ? "SIGN UP" : previewPhase === "loading" ? "ECHOING..." : "ECHO"}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      <FeedbackLine error={state.error} />
    </form>
  );
}

function getInitialTrialMode(): TrialMode {
  if (typeof window === "undefined") return "style";
  return new URLSearchParams(window.location.search).get("mock") === "public-home-voice" ? "voice" : "style";
}

function TrialTabs({ trialMode, setTrialMode }: { trialMode: TrialMode; setTrialMode: (mode: TrialMode) => void }) {
  return (
    <div className="relative grid w-40 grid-cols-2 rounded-full border border-white/45 bg-white/30 p-1 text-xs font-semibold text-[#4f6470] backdrop-blur-xl sm:w-56 sm:text-sm">
      <motion.span
        className="absolute bottom-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-[#173447] shadow-[0_0_18px_rgba(110,175,200,0.24)]"
        animate={{ x: trialMode === "style" ? "0%" : "100%" }}
        transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }}
      />
      <button className={`relative z-10 rounded-full px-3 py-1 transition sm:py-2 ${trialMode === "style" ? "text-[#e8f8ff]" : "hover:text-[#173447]"}`} type="button" onClick={() => setTrialMode("style")}>Style</button>
      <button className={`relative z-10 rounded-full px-3 py-1 transition sm:py-2 ${trialMode === "voice" ? "text-[#e8f8ff]" : "hover:text-[#173447]"}`} type="button" onClick={() => setTrialMode("voice")}>Voice</button>
    </div>
  );
}

function TrialLoading({ state, viewportWidth }: { state: AppState; viewportWidth: number }) {
  return (
    <div className="grid gap-3">
      <div className="echo-compose-stack">
        <motion.section
          layoutId="public-preview-result-slot"
          className="relative grid h-[340px] place-items-center overflow-hidden p-4 pt-4 sm:h-[385px] sm:p-8 sm:pt-4"
          initial={{ opacity: 0, y: -32, scale: 0.998 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24, scale: 0.998 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.58, ease: [0.16, 1, 0.3, 1] } }}
        >
          <div className="grid justify-items-center gap-4">
            <div className="size-14 animate-spin rounded-full border-2 border-[#bad7e4]/80 border-t-[#173447]" />
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5f7280]">Sending echo</p>
          </div>
          <div className="pointer-events-none absolute inset-x-4 bottom-4 h-px bg-gradient-to-r from-transparent via-[#9acfe3]/70 to-transparent sm:inset-x-8 sm:bottom-5" />
        </motion.section>
        <motion.section
          layoutId="public-preview-source-summary"
          className="echo-glass-panel echo-reflection-panel echo-reflection-panel--clipped relative h-[205px] overflow-hidden p-4 px-3 py-2 sm:h-[220px] sm:p-6 sm:py-2"
          initial={{ opacity: 0, y: -72, scale: 0.998 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 22, scale: 0.998 }}
          transition={{ duration: 0.54, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative z-[1] grid min-h-[185px] content-start gap-3 sm:min-h-[200px]">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4f7e90]">Source</p>
              <span className="echo-chip px-2.5 py-1 text-xs font-semibold text-[#1e3a5f]">
                {state.sourceText.length.toLocaleString()} / {PREVIEW_CHARACTER_LIMIT.toLocaleString()}
              </span>
            </div>
            <p
              className="max-h-[150px] overflow-hidden whitespace-pre-wrap font-medium tracking-[-0.02em] text-[#304858]/90 transition-[font-size,line-height] duration-200 sm:max-h-[164px]"
              style={getAdaptiveTextareaStyle(state.sourceText.length, viewportWidth, {
                minRem: 0.82,
                maxRem: 1.24,
                startChars: 120,
                endChars: 700,
                largeStartChars: 48,
                largeEndChars: 320,
                mobileStartChars: 42,
                mobileEndChars: 280,
                minLineHeight: 1.16,
                maxLineHeight: 1.24
              })}
            >
              {state.sourceText}
            </p>
          </div>
        </motion.section>
      </div>
      <motion.button
        layoutId="public-preview-action"
        className="echo-button is-loading group relative w-full overflow-hidden rounded-[2rem] bg-[#173447] px-6 py-4 text-center text-[clamp(1rem,1.45vw,1.38rem)] font-semibold tracking-[0.24em] text-[#e8f8ff] opacity-90 sm:px-8 sm:py-5"
        type="button"
        disabled
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            className="echo-button-label relative z-10"
            key="echoing"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            ECHOING...
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

function TrialResults({ state, viewportWidth }: { state: AppState; viewportWidth: number }) {
  const variant = state.result?.variants[0] ?? null;

  return (
    <div className="grid gap-3">
      <div className="echo-compose-stack">
        <motion.section
          layoutId="public-preview-result-slot"
          className="echo-glass-panel echo-source-panel echo-generated-panel relative h-[340px] overflow-hidden p-4 pt-4 sm:h-[385px] sm:p-8 sm:pt-4"
          initial={{ opacity: 0, y: -36, scale: 0.998 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.62, ease: [0.16, 1, 0.3, 1] } }}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4f7e90]">Echo preview</p>
            <div className="flex items-center gap-2">
              <button className="grid size-8 place-items-center rounded-full border border-[#bad7e4]/80 bg-white/62 text-[#4f7e90] transition hover:border-[#6eafc8] hover:text-[#173447]" type="button" aria-label="Copy echo preview" onClick={() => variant ? void state.copyVariant(variant) : undefined}>
                <CopyIcon />
              </button>
              <button className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-[#bad7e4]/80 bg-white/52 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#8ba1ad]" type="button" disabled title="Create an account to explore directions">
                <span>Explore</span>
                <ExploreDirectionIcon />
              </button>
            </div>
          </div>
          <div className="h-[280px] overflow-y-auto pr-1 sm:h-[325px]">
            <p
              className="whitespace-pre-wrap font-semibold tracking-[-0.01em] text-[#12384e] transition-[font-size,line-height] duration-200"
              style={getAdaptiveTextareaStyle(variant?.text.length ?? 0, viewportWidth, {
                minRem: 0.88,
                maxRem: 1.18,
                startChars: 240,
                endChars: 950,
                largeStartChars: 140,
                largeEndChars: 520,
                mobileStartChars: 120,
                mobileEndChars: 460,
                minLineHeight: 1.28,
                maxLineHeight: 1.5
              })}
            >
              {variant?.text}
            </p>
          </div>
          <div className="pointer-events-none absolute inset-x-4 bottom-4 h-px bg-gradient-to-r from-transparent via-[#6eafc8]/70 to-transparent sm:inset-x-8 sm:bottom-5" />
        </motion.section>
        <motion.section
          layoutId="public-preview-source-summary"
          className="echo-glass-panel echo-reflection-panel echo-reflection-panel--clipped relative h-[205px] p-4 px-3 py-2 sm:h-[220px] sm:p-6 sm:py-2"
          initial={{ opacity: 0, y: -24, scale: 0.998 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.54, delay: 0.05, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.62, ease: [0.16, 1, 0.3, 1] } }}
        >
          <div className="echo-reflection-sheen" />
          <div className="relative z-[1] grid min-h-[185px] align-top gap-3 sm:min-h-[200px]">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4f7e90]">Go further</p>
              <span className="echo-chip px-2.5 py-1 text-xs font-semibold text-[#1e3a5f]">Free account</span>
            </div>
            <div>
              <h3 className="text-xl font-semibold tracking-[-0.03em] text-[#0f172a]">Train your real voice.</h3>
              <p className="mt-2 text-sm leading-6 text-[#475569]">Save voice samples, separate writing modes, and keep exploring stronger echoes with more context.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="echo-chip px-3 py-1 text-xs font-semibold text-[#1e3a5f]">Trained voices</span>
              <span className="echo-chip px-3 py-1 text-xs font-semibold text-[#1e3a5f]">Writing modes</span>
              <span className="echo-chip px-3 py-1 text-xs font-semibold text-[#1e3a5f]">Explore</span>
            </div>
          </div>
        </motion.section>
      </div>
      <motion.div
        className="grid"
        initial={{ opacity: 0, y: 8, scale: 0.996 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08, ease: [0.16, 1, 0.3, 1], layout: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
      >
        <motion.button
          layoutId="public-preview-action"
          className="echo-button group relative w-full overflow-hidden rounded-[2rem] bg-[#173447] px-6 py-4 text-center text-[clamp(0.95rem,1.25vw,1.18rem)] font-semibold tracking-[0.18em] text-[#e8f8ff] sm:px-8 sm:py-5"
          type="button"
          onClick={() => state.navigate("/signup")}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              className="echo-button-label relative z-10"
              key="signup"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              SIGN UP
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </div>
  );
}

function getAdaptiveTextareaStyle(
  length: number,
  viewportWidth: number,
  options: {
    minRem: number;
    maxRem: number;
    startChars: number;
    endChars: number;
    largeStartChars?: number;
    largeEndChars?: number;
    mobileStartChars: number;
    mobileEndChars: number;
    minLineHeight: number;
    maxLineHeight: number;
  }
): CSSProperties {
  const mobileFactor = Math.min(1, Math.max(0, (640 - viewportWidth) / 280));
  const largeFactor = Math.min(1, Math.max(0, (viewportWidth - 1024) / 360));
  const desktopStartChars = options.startChars - (options.startChars - (options.largeStartChars ?? options.startChars)) * largeFactor;
  const desktopEndChars = options.endChars - (options.endChars - (options.largeEndChars ?? options.endChars)) * largeFactor;
  const startChars = desktopStartChars - (desktopStartChars - options.mobileStartChars) * mobileFactor;
  const endChars = desktopEndChars - (desktopEndChars - options.mobileEndChars) * mobileFactor;
  const range = Math.max(1, endChars - startChars);
  const rawProgress = (length - startChars) / range;
  const progress = Math.min(1, Math.max(0, rawProgress));
  const eased = progress * progress * (3 - 2 * progress);
  const fontSize = options.maxRem - (options.maxRem - options.minRem) * eased;
  const lineHeight = options.maxLineHeight - (options.maxLineHeight - options.minLineHeight) * eased;

  return {
    fontSize: `${fontSize.toFixed(3)}rem`,
    lineHeight: lineHeight.toFixed(3)
  };
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="M6 15H5C3.9 15 3 14.1 3 13V5C3 3.9 3.9 3 5 3H13C14.1 3 15 3.9 15 5V6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function ExploreDirectionIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M5 19L19 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="M11 5H19V13" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}
