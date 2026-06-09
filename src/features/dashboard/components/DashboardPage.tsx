import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { aiStrictnesses, lengthPreferences, modelPresets, outputFormats, promptModes, providers, rewriteDepths, rewriteMethods, styleStrengths, targetModes } from "../../../appConstants";
import type { AppState } from "../../../appTypes";
import { fieldClass, primaryButtonClass, secondaryButtonClass, tinyButtonClass } from "../../../classNames";
import { Button, FeedbackLine, Field, Panel, Select, SelectMenu, Surface, TextInputField, TextareaField, Toast } from "../../../components/ui";
import type { ExploreDirection, ModeAlternative, RewriteResponse, RewriteVariant, RewriteVariantEvaluation } from "../../../types";
import { buildRewriteSelectionSummary, getAlternativeVerdictLabel, getAlternativeVerdictTone, getContextChips } from "../../../lib/writingContext";

export function DashboardPage({ state }: { state: AppState }) {
  const [showDeveloperControls, setShowDeveloperControls] = useState(false);
  const [showTuning, setShowTuning] = useState(false);
  const [viewMode, setViewMode] = useState<"pre" | "post">(state.result || state.isLoading ? "post" : "pre");
  const [styleInputMode, setStyleInputMode] = useState<"styleReference" | "writingMode">(
    state.styleSample.trim() ? "styleReference" : "writingMode"
  );
  const styleReferencePanelRef = useRef<HTMLDivElement | null>(null);
  const writingModePanelRef = useRef<HTMLDivElement | null>(null);
  const [stylePanelHeights, setStylePanelHeights] = useState({ styleReference: 0, writingMode: 0 });
  const hasWorkspaceContent = Boolean(state.sourceText.trim() || state.styleSample.trim() || state.instructionBlurb.trim() || state.result);
  const hasEchoableContent = Boolean(state.sourceText.trim());
  const hasSingleVoice = state.voices.length <= 1;
  const activeStylePanelHeight = stylePanelHeights[styleInputMode] || 196;
  const developerModeVisible = state.developerModeEnabled || showDeveloperControls;

  useEffect(() => {
    const panels = [
      { key: "styleReference" as const, element: styleReferencePanelRef.current },
      { key: "writingMode" as const, element: writingModePanelRef.current }
    ].filter((panel) => panel.element);

    if (panels.length === 0 || typeof ResizeObserver === "undefined") {
      return;
    }

    const updateHeight = (key: "styleReference" | "writingMode", height: number) => {
      setStylePanelHeights((current) => {
        if (current[key] === height) {
          return current;
        }
        return { ...current, [key]: height };
      });
    };

    const observers = panels.map(({ key, element }) => {
      const nextHeight = Math.ceil(element!.getBoundingClientRect().height);
      if (nextHeight > 0) {
        updateHeight(key, nextHeight);
      }
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        const height = Math.ceil(entry.contentRect.height);
        if (height > 0) {
          updateHeight(key, height);
        }
      });
      observer.observe(element!);
      return observer;
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [hasSingleVoice, state.selectedVoiceId, state.selectedModeId, state.styleSample, state.voices.length]);

  useEffect(() => {
    if (state.result || state.isLoading) {
      setViewMode("post");
    }
  }, [state.isLoading, state.result]);

  useEffect(() => {
    if (viewMode !== "post" || typeof window === "undefined") {
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [viewMode]);

  async function submitRewrite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setViewMode("post");
    await state.runRewrite(getRewriteModeOverrides());
  }

  async function exploreVariant(
    variant: RewriteVariant,
    direction: ExploreDirection | null = null,
    customInstruction: string | null = null
  ) {
    await state.exploreVariantDirection(variant, direction, customInstruction, getRewriteModeOverrides());
  }

  function getRewriteModeOverrides() {
    if (styleInputMode === "styleReference") {
      return { personaId: null, modeId: null };
    }
    return {
      styleSample: null,
      personaId: state.selectedVoiceId || null,
      modeId: state.selectedModeId === "auto" ? null : state.selectedModeId || null
    };
  }

  function changeStyleInputMode(nextMode: "styleReference" | "writingMode") {
    setStyleInputMode(nextMode);
  }

  function resetWorkspace() {
    setViewMode("pre");
    state.clearWorkspace();
  }

  return (
    <section className="grid gap-3 pb-12 sm:pb-16">
      <AnimatePresence mode="wait" initial={false}>
        {viewMode === "pre" ? (
          <motion.div
            key="rewrite-pre"
            initial={{ opacity: 0, x: -26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -26 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          >
            <PreRewriteView
              state={state}
              activeStylePanelHeight={activeStylePanelHeight}
              changeStyleInputMode={changeStyleInputMode}
              hasEchoableContent={hasEchoableContent}
              hasSingleVoice={hasSingleVoice}
              hasWorkspaceContent={hasWorkspaceContent}
              onClear={resetWorkspace}
              onSubmit={submitRewrite}
              setShowDeveloperControls={setShowDeveloperControls}
              setShowTuning={setShowTuning}
              showDeveloperControls={showDeveloperControls}
              showTuning={showTuning}
              styleInputMode={styleInputMode}
              styleReferencePanelRef={styleReferencePanelRef}
              writingModePanelRef={writingModePanelRef}
            />
          </motion.div>
        ) : (
          <motion.div
            key="rewrite-post"
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 26 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-4"
          >
            <PostRewriteView
              developerModeEnabled={developerModeVisible}
              onClear={resetWorkspace}
              onExploreVariant={exploreVariant}
              onSubmit={submitRewrite}
              result={state.result}
              state={state}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function PreRewriteView({
  state,
  activeStylePanelHeight,
  changeStyleInputMode,
  hasEchoableContent,
  hasSingleVoice,
  hasWorkspaceContent,
  onClear,
  onSubmit,
  setShowDeveloperControls,
  setShowTuning,
  showDeveloperControls,
  showTuning,
  styleInputMode,
  styleReferencePanelRef,
  writingModePanelRef
}: {
  state: AppState;
  activeStylePanelHeight: number;
  changeStyleInputMode: (nextMode: "styleReference" | "writingMode") => void;
  hasEchoableContent: boolean;
  hasSingleVoice: boolean;
  hasWorkspaceContent: boolean;
  onClear: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  setShowDeveloperControls: (value: boolean | ((current: boolean) => boolean)) => void;
  setShowTuning: (value: boolean | ((current: boolean) => boolean)) => void;
  showDeveloperControls: boolean;
  showTuning: boolean;
  styleInputMode: "styleReference" | "writingMode";
  styleReferencePanelRef: React.RefObject<HTMLDivElement | null>;
  writingModePanelRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <Panel
        title="Rewrite"
        actions={(
          <div className="flex items-center gap-5">
            <button
              className={`rewrite-header-clear rounded-xl px-2 ${hasWorkspaceContent ? "is-visible" : ""}`}
              type="button"
              onClick={onClear}
              aria-hidden={!hasWorkspaceContent}
              tabIndex={hasWorkspaceContent ? 0 : -1}
            >
              Clear
            </button>
          </div>
        )}
      >
        <TextareaField
          label={(
            <span className="flex items-baseline justify-between gap-3">
              <span>Source text</span>
              <span className="text-xs font-medium text-[#64748b]">
                {state.sourceText.length.toLocaleString()}/{state.planCapabilities.maxSourceChars.toLocaleString()}
              </span>
            </span>
          )}
          value={state.sourceText}
          onChange={(e) => state.setSourceText(e.target.value)}
          textareaClassName="min-h-64 bg-[#f4f8fc] sm:min-h-80"
          required
        />

        <div className="mt-4 grid gap-3">
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
            <Button
              kind={styleInputMode === "styleReference" ? "primary" : "secondary"}
              type="button"
              className="w-full justify-center sm:w-auto"
              onClick={() => changeStyleInputMode("styleReference")}
            >
              <span className="flex items-center gap-2">
                <ReferenceTextIcon />
                <span>Style Reference Text</span>
              </span>
            </Button>
            <span className="shrink-0 text-center text-xs tracking-[0.14em] text-[#94a3b8] sm:text-left">or</span>
            <Button
              kind={styleInputMode === "writingMode" ? "primary" : "secondary"}
              type="button"
              className="w-full justify-center sm:w-auto"
              onClick={() => changeStyleInputMode("writingMode")}
            >
              <span className="flex items-center gap-2">
                <WritingModeIcon />
                <span>Writing Mode</span>
              </span>
            </Button>
          </div>
        </div>

        <motion.div
          className="mt-4 relative overflow-visible"
          animate={{ height: activeStylePanelHeight }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            ref={styleReferencePanelRef}
            className={`inset-0 w-full ${styleInputMode === "styleReference" ? "relative z-10" : "absolute"}`}
            animate={{
              opacity: styleInputMode === "styleReference" ? 1 : 0,
              x: styleInputMode === "styleReference" ? 0 : -28,
              y: styleInputMode === "styleReference" ? 0 : 2
            }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            style={{
              pointerEvents: styleInputMode === "styleReference" ? "auto" : "none",
              visibility: styleInputMode === "styleReference" ? "visible" : "hidden"
            }}
            aria-hidden={styleInputMode !== "styleReference"}
          >
            <TextareaField label="Style reference text" value={state.styleSample} onChange={(e) => state.setStyleSample(e.target.value)} textareaClassName="min-h-32 bg-[#f4f8fc] sm:min-h-40" />
          </motion.div>
          <motion.div
            ref={writingModePanelRef}
            className={`inset-0 w-full ${styleInputMode === "writingMode" ? "relative z-10" : "absolute"}`}
            animate={{
              opacity: styleInputMode === "writingMode" ? 1 : 0,
              x: styleInputMode === "writingMode" ? 0 : 28,
              y: styleInputMode === "writingMode" ? 0 : 2
            }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            style={{
              pointerEvents: styleInputMode === "writingMode" ? "auto" : "none",
              visibility: styleInputMode === "writingMode" ? "visible" : "hidden"
            }}
            aria-hidden={styleInputMode !== "writingMode"}
          >
            <VoiceControls state={state} hideVoiceSelect={hasSingleVoice} />
          </motion.div>
        </motion.div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Select
            label="Format"
            value={state.outputFormat}
            options={outputFormats}
            onChange={state.setOutputFormat}
            formatOptionLabel={formatOutputFormatLabel}
          />
          <TextInputField
            label="Instruction"
            value={state.instructionBlurb}
            onChange={(e) => state.setInstructionBlurb(e.target.value)}
          />
        </div>

        <div className="mt-4 border-t border-[#e2e8f0] pt-4">
          <button className={tinyButtonClass} type="button" aria-expanded={showTuning} onClick={() => setShowTuning((value) => !value)}>
            {showTuning ? "Hide Tune" : "Tune"}
          </button>
          <div className={`grid transition-all duration-200 ${showTuning ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className={showTuning ? "overflow-visible" : "overflow-hidden"}>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <Select label="Target" value={state.targetMode} options={targetModes} onChange={state.setTargetMode} />
                <Select label="Length" value={state.lengthPreference} options={lengthPreferences} onChange={state.setLengthPreference} />
                <Select label="Style strength" value={state.styleStrength} options={styleStrengths} onChange={state.setStyleStrength} />
              </div>
              <button className={`${tinyButtonClass} mt-5`} type="button" aria-expanded={showDeveloperControls} onClick={() => setShowDeveloperControls((value) => !value)}>
                {showDeveloperControls ? "Hide developer controls" : "Developer controls"}
              </button>
              {showDeveloperControls ? <RewriteDeveloperControls state={state} /> : null}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button className={`${primaryButtonClass} min-w-[9.5rem] px-5 py-3 text-base font-semibold! uppercase tracking-[0.18em]`} type="submit" disabled={state.isLoading || state.sourceText.trim().length === 0 || state.sourceText.trim().length > state.planCapabilities.maxSourceChars}>{state.isLoading ? "ECHOING..." : "ECHO"}</button>
        </div>
        <FeedbackLine error={state.error} />
      </Panel>
    </form>
  );
}

function PostRewriteView({
  developerModeEnabled,
  onClear,
  onExploreVariant,
  onSubmit,
  result,
  state
}: {
  developerModeEnabled: boolean;
  onClear: () => void;
  onExploreVariant: (variant: RewriteVariant, direction?: ExploreDirection | null, customInstruction?: string | null) => Promise<void>;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  result: RewriteResponse | null;
  state: AppState;
}) {
  return (
    <Surface className="bg-white p-4 sm:p-5">
      <form className="grid gap-3" onSubmit={onSubmit}>
        <div className="grid gap-3">
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e3a5f]">Input</p>
              <button className="text-xs font-semibold text-[#64748b] transition hover:text-[#0f172a]" type="button" onClick={onClear}>
                Clear
              </button>
            </div>
            <textarea
              className={`${fieldClass} rewrite-input-quote min-h-[110px] resize-y bg-white`}
              readOnly
              rows={4}
              value={state.sourceText}
            />
          </div>
        </div>
        <FeedbackLine error={state.error} />
      

      <section className="grid gap-3">
        <div className="flex items-baseline justify-between gap-3 border-b border-[#e2e8f0] pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e3a5f]">Output</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">Echos</h2>
          </div>
          {result ? <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748b]">{result.variants.length} options</span> : null}
        </div>
        <OutputPanel
          result={result}
          state={state}
          developerModeEnabled={developerModeEnabled}
          onExploreVariant={onExploreVariant}
          showHeader={false}
          showRunContext={false}
        />
      </section>

      {result ? (
        <details className="rounded-md border border-[#dbe3ec] bg-[#f8fafc]">
          <summary className="cursor-pointer px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#1e3a5f]">
            Rewrite summary
          </summary>
          <div className="px-3 pb-3">
            <RewriteRunContext result={result} developerModeEnabled={developerModeEnabled} compact />
          </div>
        </details>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <TextInputField
          label="Instruction"
          value={state.instructionBlurb}
          onChange={(e) => state.setInstructionBlurb(e.target.value)}
        />
        <button
          className={`${primaryButtonClass} min-w-[9.5rem] px-5 py-3 text-base font-semibold! uppercase tracking-[0.18em]`}
          type="submit"
          disabled={state.isLoading || state.sourceText.trim().length === 0 || state.sourceText.trim().length > state.planCapabilities.maxSourceChars}
        >
          {state.isLoading ? "ECHOING..." : "RE-ECHO"}
        </button>
      </div>
      </form>
    </Surface>
  );
}

function VoiceControls({ state, hideVoiceSelect = false }: { state: AppState; hideVoiceSelect?: boolean }) {
  const selectedVoice = state.voices.find((voice) => voice.id === state.selectedVoiceId);
  const selectedMode = selectedVoice?.modes.find((mode) => mode.id === state.selectedModeId) ?? null;
  const writingModeOptions = [
    { value: "auto", label: "Auto detect mode", helperText: "Choose the best fit from the source" },
    ...(selectedVoice?.modes.map((mode) => ({
      value: mode.id,
      label: mode.name,
      helperText: mode.readinessScore < 75
        ? `${mode.readinessScore}% ready`
        : `${mode.sampleIds.length} sample${mode.sampleIds.length === 1 ? "" : "s"}`
    })) ?? [])
  ];

  return (
    <Surface className="overflow-visible p-3">
      <div className={`grid gap-3 ${hideVoiceSelect ? "" : "sm:grid-cols-2"}`}>
        {!hideVoiceSelect ? (
          <Field label="Voice">
            <SelectMenu
              value={state.selectedVoiceId}
              disabled={state.isVoicesLoading || state.voices.length === 0}
              options={state.voices.length === 0 ? [{ value: "", label: "No saved voice yet" }] : state.voices.map((voice) => ({ value: voice.id, label: voice.name }))}
              onChange={(value) => {
                state.setSelectedVoiceId(value);
                state.setSelectedModeId("auto");
              }}
            />
          </Field>
        ) : null}
        <Field label="Writing mode">
          <SelectMenu
            value={state.selectedModeId}
            disabled={!selectedVoice || selectedVoice.modes.length === 0}
            buttonClassName="bg-white no-button-effect"
            options={writingModeOptions}
            onChange={state.setSelectedModeId}
          />
        </Field>
        <div className={hideVoiceSelect ? "" : "sm:col-span-2"}>
          <p className="text-sm leading-6 text-[#64748b]">
            {selectedMode ? `${selectedMode.name} · ${selectedMode.sampleIds.length} sample${selectedMode.sampleIds.length === 1 ? "" : "s"}` : selectedVoice ? "Auto-detect uses your source text to choose the best matching Writing Mode." : "Saved voices load after signup or login."}
          </p>
        </div>
      </div>
    </Surface>
  );
}

function RewriteDeveloperControls({ state }: { state: AppState }) {
  return (
    <div className="mt-4 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Select label="Provider" value={state.provider} options={providers} onChange={state.setProvider} />
        <Select label="Method" value={state.rewriteMethod} options={rewriteMethods} onChange={state.setRewriteMethod} />
        <Select label="Prompt data" value={state.promptMode} options={promptModes} onChange={state.setPromptMode} formatOptionLabel={formatPromptModeLabel} />
        <Select label="Rewrite depth" value={state.rewriteDepth} options={rewriteDepths} onChange={state.setRewriteDepth} />
        <Select label="AI strictness" value={state.aiStrictness} options={aiStrictnesses} onChange={state.setAiStrictness} />
        <Field label="Internal refine">
          <button className={state.internalRefine ? primaryButtonClass : secondaryButtonClass} type="button" onClick={() => state.setInternalRefine(!state.internalRefine)}>
            {state.internalRefine ? "Enabled" : "Disabled"}
          </button>
        </Field>
        <Field label="Anti-AI cleanup">
          <button className={state.antiAiCleanup ? primaryButtonClass : secondaryButtonClass} type="button" onClick={() => state.setAntiAiCleanup(!state.antiAiCleanup)}>
            {state.antiAiCleanup ? "Enabled" : "Disabled"}
          </button>
        </Field>
        <Field label="Post-run eval">
          <button className={state.evaluationEnabled ? primaryButtonClass : secondaryButtonClass} type="button" onClick={() => state.setEvaluationEnabled(!state.evaluationEnabled)}>
            {state.evaluationEnabled ? "Enabled" : "Disabled"}
          </button>
        </Field>
        <Field label="Improved final">
          <button
            className={state.improvedFinalEnabled ? primaryButtonClass : secondaryButtonClass}
            type="button"
            onClick={() => {
              if (!state.evaluationEnabled && !state.improvedFinalEnabled) {
                state.setEvaluationEnabled(true);
              }
              state.setImprovedFinalEnabled(!state.improvedFinalEnabled);
            }}
          >
            {state.improvedFinalEnabled ? "Enabled" : "Disabled"}
          </button>
        </Field>
        <TextInputField label="Model override" className="sm:col-span-2" list="model-presets" value={state.modelOverride} onChange={(e) => state.setModelOverride(e.target.value)} />
        <datalist id="model-presets">{modelPresets[state.provider].map((model) => <option key={model} value={model} />)}</datalist>
        <TextInputField label="Variants" type="number" min={1} max={5} value={state.variantCount} onChange={(e) => state.setVariantCount(Number(e.target.value))} />
        <Field label={`Temperature: ${state.temperature.toFixed(1)}`} className="sm:col-span-2"><input className="h-10 accent-[#1e3a5f]" type="range" min={0} max={1.4} step={0.1} value={state.temperature} onChange={(e) => state.setTemperature(Number(e.target.value))} /></Field>
      </div>
    </div>
  );
}

function ReferenceTextIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M8 7H16M8 12H16M8 17H13M6 3H18C19.1 3 20 3.9 20 5V19C20 20.1 19.1 21 18 21H6C4.9 21 4 20.1 4 19V5C4 3.9 4.9 3 6 3Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function WritingModeIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M12 5L19 9L12 13L5 9L12 5ZM5 13L12 17L19 13M5 17L12 21L19 17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function OutputPanel({
  result,
  state,
  developerModeEnabled,
  onExploreVariant,
  showHeader = true,
  showRunContext = true
}: {
  result: RewriteResponse | null;
  state: AppState;
  developerModeEnabled: boolean;
  onExploreVariant: (variant: RewriteVariant, direction?: ExploreDirection | null, customInstruction?: string | null) => Promise<void>;
  showHeader?: boolean;
  showRunContext?: boolean;
}) {
  const showInitialSkeleton = state.isLoading && !result;
  const showRefreshState = state.isLoading && Boolean(result);
  const hasActiveExploreDirection = Boolean(state.activeExploreDirection || state.activeCustomExploreInstruction?.trim());
  const activeExploreLabel = hasActiveExploreDirection
    ? formatExploreDirectionLabel(state.activeExploreDirection, state.activeCustomExploreInstruction)
    : "";

  return (
    <aside className="flex min-w-0 flex-col gap-4">
      <section className="min-w-0">
        {showHeader ? (
          <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-[#e2e8f0] pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1e3a5f]">output</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">Echos</h2>
            </div>
            {result ? <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748b]">{result.variants.length} options</span> : null}
          </div>
        ) : null}
        {result && showRunContext ? <RewriteRunContext result={result} developerModeEnabled={developerModeEnabled} /> : null}
        {!result && !showInitialSkeleton ? <p className="text-[#64748b]">Generated rewrites will appear here.</p> : null}
        {showInitialSkeleton ? <RewriteLoadingState activeExploreLabel={activeExploreLabel} /> : null}
        {result ? (
          <div className={`rewrite-results-stack ${showRefreshState ? "is-refreshing" : ""}`}>
            {showRefreshState ? (
              <div className="mb-4 rounded-md border border-[#d7e3f0] bg-[#f4f8fc] p-3 shadow-sm">
                <p className="text-sm font-semibold text-[#0f172a]">{activeExploreLabel ? `Exploring: ${activeExploreLabel}...` : "Refreshing echos..."}</p>
                <p className="mt-1 text-sm leading-6 text-[#64748b]">{activeExploreLabel ? "Generating a new pass guided by your selected refinement direction." : "Generating a new pass with your latest settings."}</p>
              </div>
            ) : null}
          <div className="flex flex-col gap-4">
            {result.variants.map((variant, index) => (
                <EchoCard key={variant.id} index={index} state={state} variant={variant} evaluation={result.meta.evaluation?.perVariant.find((item) => item.variantIndex === index) ?? null} onExploreVariant={onExploreVariant} />
              ))}
              {result.meta.evaluation?.improvedFinal ? <ImprovedFinalCard improvedFinal={result.meta.evaluation.improvedFinal} state={state} /> : null}
            </div>
          </div>
        ) : null}
      </section>
      <Toast message={state.toastMessage} />
    </aside>
  );
}

function RewriteLoadingState({ activeExploreLabel }: { activeExploreLabel?: string }) {
  return (
    <div className="rewrite-loading-state mb-4 flex flex-col gap-4">
      <div className="rounded-md border border-[#d7e3f0] bg-[#f4f8fc] p-3 shadow-sm">
        <p className="text-sm font-semibold text-[#0f172a]">{activeExploreLabel ? `Exploring: ${activeExploreLabel}...` : "Echoing..."}</p>
        <p className="mt-1 text-sm leading-6 text-[#64748b]">{activeExploreLabel ? "Building rewrite options around the direction you selected." : "Building rewrite options from your source, voice, and writing mode."}</p>
      </div>
      <div className="grid gap-4">
        {[0, 1, 2].map((item) => (
          <div className="rewrite-skeleton-card echo-item rounded-md px-4 pt-4 pb-4" key={item}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="rewrite-skeleton-line h-3 w-18" />
              <div className="flex flex-wrap gap-2">
                <div className="rewrite-skeleton-chip w-[4.75rem]" />
                <div className="rewrite-skeleton-chip w-[8.5rem]" />
              </div>
            </div>
            <div className="grid gap-3">
              <div className="rewrite-skeleton-line h-4 w-full" />
              <div className="rewrite-skeleton-line h-4 w-[95%]" />
              <div className="rewrite-skeleton-line h-4 w-[87%]" />
              <div className="rewrite-skeleton-line h-4 w-[81%]" />
            </div>
            <div className="mt-5">
              <div className="rewrite-skeleton-line h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EchoCard({
  index,
  state,
  variant,
  evaluation,
  onExploreVariant
}: {
  index: number;
  state: AppState;
  variant: RewriteVariant;
  evaluation: RewriteVariantEvaluation | null;
  onExploreVariant: (variant: RewriteVariant, direction?: ExploreDirection | null, customInstruction?: string | null) => Promise<void>;
}) {
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isCustomExploreOpen, setIsCustomExploreOpen] = useState(false);
  const [customExploreText, setCustomExploreText] = useState("");

  function submitCustomExplore() {
    const trimmed = customExploreText.trim();
    if (!trimmed) return;
    setIsExploreOpen(false);
    setIsCustomExploreOpen(false);
    setCustomExploreText("");
    void onExploreVariant(variant, null, trimmed);
  }

  return (
    <motion.div
      className={`px-4 pt-4 pb-4 rounded-md echo-item ${state.copiedVariantId === variant.id ? "is-copied" : ""} ${isExploreOpen ? "is-menu-open" : ""}`}
      initial={{ opacity: 0, y: 10, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.26, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#64748b]">Echo {index + 1}</h3>
        <div className="flex flex-wrap gap-2">
          <button className="echo-action-button" type="button" onClick={() => void state.copyVariant(variant)}>
            <CopyIcon />
            <span>Copy</span>
          </button>
          <div className="relative">
            <button className="echo-action-button" type="button" title="Keep your original source, but generate new echos closer to this direction." onClick={() => setIsExploreOpen((value) => !value)}>
              <ExploreDirectionIcon />
              <span>Explore direction</span>
            </button>
            {isExploreOpen ? (
              <div className="absolute right-0 top-full z-30 mt-2 grid min-w-[260px] gap-1 rounded-md border border-[#d7e3f0] bg-white p-2 shadow-[0_18px_38px_rgba(15,23,42,0.16)]">
                <button
                  className="rounded-md px-3 py-2 text-left text-sm font-semibold text-[#334155] transition hover:bg-[#f8fafc]"
                  type="button"
                  onClick={() => {
                    setIsExploreOpen(false);
                    setIsCustomExploreOpen(false);
                    void onExploreVariant(variant, null, null);
                  }}
                >
                  More like this
                </button>
                {exploreDirectionOptions.map((option) => (
                  <button
                    className="rounded-md px-3 py-2 text-left text-sm font-semibold text-[#334155] transition hover:bg-[#f8fafc]"
                    type="button"
                    key={option.value}
                    onClick={() => {
                      setIsExploreOpen(false);
                      setIsCustomExploreOpen(false);
                      void onExploreVariant(variant, option.value);
                    }}
                  >
                    {option.label}
                  </button>
                ))}
                <div className="my-1 h-px bg-[#e2e8f0]" />
                <button
                  className={`rounded-md px-3 py-2 text-left text-sm font-semibold transition ${isCustomExploreOpen ? "bg-[#f4f8fc] text-[#0f172a]" : "text-[#334155] hover:bg-[#f8fafc]"}`}
                  type="button"
                  onClick={() => setIsCustomExploreOpen((value) => !value)}
                >
                  Custom
                </button>
                {isCustomExploreOpen ? (
                  <div className="grid gap-2 px-1 pt-1">
                    <input
                      className="echo-menu-input"
                      type="text"
                      value={customExploreText}
                      onChange={(event) => setCustomExploreText(event.target.value)}
                      placeholder="Make it drier, more blunt, less tidy..."
                      autoFocus
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          submitCustomExplore();
                        }
                      }}
                    />
                    <div className="flex justify-end">
                      <button
                        className="echo-menu-submit"
                        type="button"
                        disabled={customExploreText.trim().length === 0}
                        onClick={submitCustomExplore}
                      >
                        Explore
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <p className="whitespace-pre-wrap break-words text-base leading-7 text-[#20201f]">{variant.text}</p>
      <EchoFeedbackMenu state={state} variant={variant} evaluation={evaluation} />
    </motion.div>
  );
}

function ImprovedFinalCard({ improvedFinal, state }: { improvedFinal: NonNullable<NonNullable<RewriteResponse["meta"]["evaluation"]>["improvedFinal"]>; state: AppState }) {
  return (
    <div className="px-4 pt-4 pb-4 rounded-md echo-item border-[#c9dced]! bg-[linear-gradient(180deg,rgba(240,247,253,0.98),rgba(231,241,250,0.96))]!">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#1e3a5f]">Improved final</h3>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">AI detection score: {formatAiDetectionScore(improvedFinal.aiDetectionScore)}</p>
        </div>
        <button className="echo-action-button" type="button" onClick={() => void state.copyVariant({ id: "improved-final", text: improvedFinal.text })}>
          <CopyIcon />
          <span>Copy</span>
        </button>
      </div>
      <p className="whitespace-pre-wrap break-words text-base leading-7 text-[#20201f]">{improvedFinal.text}</p>
    </div>
  );
}

function formatAiDetectionScore(score: number) {
  return `${Math.round(score)}/100`;
}

function buildSourcePreview(text: string, limit = 220) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= limit) return normalized || "No source text.";
  return `${normalized.slice(0, limit).trimEnd()}...`;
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

function RewriteRunContext({ result, developerModeEnabled, compact = false }: { result: RewriteResponse; developerModeEnabled: boolean; compact?: boolean }) {
  const selection = result.meta.voiceSelection;
  const contextChips = getContextChips(selection?.inferredContext ?? null);
  const summary = buildRewriteSelectionSummary(selection ?? null, result.meta.modeName ?? null);

  return (
    <div className={`${compact ? "mt-3 rounded-md border border-[#d7e3f0] bg-white p-3" : "mb-4 rounded-md border border-[#d7e3f0] bg-[#f4f8fc] p-3 shadow-sm"}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">
        <span>{result.meta.personaName ?? "No voice"}</span>
        <span className="text-[#cbd5e1]">/</span>
        <span>{result.meta.modeName ?? "No writing mode"}</span>
        <span className="rounded-full border border-[#dbe3ec] bg-white/90 px-2 py-1 text-[10px] tracking-[0.12em] text-[#475569]">{result.meta.model}</span>
        <span className="rounded-full border border-[#dbe3ec] bg-white/90 px-2 py-1 text-[10px] tracking-[0.12em] text-[#475569]">{formatPromptModeLabel(result.meta.promptMode ?? "noSamples")}</span>
        {result.meta.evaluationEnabled ? (
          <span className="rounded-full border border-[#dbe3ec] bg-white/90 px-2 py-1 text-[10px] tracking-[0.12em] text-[#475569]">
            Eval{result.meta.improvedFinalEnabled ? " + Final" : ""}
          </span>
        ) : null}
      </div>
      {summary ? <p className="mt-2 text-sm text-[#64748b]">{summary.body}</p> : null}
      {result.meta.outputFormat && result.meta.outputFormat !== "auto" ? (
        <p className="mt-2 text-sm font-semibold text-[#1e3a5f]">Format: {formatOutputFormatLabel(result.meta.outputFormat)}</p>
      ) : null}
      {result.meta.exploreDirection || result.meta.customExploreInstruction ? (
        <p className="mt-2 text-sm font-semibold text-[#1e3a5f]">
          Explore direction: {formatExploreDirectionLabel(result.meta.exploreDirection, result.meta.customExploreInstruction)}
        </p>
      ) : null}
      {contextChips.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {contextChips.map((chip) => (
            <span className="rounded-full border border-[#dbe3ec] bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#475569]" key={chip}>
              {chip}
            </span>
          ))}
        </div>
      ) : null}
      {developerModeEnabled && result.meta.costSummary ? (
        <details className="mt-3">
          <summary className="inline-flex cursor-pointer list-none rounded-full border border-[#dbe3ec] bg-white/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569]">
            [{formatUsd(result.meta.costSummary.estimatedTotalCostUsd)}]
          </summary>
          <div className="mt-3 rounded-md border border-[#dbe3ec] bg-white/90 p-3">
            <p className="text-sm text-[#475569]">
              Input {formatInteger(result.meta.costSummary.inputTokens)}
              {result.meta.costSummary.cachedInputTokens > 0 ? ` (${formatInteger(result.meta.costSummary.cachedInputTokens)} cached)` : ""}
              {" · "}
              Output {formatInteger(result.meta.costSummary.outputTokens)}
            </p>
            <p className="mt-1 text-xs text-[#64748b]">
              Input {formatUsd(result.meta.costSummary.estimatedInputCostUsd)}
              {result.meta.costSummary.cachedInputTokens > 0 ? ` · Cached ${formatUsd(result.meta.costSummary.estimatedCachedInputCostUsd)}` : ""}
              {" · "}
              Output {formatUsd(result.meta.costSummary.estimatedOutputCostUsd)}
            </p>
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">Call breakdown</summary>
              <div className="mt-3 grid gap-2">
                {result.meta.costSummary.calls.map((call, index) => (
                  <div className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-2" key={`${call.purpose}-${index}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1e3a5f]">{formatCallPurpose(call.purpose)}</span>
                      <span className="text-xs font-semibold text-[#475569]">{formatUsd(call.estimatedCostUsd)}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748b]">
                      In {formatInteger(call.inputTokens)}
                      {call.cachedInputTokens > 0 ? ` (${formatInteger(call.cachedInputTokens)} cached)` : ""}
                      {" · "}
                      Out {formatInteger(call.outputTokens)}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          </div>
        </details>
      ) : null}
      {developerModeEnabled && selection?.alternatives?.length ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">Why not this mode?</summary>
          <div className="mt-3 grid gap-2">
            {selection.alternatives.map((alternative) => (
              <AlternativeRow alternative={alternative} key={alternative.modeId} />
            ))}
          </div>
        </details>
      ) : null}
      {developerModeEnabled && result.meta.fullPrompt ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">Full prompt</summary>
          <pre className="mt-3 overflow-auto rounded-md border border-[#dbe3ec] bg-white p-3 text-xs leading-6 text-[#334155] whitespace-pre-wrap break-words">
            {result.meta.fullPrompt}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

const exploreDirectionOptions: Array<{ value: ExploreDirection; label: string }> = [
  { value: "natural", label: "More natural" },
  { value: "shorter", label: "Shorter" },
  { value: "moreDirect", label: "More direct" }
];

function formatExploreDirectionLabel(direction: ExploreDirection | null | undefined, customInstruction: string | null | undefined) {
  if (customInstruction?.trim()) return `Custom: ${customInstruction.trim()}`;
  if (!direction) return "More like this";
  return exploreDirectionOptions.find((option) => option.value === direction)?.label ?? "";
}

function formatOutputFormatLabel(outputFormat: NonNullable<RewriteResponse["meta"]["outputFormat"]>) {
  switch (outputFormat) {
    case "paragraphs":
      return "Paragraphs";
    case "email":
      return "Email";
    case "notes":
      return "Notes";
    case "bulleted":
      return "Bulleted";
    case "shortLines":
      return "Short lines";
    case "auto":
    default:
      return "Auto";
  }
}

function formatPromptModeLabel(promptMode: "full" | "promptsOnly" | "noSamples") {
  if (promptMode === "full") return "Full";
  if (promptMode === "noSamples") return "No samples";
  return "Prompts only";
}

function formatUsd(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "N/A";
  if (value === 0) return "$0.000000";
  return `$${value.toFixed(6)}`;
}

function formatInteger(value: number) {
  return Math.round(value).toLocaleString();
}

function formatCallPurpose(purpose: string) {
  switch (purpose) {
    case "rewrite":
      return "Rewrite";
    case "internalRefine":
      return "Internal refine";
    case "internalRefineEval":
      return "Internal refine eval";
    case "internalRefineRerun":
      return "Internal refine rerun";
    case "antiAiCleanup":
      return "Anti-AI cleanup";
    case "postRunEval":
      return "Post-run eval";
    default:
      return purpose;
  }
}

function AlternativeRow({ alternative }: { alternative: ModeAlternative }) {
  return (
    <div className="rounded-md border border-[#dbe3ec] bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#0f172a]">{alternative.modeName}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${getAlternativeVerdictTone(alternative.verdict)}`}>
          {getAlternativeVerdictLabel(alternative.verdict)}
        </span>
        <span className="text-xs font-semibold text-[#64748b]">Score {alternative.score.toFixed(1)}</span>
      </div>
      <p className="mt-1 text-sm leading-6 text-[#64748b]">{alternative.reason}</p>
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

function EchoFeedbackMenu({
  state,
  variant,
  evaluation
}: {
  state: AppState;
  variant: RewriteVariant;
  evaluation: RewriteVariantEvaluation | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const savedTags = state.savedFeedbackByVariantId[variant.id] ?? [];

  async function addNote() {
    const userNote = window.prompt("What should EchoWrite learn from this echo?");
    if (!userNote?.trim()) return;
    await state.submitVoiceFeedback(variant, { rating: "neutral", kind: "preference", quickTags: ["customNote"], userNote });
    setIsOpen(false);
  }

  return (
    <div className="mt-4 border-t border-[#e2e8f0] pt-3">
      <div className="relative flex items-center justify-between gap-3">
        {evaluation ? (
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">
            AI detection score: {formatAiDetectionScore(evaluation.aiDetectionScore)}
          </p>
        ) : <span />}
        <button className="text-xs font-semibold text-[#64748b] transition hover:text-[#0f172a]" type="button" onClick={() => setIsOpen((value) => !value)}>
          Feedback
        </button>
        {isOpen ? (
          <div className="absolute right-0 top-full z-30 mt-2 grid min-w-[240px] gap-1 rounded-md border border-[#d7e3f0] bg-white p-2 shadow-[0_18px_38px_rgba(15,23,42,0.16)]">
            <p className="px-3 pb-2 pt-1 text-xs tracking-[0.12em] text-[#64748b]">
              This feedback helps train your voice
            </p>
            {echoFeedbackOptions.map((option) => (
              <button
                className={`rounded-md px-3 py-2 text-left text-sm font-semibold transition ${savedTags.some((tag) => option.quickTags.includes(tag)) ? "bg-[#142b44] text-white" : "text-[#334155] hover:bg-[#f8fafc]"}`}
                key={option.label}
                type="button"
                disabled={savedTags.some((tag) => option.quickTags.includes(tag))}
                onClick={() => {
                  void state.submitVoiceFeedback(variant, option);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </button>
            ))}
            <button className="rounded-md px-3 py-2 text-left text-sm font-semibold text-[#334155] transition hover:bg-[#f8fafc]" type="button" onClick={() => void addNote()}>
              Add note
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
