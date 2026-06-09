import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, Dispatch, ReactNode, SetStateAction } from "react";
import { lengthPreferences, outputFormats } from "../../../appConstants";
import type { AppState, RewriteRequestPayload } from "../../../appTypes";
import type { ExploreDirection, LengthPreference, OutputFormat, RewriteVariant, VoiceWithModes } from "../../../types";

type MirrorMode = "style" | "voice";
type RewriteView = "compose" | "results";

export function EchoRewriteDashboard({ state }: { state: AppState }) {
  const [mirrorMode, setMirrorMode] = useState<MirrorMode>(state.styleSample.trim() ? "style" : "voice");
  const [instructionsOpen, setInstructionsOpen] = useState(Boolean(state.instructionBlurb.trim()));
  const [view, setView] = useState<RewriteView>(state.result || state.isLoading ? "results" : "compose");
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [viewportWidth, setViewportWidth] = useState(() => (typeof window === "undefined" ? 1024 : window.innerWidth));

  const selectedVoice = state.voices.find((voice) => voice.id === state.selectedVoiceId) ?? state.voices[0] ?? null;
  const availableModes = selectedVoice?.modes ?? [];
  const selectedMode = availableModes.find((mode) => mode.id === state.selectedModeId) ?? availableModes.find((mode) => mode.isDefault) ?? availableModes[0] ?? null;
  const variants = state.result?.variants ?? [];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (state.result || state.isLoading) setView("results");
    else setView("compose");
  }, [state.result, state.isLoading]);

  useEffect(() => {
    if (!state.result) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMirrorMode(state.result.meta.usedStyleSample ? "style" : "voice");
  }, [state.result]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!selectedVariantId && variants[0]) setSelectedVariantId(variants[0].id);
  }, [selectedVariantId, variants]);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const hasContent = state.sourceText.trim().length > 0;

  async function runEcho() {
    setView("results");
    await state.runRewrite(getRewriteOverrides());
  }

  function getRewriteOverrides(): Partial<RewriteRequestPayload> {
    if (mirrorMode === "style") {
      return {
        personaId: null,
        modeId: null,
        styleSample: state.styleSample || null,
        aiStrictness: "max",
        styleStrength: "strong",
        rewriteDepth: "full"
      };
    }

    return {
      styleSample: null,
      personaId: selectedVoice?.id ?? null,
      modeId: state.selectedModeId === "auto" ? null : state.selectedModeId || selectedMode?.id || null,
      aiStrictness: "max",
      styleStrength: "strong",
      rewriteDepth: "full"
    };
  }

  return (
    <section className="echo-dashboard-shell relative mx-auto grid min-h-[calc(100vh-7rem)] max-w-[1120px] content-center px-0 pb-6 sm:px-0 sm:pb-10">
      <AnimatePresence mode="wait" initial={false}>
        {view === "compose" ? (
        <motion.div
          key="compose"
          initial={{ opacity: 0, y: 14, scale: 0.998 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.998 }}
          transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="echo-compose-stack">
            <motion.section
              className="echo-glass-panel echo-source-panel relative min-h-[260px] p-4 sm:min-h-[300px] sm:p-8 pt-4 sm:pt-4"
              exit={{ opacity: 0, y: -18, scale: 0.998 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5f7280]">Source</p>
                <span className="rounded-full border border-[#c7dce7]/70 bg-white/38 px-3 py-1 text-xs font-semibold text-[#5f7280]">
                  {state.sourceText.length.toLocaleString()} / {state.planCapabilities.maxSourceChars.toLocaleString()}
                </span>
              </div>
              <textarea
                className="min-h-[250px] sm:min-h-[290px] w-full resize-none bg-transparent font-medium tracking-[-0.025em] text-[#10202c] outline-none transition-[font-size,line-height] duration-200 placeholder:text-[#8ba1ad]"
                style={getAdaptiveTextareaStyle(state.sourceText.length, viewportWidth, {
                  minRem: 1.05,
                  maxRem: 2.25,
                  startChars: 150,
                  endChars: 1250,
                  mobileStartChars: 70,
                  mobileEndChars: 470,
                  minLineHeight: 1.16,
                  maxLineHeight: 1.18
                })}
                value={state.sourceText}
                maxLength={state.planCapabilities.maxSourceChars}
                onChange={(event) => state.setSourceText(event.target.value)}
                placeholder="Paste source text here..."
              />
              <div className="pointer-events-none absolute inset-x-4 bottom-4 h-px bg-gradient-to-r from-transparent via-[#9acfe3]/70 to-transparent sm:inset-x-8 sm:bottom-5" />
            </motion.section>

            <motion.section
              className="echo-glass-panel echo-reflection-panel relative min-h-[200px] sm:min-h-[250px] pb-2"
              exit={{ opacity: 0, y: -10, scale: 0.998 }}
              transition={{ duration: 0.38, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="echo-reflection-sheen" />
              <div className="relative z-[1] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pt-4">
                <AnimatePresence mode="wait">
                  <motion.p
                    className="hidden text-sm font-semibold uppercase tracking-[0.18em] text-[#5f7280] sm:flex"
                    key={`${mirrorMode}-label`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {mirrorMode === "style" ? "Style reflection" : "Voice reflection"}
                  </motion.p>
                </AnimatePresence>
                <MirrorTabs mirrorMode={mirrorMode} setMirrorMode={setMirrorMode} />
              </div>
              <div className="p-4 pt-0 sm:p-8 py-0 sm:py-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={mirrorMode}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {mirrorMode === "style" ? (
                      <StyleMirror state={state} viewportWidth={viewportWidth} />
                    ) : (
                      <VoiceMirror state={state} selectedVoice={selectedVoice} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.section>
          </div>

          <motion.div
            className="mt-7 grid gap-3"
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.36, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          >
            <Instructions state={state} isOpen={instructionsOpen} setIsOpen={setInstructionsOpen} />
            <button
              className="echo-button group relative w-full overflow-hidden rounded-[2rem] bg-[#173447] px-6 py-4 text-center text-[clamp(1rem,1.45vw,1.38rem)] font-semibold tracking-[0.24em] text-[#e8f8ff] shadow-[0_24px_70px_rgba(23,52,71,0.30),inset_0_1px_0_rgba(255,255,255,0.20),inset_0_-12px_28px_rgba(2,14,24,0.20)] disabled:cursor-not-allowed disabled:opacity-55 sm:px-8 sm:py-5"
              type="button"
              disabled={!hasContent || state.isLoading}
              onClick={() => void runEcho()}
            >
              <span className="echo-button-label relative z-10">{state.isLoading ? "ECHOING" : "ECHO"}</span>
            </button>
            {state.error ? <p className="rounded-2xl border border-[#fecaca] bg-white/48 p-4 text-sm font-semibold text-[#991b1b] backdrop-blur-xl">{state.error}</p> : null}
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          key="results"
          initial={{ opacity: 0, y: 18, scale: 0.998 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.998 }}
          transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
        >
          <ResultsView
            state={state}
            selectedVariantId={selectedVariantId}
            setSelectedVariantId={setSelectedVariantId}
            viewportWidth={viewportWidth}
            mirrorMode={mirrorMode}
            setMirrorMode={setMirrorMode}
            onBack={() => setView("compose")}
            onClear={() => {
              state.clearWorkspace();
              setSelectedVariantId(null);
              setView("compose");
            }}
            onRunEcho={runEcho}
        />
        </motion.div>
      )}
      </AnimatePresence>
    </section>
  );
}

function MirrorTabs({ mirrorMode, setMirrorMode }: { mirrorMode: MirrorMode; setMirrorMode: (mode: MirrorMode) => void }) {
  return (
    <div className="relative z-10 grid w-full grid-cols-2 rounded-full border border-white/55 bg-white/18 p-1 backdrop-blur-xl sm:w-64">
      <motion.span
        className="absolute bottom-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-[#173447] shadow-[0_0_22px_rgba(110,175,200,0.26)]"
        animate={{ x: mirrorMode === "style" ? "0%" : "100%" }}
        transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }}
      />
      <button className={`relative z-10 rounded-full px-4 py-2 text-sm font-semibold transition ${mirrorMode === "style" ? "text-[#e8f8ff]" : "text-[#5f7280] hover:text-[#173447]"}`} type="button" onClick={() => setMirrorMode("style")}>Style</button>
      <button className={`relative z-10 rounded-full px-4 py-2 text-sm font-semibold transition ${mirrorMode === "voice" ? "text-[#e8f8ff]" : "text-[#5f7280] hover:text-[#173447]"}`} type="button" onClick={() => setMirrorMode("voice")}>Voice</button>
    </div>
  );
}

function StyleMirror({ state, viewportWidth }: { state: AppState; viewportWidth: number }) {
  return (
    <div className="relative z-[1]">
      <textarea
        className="min-h-[231px] sm:min-h-[170px] pt-1 sm:pt-0 w-full resize-none bg-transparent font-medium tracking-[-0.02em] text-[#304858]/90 outline-none transition-[font-size,line-height] duration-200 placeholder:text-[#8ba1ad]"
        style={getAdaptiveTextareaStyle(state.styleSample.length, viewportWidth, {
          minRem: 0.95,
          maxRem: 1.72,
          startChars: 130,
          endChars: 950,
          mobileStartChars: 55,
          mobileEndChars: 420,
          minLineHeight: 1.18,
          maxLineHeight: 1.25
        })}
        value={state.styleSample}
        onChange={(event) => state.setStyleSample(event.target.value)}
        placeholder="Paste a style sample..."
      />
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
    mobileStartChars: number;
    mobileEndChars: number;
    minLineHeight: number;
    maxLineHeight: number;
  }
): CSSProperties {
  const mobileFactor = Math.min(1, Math.max(0, (640 - viewportWidth) / 280));
  const startChars = options.startChars - (options.startChars - options.mobileStartChars) * mobileFactor;
  const endChars = options.endChars - (options.endChars - options.mobileEndChars) * mobileFactor;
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

function VoiceMirror({ state, selectedVoice }: { state: AppState; selectedVoice: VoiceWithModes | null }) {
  const [tuneOpen, setTuneOpen] = useState(false);
  const availableModes = selectedVoice?.modes ?? [];
  const modeValue = state.selectedModeId || "auto";

  return (
    <div className="min-h-[237px] sm:min-h-[170px]">
      <div className="relative z-[1] grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <MirrorNativeSelect
            label="Voice"
            value={state.selectedVoiceId}
            options={state.voices.map((voice) => ({ value: voice.id, label: voice.name }))}
            onChange={(value) => {
              state.setSelectedVoiceId(value);
              state.setSelectedModeId("auto");
            }}
          />
          <MirrorNativeSelect
            label="Writing Mode"
            value={modeValue}
            options={[
              { value: "auto", label: "Auto-select", helperText: "Chooses the best writing mode from your source." },
              ...availableModes.map((mode) => ({
                value: mode.id,
                label: mode.name,
                helperText: `${mode.sampleIds.length} sample${mode.sampleIds.length === 1 ? "" : "s"} · ${mode.readinessScore}% ready`
              }))
            ]}
            onChange={state.setSelectedModeId}
            disabled={!selectedVoice}
          />
        </div>
      </div>
      <div className="pt-3">
        <GlassSelect label="Format" value={state.outputFormat} options={outputFormats} onChange={state.setOutputFormat} />
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#bad7e4]/55 pt-3">
          <button
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5f7280] transition hover:text-[#173447]"
            type="button"
            aria-expanded={tuneOpen}
            onClick={() => setTuneOpen((value) => !value)}
          >
            <span>Tune</span>
            <ChevronDownIcon isOpen={tuneOpen} />
          </button>
          <Stepper value={state.variantCount} setValue={state.setVariantCount} />
        </div>
      
        <div className={`echo-tune-drawer ${tuneOpen ? "is-open" : ""}`}>
          <div className={`grid gap-3 ${tuneOpen ? "pt-3" : "pt-0"}`}>
            <GlassSelect label="Length" value={state.lengthPreference} options={lengthPreferences} onChange={state.setLengthPreference} />
          </div>
        </div>
      </div>
    </div>
  );
}

function MirrorNativeSelect({ label, value, options, onChange, disabled = false }: { label: string; value: string; options: Array<{ value: string; label: string; helperText?: string }>; onChange: (value: string) => void; disabled?: boolean }) {
  return (
    <div>
      <span className="text-xs font-semibold uppercase leading-0 tracking-[0.16em] text-[#6e8190] px-4">{label}</span>
      <CustomSelect value={value} options={options} onChange={onChange} disabled={disabled} buttonClassName="py-1 text-base font-semibold text-[#173447] disabled:text-[#94a3b8]" />
    </div>
  );
}

function GlassSelect<T extends OutputFormat | LengthPreference>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) {
  return (
    <div className="grid gap-2 text-sm font-semibold text-[#304858]">
      <span className="text-xs font-semibold uppercase tracking-[0.16em] leading-0 text-[#6e8190] px-4">{label}</span>
      <CustomSelect value={value} options={options.map((option) => ({ value: option, label: formatOption(option) }))} onChange={onChange} buttonClassName="py-1 text-base text-[#304858]" />
    </div>
  );
}

function CustomSelect<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
  buttonClassName = "",
  menuClassName = ""
}: {
  value: T;
  options: Array<{ value: T; label: string; helperText?: string }>;
  onChange: (value: T) => void;
  disabled?: boolean;
  buttonClassName?: string;
  menuClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0] ?? null;

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        className={`flex w-full items-center justify-between gap-2 truncate bg-transparent text-left outline-none pl-4 pr-2 rounded-2xl ${buttonClassName}`.trim()}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="min-w-0 truncate">{selectedOption?.label ?? ""}</span>
        <ChevronDownIcon isOpen={isOpen} />
      </button>
      {isOpen ? (
        <div className={`absolute left-0 top-full z-50 mt-2 max-h-60 overflow-auto rounded-[1rem] border border-[#bad7e4]/80 bg-white p-1 shadow-[0_18px_48px_rgba(73,116,136,0.18)] ${menuClassName || "right-0"}`} role="listbox">
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                className={`flex w-full flex-col items-start rounded-[0.8rem] px-3 py-2 text-left text-sm transition ${isSelected ? "bg-[#173447] text-white" : "text-[#304858] hover:bg-[#f4fbfd]"}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <span className="font-semibold">{option.label}</span>
                {option.helperText ? <span className={`mt-0.5 text-xs ${isSelected ? "text-white/76" : "text-[#64748b]"}`}>{option.helperText}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function Stepper({ value, setValue }: { value: number; setValue: Dispatch<SetStateAction<number>> }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-full border border-[#bad7e4]/70 bg-white/32 px-3 py-1.5 text-sm font-semibold text-[#304858] shadow-inner shadow-white/20">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setValue((current) => Math.max(1, current - 1))}>-</button>
        <span>{value}</span>
        <button type="button" onClick={() => setValue((current) => Math.min(5, current + 1))}>+</button>
      </div>
    </div>
  );
}

function ChevronDownIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-4 shrink-0 text-[#8ba1ad] transition-transform duration-150 ease-out ${isOpen ? "rotate-180" : ""}`}
      fill="none"
      viewBox="0 0 20 20"
    >
      <path d="M5.5 7.75L10 12.25L14.5 7.75" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

function Instructions({ state, isOpen, setIsOpen }: { state: AppState; isOpen: boolean; setIsOpen: (value: boolean | ((current: boolean) => boolean)) => void }) {
  return (
    <>
      <button className="mx-auto text-sm font-semibold text-[#5f7280] transition hover:text-[#173447]" type="button" onClick={() => setIsOpen((value) => !value)}>
        {isOpen ? "- Hide instructions" : "+ Instructions"}
      </button>
      <div className={`echo-instructions-drawer ${isOpen ? "is-open" : ""}`}>
        <div className={`echo-glass-panel rounded-4xl ${isOpen ? "p-5" : "p-0"} px-5 transition-all`}>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#6eafc8]">Additional instructions</p>
          <input
            className="mt-3 w-full bg-transparent text-lg font-medium leading-7 text-[#304858] outline-none placeholder:text-[#8ba1ad]"
            value={state.instructionBlurb}
            onChange={(event) => state.setInstructionBlurb(event.target.value)}
            placeholder="Make it direct, grounded, and useful..."
          />
        </div>
      </div>
    </>
  );
}

function ResultsView({
  state,
  selectedVariantId,
  setSelectedVariantId,
  viewportWidth,
  mirrorMode,
  setMirrorMode,
  onBack,
  onClear,
  onRunEcho
}: {
  state: AppState;
  selectedVariantId: string | null;
  setSelectedVariantId: (id: string) => void;
  viewportWidth: number;
  mirrorMode: MirrorMode;
  setMirrorMode: (mode: MirrorMode) => void;
  onBack: () => void;
  onClear: () => void;
  onRunEcho: () => Promise<void>;
}) {
  const variants = state.result?.variants ?? [];
  const visibleVariants = state.isLoading ? [] : variants;
  const reserveResultSpace = state.isLoading || variants.length > 0;

  return (
    <div className="grid min-h-[calc(100vh-4.25rem)] content-start grid-rows-[auto_auto_auto] pb-2 pt-1">
      <div className="mb-3">
        <button
          className="inline-flex items-center gap-1.5 px-1 py-1 text-sm font-semibold text-[#5f7280] transition hover:text-[#173447]"
          type="button"
          onClick={onBack}
        >
          <ArrowBackIcon />
          <span>Back</span>
        </button>
      </div>
      <motion.div
        className="min-h-0 overflow-visible"
        animate={{ minHeight: reserveResultSpace ? "52vh" : "0rem" }}
        transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {state.isLoading ? (
            <motion.div
              className="h-full"
              key="loading"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 22, scale: 0.998 }}
              transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
            >
              <LoadingEcho />
            </motion.div>
          ) : variants.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <EmptyResults onBack={onBack} />
            </motion.div>
          ) : (
            <motion.div
              className="grid min-h-[42vh] content-start gap-3 pt-1 sm:gap-4"
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            >
              {visibleVariants.map((variant, index) => (
                <motion.div
                  key={variant.id}
                  initial={{ opacity: 0, y: 28, scale: 0.996 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.11, ease: [0.16, 1, 0.3, 1] }}
                >
                  <EchoResult
                    variant={variant}
                    index={index}
                    selected={selectedVariantId === variant.id}
                    setSelectedVariantId={setSelectedVariantId}
                    viewportWidth={viewportWidth}
                    state={state}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="echo-glass-panel relative mt-3 flex min-h-0 flex-col rounded-[1.25rem] p-3 sm:mt-4 sm:p-4">
        <div className="mb-2">
          <div className="flex justify-between align-top mb-1 sm:mb-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6eafc8]">Rework</p>
              <div className="hidden sm:flex">
                <SummarySelectors state={state} mirrorMode={mirrorMode} setMirrorMode={setMirrorMode} />
              </div>
            </div>
            <div className="flex items-start">
              <button className="text-xs w-12 font-semibold uppercase tracking-[0.14em] text-[#6e8190] transition hover:text-[#173447]" type="button" onClick={onClear}>
                Clear
              </button>
            </div>
          </div>
          <div className="flex sm:hidden">
            <SummarySelectors state={state} mirrorMode={mirrorMode} setMirrorMode={setMirrorMode} />
          </div>
        </div>
       
        <div className="flex min-h-0 flex-1 flex-col gap-1">
          <textarea
            className="h-24 min-h-20 flex-1 resize-y rounded-[0.85rem] border border-[#bad7e4]/65 bg-white px-3 py-2 text-sm font-medium leading-5 text-[#304858] outline-none placeholder:text-[#8ba1ad] sm:h-28 sm:min-h-24"
            value={state.sourceText}
            onChange={(event) => state.setSourceText(event.target.value)}
            placeholder="Source text"
          />
          {mirrorMode === "style" ? (
            <textarea
              className="min-h-14 flex-1 resize-y rounded-[0.8rem] border border-[#bad7e4]/60 bg-white/78 px-3 py-2 text-xs font-medium leading-5 text-[#4b6270] outline-none placeholder:text-[#8ba1ad] sm:min-h-16 sm:text-sm"
              value={state.styleSample}
              onChange={(event) => state.setStyleSample(event.target.value)}
              placeholder="Style reference text"
            />
          ) : null}
        </div>
        <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-[#bad7e4]/55 pt-1.5">
          <input
            className="rounded-full border border-[#bad7e4]/75 bg-white px-4 py-2 text-sm font-semibold text-[#173447] shadow-[0_8px_24px_rgba(77,126,148,0.08)] outline-none transition placeholder:text-[#8ba1ad] focus:border-[#6eafc8]"
            value={state.instructionBlurb}
            onChange={(event) => state.setInstructionBlurb(event.target.value)}
            placeholder="Rework instructions"
          />
          <button className="rounded-full bg-[#173447] px-4 py-2 text-sm font-semibold text-[#e8f8ff] shadow-[0_12px_34px_rgba(23,52,71,0.18)] transition hover:bg-[#1d4056] disabled:opacity-55" type="button" disabled={state.isLoading || !state.sourceText.trim()} onClick={() => void onRunEcho()}>
            {state.isLoading ? "Echoing" : "Echo"}
          </button>
        </div>
        {state.error ? <p className="mt-3 rounded-2xl border border-[#fecaca] bg-white/48 p-3 text-sm font-semibold text-[#991b1b]">{state.error}</p> : null}
      </div>
    </div>
  );
}

function EchoResult({ variant, index, selected, setSelectedVariantId, viewportWidth, state }: { variant: RewriteVariant; index: number; selected: boolean; setSelectedVariantId: (id: string) => void; viewportWidth: number; state: AppState }) {
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isCustomExploreOpen, setIsCustomExploreOpen] = useState(false);
  const [customExploreText, setCustomExploreText] = useState("");
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const alignRight = index % 2 === 1;
  const widths = ["max-w-[940px]", "max-w-[980px]", "max-w-[900px]", "max-w-[960px]", "max-w-[880px]"];
  const evaluation = state.result?.meta.evaluation?.perVariant.find((item) => item.variantIndex === index);
  const savedTags = state.savedFeedbackByVariantId[variant.id] ?? [];
  const hasOpenMenu = isExploreOpen || isFeedbackOpen;

  useEffect(() => {
    if (!hasOpenMenu) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (isExploreOpen && !exploreRef.current?.contains(target)) {
        setIsExploreOpen(false);
        setIsCustomExploreOpen(false);
      }
      if (isFeedbackOpen && !feedbackRef.current?.contains(target)) {
        setIsFeedbackOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsExploreOpen(false);
      setIsCustomExploreOpen(false);
      setIsFeedbackOpen(false);
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [hasOpenMenu, isExploreOpen, isFeedbackOpen]);

  function explore(direction: ExploreDirection | null = null, customInstruction: string | null = null) {
    setIsExploreOpen(false);
    setIsCustomExploreOpen(false);
    setCustomExploreText("");
    void state.exploreVariantDirection(variant, direction, customInstruction);
  }

  function submitCustomExplore() {
    const trimmed = customExploreText.trim();
    if (!trimmed) return;
    explore(null, trimmed);
  }

  return (
    <article
      className={`echo-result-card echo-glass-panel relative ${hasOpenMenu ? "z-[120]" : "z-0"} ${widths[index % widths.length]} ${alignRight ? "ml-auto" : "mr-auto"} ${selected ? "is-selected" : ""}`}
      style={{ animationDelay: `${index * 90}ms` }}
      onClick={() => setSelectedVariantId(variant.id)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-lg font-semibold tracking-[-0.02em] sm:text-xl">
            <span>Echo {index + 1}</span>
            <span className="text-sm font-semibold text-[#6eafc8]" title="Voice score estimates how closely this rewrite matches the selected voice and naturalness goals.">
              {evaluation ? `${Math.round(evaluation.aiDetectionScore)}/100` : state.result?.meta.modeName ?? "voice match"}
            </span>
          </h2>
        </div>
        <div className="flex shrink-0 gap-2">
          <IconAction label={state.copiedVariantId === variant.id ? "Copied" : "Copy"} onClick={() => void state.copyVariant(variant)}>
            <CopyIcon />
          </IconAction>
          <div className="relative" ref={exploreRef}>
            <ExploreAction onClick={() => {
              setIsFeedbackOpen(false);
              setIsExploreOpen((value) => !value);
            }} />
            {isExploreOpen ? (
              <div className="absolute right-0 top-full z-[140] mt-2 grid min-w-[260px] gap-1 rounded-[1rem] border border-[#bad7e4]/80 bg-white p-2 shadow-[0_24px_64px_rgba(73,116,136,0.24)]" onClick={(event) => event.stopPropagation()}>
                <button className="rounded-[0.8rem] px-3 py-2 text-left text-sm font-semibold text-[#304858] transition hover:bg-[#f4fbfd]" type="button" onClick={() => explore(null, null)}>
                  More like this
                </button>
                {exploreDirectionOptions.map((option) => (
                  <button className="rounded-[0.8rem] px-3 py-2 text-left text-sm font-semibold text-[#304858] transition hover:bg-[#f4fbfd]" type="button" key={option.value} onClick={() => explore(option.value)}>
                    {option.label}
                  </button>
                ))}
                <div className="my-1 h-px bg-[#bad7e4]/55" />
                <button className={`rounded-[0.8rem] px-3 py-2 text-left text-sm font-semibold transition ${isCustomExploreOpen ? "bg-[#e8f8ff] text-[#173447]" : "text-[#304858] hover:bg-[#f4fbfd]"}`} type="button" onClick={() => setIsCustomExploreOpen((value) => !value)}>
                  Custom direction
                </button>
                {isCustomExploreOpen ? (
                  <div className="grid gap-2 px-1 pt-1">
                    <input
                      className="echo-menu-input"
                      value={customExploreText}
                      onChange={(event) => setCustomExploreText(event.target.value)}
                      placeholder="Make it drier, more blunt, less tidy..."
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          submitCustomExplore();
                        }
                      }}
                    />
                    <div className="flex justify-end">
                      <button className="echo-menu-submit" type="button" disabled={!customExploreText.trim()} onClick={submitCustomExplore}>Explore</button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <p
        className="mt-1 font-medium tracking-[-0.015em] text-[#1f3545] transition-[font-size,line-height] duration-200"
        style={getAdaptiveTextareaStyle(variant.text.length, viewportWidth, {
          minRem: 0.92,
          maxRem: 1.42,
          startChars: 320,
          endChars: 1450,
          mobileStartChars: 150,
          mobileEndChars: 760,
          minLineHeight: 1.26,
          maxLineHeight: 1.36
        })}
      >
        {variant.text}
      </p>
      <div className="relative mt-4 flex justify-end" ref={feedbackRef}>
        <button className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5f7280] transition hover:text-[#173447]" type="button" onClick={(event) => { event.stopPropagation(); setIsExploreOpen(false); setIsCustomExploreOpen(false); setIsFeedbackOpen((value) => !value); }}>Feedback</button>
        {isFeedbackOpen ? (
          <div className="absolute bottom-full right-0 z-[140] mb-2 grid min-w-[240px] gap-1 rounded-[1rem] border border-[#bad7e4]/80 bg-white p-2 shadow-[0_24px_64px_rgba(73,116,136,0.24)]" onClick={(event) => event.stopPropagation()}>
            <p className="px-3 pb-2 pt-1 text-xs tracking-[0.12em] text-[#64748b]">This feedback helps train your voice</p>
            {echoFeedbackOptions.map((option) => {
              const isSaved = savedTags.some((tag) => option.quickTags.includes(tag));
              return (
                <button
                  className={`rounded-[0.8rem] px-3 py-2 text-left text-sm font-semibold transition ${isSaved ? "bg-[#173447] text-white" : "text-[#304858] hover:bg-[#f4fbfd]"}`}
                  key={option.label}
                  type="button"
                  disabled={isSaved}
                  onClick={() => {
                    void state.submitVoiceFeedback(variant, option);
                    setIsFeedbackOpen(false);
                  }}
                >
                  {option.label}
                </button>
              );
            })}
            <button className="rounded-[0.8rem] px-3 py-2 text-left text-sm font-semibold text-[#304858] transition hover:bg-[#f4fbfd]" type="button" onClick={() => void addFeedbackNote(state, variant, () => setIsFeedbackOpen(false))}>
              Add note
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function IconAction({ label, children, onClick }: { label: string; children: ReactNode; onClick: () => void }) {
  return (
    <button className="grid size-9 place-items-center rounded-full border border-[#bad7e4]/70 bg-white/36 text-[#5f7280] transition hover:border-[#6eafc8] hover:bg-white/58 hover:text-[#173447]" type="button" aria-label={label} title={label} onClick={(event) => { event.stopPropagation(); onClick(); }}>
      {children}
    </button>
  );
}

function ExploreAction({ onClick }: { onClick: () => void }) {
  return (
    <button className="inline-flex items-center gap-1.5 rounded-full border border-[#bad7e4]/70 bg-white/36 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#5f7280] transition hover:border-[#6eafc8] hover:bg-white/58 hover:text-[#173447]" type="button" title="Explore this direction" onClick={(event) => { event.stopPropagation(); onClick(); }}>
      <span>Explore</span>
      <ExploreDirectionIcon />
    </button>
  );
}

function ArrowBackIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M19 12H5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="M11 6L5 12L11 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function SummarySelectors({ state, mirrorMode, setMirrorMode }: { state: AppState; mirrorMode: MirrorMode; setMirrorMode: (mode: MirrorMode) => void }) {
  const selectedVoice = state.voices.find((voice) => voice.id === state.selectedVoiceId) ?? state.voices[0] ?? null;
  const availableModes = selectedVoice?.modes ?? [];
  const modeValue = state.selectedModeId || "auto";

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <CustomSelect
        value={mirrorMode}
        options={[
          { value: "style", label: "Style reference" },
          { value: "voice", label: "Voice mode" }
        ]}
        onChange={setMirrorMode}
        buttonClassName="echo-summary-select px-2.5 py-0.5 text-xs font-semibold"
        menuClassName="min-w-[190px]"
      />
      {mirrorMode === "voice" ? (
        <>
          <CustomSelect
            value={selectedVoice?.id ?? state.selectedVoiceId}
            options={state.voices.map((voice) => ({ value: voice.id, label: voice.name }))}
            onChange={(value) => {
              state.setSelectedVoiceId(value);
              state.setSelectedModeId("auto");
            }}
            disabled={state.voices.length === 0}
            buttonClassName="echo-summary-select px-2.5 py-0.5 text-xs font-semibold"
            menuClassName="min-w-[220px]"
          />
          <CustomSelect
            value={modeValue}
            options={[
              { value: "auto", label: "Auto-select", helperText: "Chooses the best writing mode from your source." },
              ...availableModes.map((mode) => ({
                value: mode.id,
                label: mode.name,
                helperText: `${mode.sampleIds.length} sample${mode.sampleIds.length === 1 ? "" : "s"} · ${mode.readinessScore}% ready`
              }))
            ]}
            onChange={state.setSelectedModeId}
            disabled={!selectedVoice}
            buttonClassName="echo-summary-select px-2.5 py-0.5 text-xs font-semibold"
            menuClassName="min-w-[250px]"
          />
        </>
      ) : (
        null
      )}
      <CustomSelect
        value={state.outputFormat}
        options={outputFormats.map((option) => ({ value: option, label: formatOption(option) }))}
        onChange={state.setOutputFormat}
        buttonClassName="echo-summary-select px-2.5 py-0.5 text-xs font-semibold"
        menuClassName="min-w-[210px]"
      />
    </div>
  );
}

const echoFeedbackOptions = [
  { label: "Sounds like me", rating: "positive" as const, kind: "voiceMatch" as const, quickTags: ["soundsLikeMe"] },
  { label: "Good direction", rating: "positive" as const, kind: "preference" as const, quickTags: ["goodDirection"] },
  { label: "Too polished", rating: "negative" as const, kind: "style" as const, quickTags: ["tooPolished"] },
  { label: "Too generic", rating: "negative" as const, kind: "style" as const, quickTags: ["tooGeneric"] },
  { label: "Wrong tone", rating: "negative" as const, kind: "tone" as const, quickTags: ["wrongTone"] },
  { label: "Changed meaning", rating: "negative" as const, kind: "accuracy" as const, quickTags: ["changedMeaning"] }
];

const exploreDirectionOptions: Array<{ value: ExploreDirection; label: string }> = [
  { value: "natural", label: "More natural" },
  { value: "shorter", label: "Shorter" },
  { value: "moreDirect", label: "More direct" }
];

async function addFeedbackNote(state: AppState, variant: RewriteVariant, onSaved: () => void) {
  const userNote = window.prompt("What should EchoWrite learn from this echo?");
  if (!userNote?.trim()) return;
  await state.submitVoiceFeedback(variant, { rating: "neutral", kind: "preference", quickTags: ["customNote"], userNote });
  onSaved();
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

function LoadingEcho() {
  return (
    <div className="grid h-full min-h-[18rem] place-items-center">
      <div className="grid justify-items-center gap-4">
        <div className="size-14 animate-spin rounded-full border-2 border-[#bad7e4]/80 border-t-[#173447]" />
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5f7280]">Echoing</p>
      </div>
    </div>
  );
}

function getSummaryChips(state: AppState) {
  const meta = state.result?.meta;
  const selectedVoice = state.voices.find((voice) => voice.id === state.selectedVoiceId) ?? state.voices[0] ?? null;
  const selectedMode = selectedVoice?.modes.find((mode) => mode.id === state.selectedModeId) ?? null;
  const modeName = meta?.modeName && meta.modeName.trim().toLowerCase() !== "auto"
    ? meta.modeName
    : selectedMode?.name ?? null;
  const chips = [
    meta?.personaName ?? selectedVoice?.name ?? null,
    modeName
  ].filter((chip): chip is string => Boolean(chip && chip.trim()));
  return Array.from(new Set(chips));
}

function EmptyResults({ onBack }: { onBack: () => void }) {
  return (
    <div className="echo-glass-panel mx-auto max-w-[720px] p-8 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#6eafc8]">No echos yet</p>
      <p className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-[#10202c]">Add source text and run the echo flow.</p>
      <button className="mt-6 rounded-full bg-[#173447] px-5 py-3 text-sm font-semibold text-[#e8f8ff]" type="button" onClick={onBack}>Return to source</button>
    </div>
  );
}

function formatOption(value: string) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}
