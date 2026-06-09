import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { RewriteRequestPayload, User } from "../../../appTypes";
import type { AiStrictness, ExploreDirection, LengthPreference, LlmProvider, OutputFormat, PromptMode, RewriteDepth, RewriteMethod, RewriteResponse, RewriteRunDetail, RewriteRunSummary, RewriteVariant, StyleStrength, TargetMode } from "../../../types";
import { getMockHistory, getMockPublicRewriteResult, getMockRewriteResult } from "../../../dev/mockAppState";
import { isPortfolioDemo } from "../../../lib/demoEnv";
import { createRewrite, getRewriteRun, listRewriteRuns, submitRewriteVariantFeedback } from "../api";

export function useRewriteState(input: {
  user: User | null;
  selectedVoiceId: string;
  selectedModeId: string;
  setSelectedVoiceId: (value: string) => void;
  setSelectedModeId: (value: string) => void;
  setError: (value: string | null) => void;
  showToast: (message: string) => void;
}) {
  const [sourceText, setSourceText] = useState("");
  const [styleSample, setStyleSample] = useState("");
  const [targetMode, setTargetMode] = useState<TargetMode>("fromSample");
  const [lengthPreference, setLengthPreference] = useState<LengthPreference>("same");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("auto");
  const [promptMode, setPromptMode] = useState<PromptMode>("noSamples");
  const [instructionBlurb, setInstructionBlurb] = useState("");
  const [provider, setProvider] = useState<LlmProvider>("openai");
  const [rewriteMethod, setRewriteMethod] = useState<RewriteMethod>("promptOnly");
  const [modelOverride, setModelOverride] = useState("");
  const [variantCount, setVariantCount] = useState(3);
  const [temperature, setTemperature] = useState(0.8);
  const [rewriteDepth, setRewriteDepth] = useState<RewriteDepth>("full");
  const [styleStrength, setStyleStrength] = useState<StyleStrength>("strong");
  const [aiStrictness, setAiStrictness] = useState<AiStrictness>("high");
  const [internalRefine, setInternalRefine] = useState(false);
  const [antiAiCleanup, setAntiAiCleanup] = useState(false);
  const [evaluationEnabled, setEvaluationEnabled] = useState(true);
  const [improvedFinalEnabled, setImprovedFinalEnabled] = useState(false);
  const [activeExploreDirection, setActiveExploreDirection] = useState<ExploreDirection | null>(null);
  const [activeCustomExploreInstruction, setActiveCustomExploreInstruction] = useState<string | null>(null);
  const [result, setResult] = useState<RewriteResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<RewriteRunSummary[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [savedFeedbackByVariantId, setSavedFeedbackByVariantId] = useState<Record<string, string[]>>({});
  const [copiedVariantId, setCopiedVariantId] = useState<string | null>(null);
  const hadStyleSample = useRef(false);
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
    };
  }, []);

  useEffect(() => {
    const hasStyleSample = styleSample.trim().length > 0;
    if (hasStyleSample && !hadStyleSample.current) {
      setTargetMode("fromSample");
      setStyleStrength("strong");
      setRewriteDepth("full");
      setAiStrictness("max");
    }
    hadStyleSample.current = hasStyleSample;
  }, [styleSample]);

  const refreshHistory = useCallback(async () => {
    if (isPortfolioDemo) {
      setHistory(getMockHistory());
      setIsHistoryLoading(false);
      return;
    }

    setIsHistoryLoading(true);
    try {
      const { response, body } = await listRewriteRuns();
      if (!response.ok) return;
      setHistory(body.runs);
    } finally {
      setIsHistoryLoading(false);
    }
  }, []);

  const runRewrite = useCallback(async (overrides: Partial<RewriteRequestPayload> = {}) => {
    const requestBody: RewriteRequestPayload = {
      sourceText,
      personaId: input.selectedVoiceId || null,
      modeId: input.selectedModeId === "auto" ? null : input.selectedModeId || null,
      styleSample: styleSample || null,
      directionVariantText: null,
      exploreDirection: null,
      customExploreInstruction: null,
      outputFormat,
      promptMode,
      targetMode,
      lengthPreference,
      instructionBlurb: instructionBlurb || null,
      provider,
      rewriteMethod,
      modelOverride: modelOverride.trim() || null,
      variantCount,
      temperature,
      rewriteDepth,
      styleStrength,
      aiStrictness,
      internalRefine,
      antiAiCleanup,
      evaluationEnabled,
      improvedFinalEnabled,
      ...overrides
    };

    input.setError(null);
    setSavedFeedbackByVariantId({});
    setIsLoading(true);
    if (isPortfolioDemo) {
      await wait(650);
      setResult(input.user ? getMockRewriteResult() : getMockPublicRewriteResult());
      setHistory(getMockHistory());
      input.showToast(overrides.exploreDirection || overrides.customExploreInstruction ? "Mock echo refined" : "Mock echo generated");
      setIsLoading(false);
      return;
    }

    try {
      const { response, body } = await createRewrite(requestBody);
      if (!response.ok) {
        throw new Error(getRewriteErrorMessage(body, { isSignedIn: Boolean(input.user) }));
      }
      setResult(body as RewriteResponse);
      if (input.user) void refreshHistory();
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Rewrite failed");
    } finally {
      setIsLoading(false);
    }
  }, [aiStrictness, antiAiCleanup, evaluationEnabled, improvedFinalEnabled, input, instructionBlurb, internalRefine, lengthPreference, modelOverride, outputFormat, promptMode, provider, refreshHistory, rewriteDepth, rewriteMethod, sourceText, styleSample, styleStrength, targetMode, temperature, variantCount]);

  async function submitRewrite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runRewrite();
  }

  async function loadRewriteRun(id: string) {
    input.setError(null);
    if (isPortfolioDemo) {
      setSourceText("I want to explain echo writing in a way that feels natural and direct. The current version sounds stiff and like it was generated by AI. Keep the meaning, but make the phrasing sound more like me.");
      setStyleSample("When I explain something, I usually keep it practical. I do not want it to sound polished for the sake of polish. I want it to feel specific, useful, and like a real person wrote it.");
      setInstructionBlurb("Make this direct, grounded, and less polished.");
      setResult(getMockRewriteResult());
      input.showToast(`Loaded mock run ${id}`);
      return;
    }
    try {
      const { response, body } = await getRewriteRun(id);
      if (!response.ok) throw new Error("error" in body && body.error ? body.error : "Could not load rewrite");
      if (!("run" in body)) throw new Error("Could not load rewrite");
      setSourceText(body.run.sourceText);
      setStyleSample(body.run.styleSample ?? "");
      setTargetMode(body.run.targetMode);
      setLengthPreference(body.run.lengthPreference);
      setOutputFormat(getOutputFormatFromRun(body.run));
      setPromptMode(getPromptModeFromRun(body.run));
      setEvaluationEnabled(getEvaluationEnabledFromRun(body.run));
      setImprovedFinalEnabled(getImprovedFinalEnabledFromRun(body.run));
      setInstructionBlurb(body.run.instructionBlurb ?? "");
      setProvider(body.run.provider);
      setRewriteMethod(body.run.rewriteMethod);
      input.setSelectedVoiceId(body.run.personaId ?? "");
      input.setSelectedModeId(body.run.modeId ?? "auto");
      setResult({
        rewriteRunId: body.run.id,
        variants: body.variants.map((variant) => ({ id: variant.id, text: variant.text })),
        meta: {
          provider: body.run.provider,
          model: body.run.model,
          rewriteMethod: body.run.rewriteMethod,
          rewriteMethodVersion: body.run.rewriteMethodVersion,
          rewriteDepth,
          styleStrength,
          aiStrictness,
          exploreDirection: getExploreDirectionFromRun(body.run),
          customExploreInstruction: getCustomExploreInstructionFromRun(body.run),
          outputFormat: getOutputFormatFromRun(body.run),
          promptMode: getPromptModeFromRun(body.run),
          temperature,
          variantCount: body.variants.length,
          promptLength: body.run.sourceText.length + (body.run.styleSample?.length ?? 0),
          fullPrompt: getFullPromptFromRun(body.run),
          evaluationEnabled: getEvaluationEnabledFromRun(body.run),
          improvedFinalEnabled: getImprovedFinalEnabledFromRun(body.run),
          evaluation: getEvaluationFromRun(body.run),
          costSummary: getCostSummaryFromRun(body.run),
          usedStyleSample: Boolean(body.run.styleSample),
          targetMode: body.run.targetMode,
          lengthPreference: body.run.lengthPreference,
          personaName: body.run.personaName,
          modeName: body.run.modeName,
          voiceSelection: body.run.voiceSelection
        }
      });
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not load rewrite");
    }
  }

  async function copyVariant(variant: RewriteVariant) {
    try {
      await navigator.clipboard.writeText(variant.text);
    } catch {
      // Clipboard access can be unavailable in some static preview contexts.
    }
    setCopiedVariantId(variant.id);
    input.showToast("Copied to clipboard");
    if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopiedVariantId(null), 1200);
    if (isPortfolioDemo) return;
    if (!result?.rewriteRunId) return;
    void submitRewriteVariantFeedback(result.rewriteRunId, { rewriteVariantId: variant.id, copied: true });
  }

  function useVariantAsSource(variant: RewriteVariant) {
    setSourceText(variant.text);
    setInstructionBlurb("Use this direction and make it feel more natural.");
  }

  async function exploreVariantDirectionWithOption(
    variant: RewriteVariant,
    direction: ExploreDirection | null = null,
    customInstruction: string | null = null,
    overrides: Partial<RewriteRequestPayload> = {}
  ) {
    setActiveExploreDirection(direction);
    setActiveCustomExploreInstruction(customInstruction);
    try {
      await runRewrite({
        directionVariantText: variant.text,
        exploreDirection: direction,
        customExploreInstruction: customInstruction,
        ...overrides
      });
    } finally {
      setActiveExploreDirection(null);
      setActiveCustomExploreInstruction(null);
    }
  }

  const clearWorkspace = useCallback(() => {
    setSourceText("");
    setStyleSample("");
    setTargetMode("fromSample");
    setLengthPreference("same");
    setOutputFormat("auto");
    setInstructionBlurb("");
    setResult(null);
    input.setError(null);
  }, [input]);

  const resetRewriteState = useCallback(() => {
    setHistory([]);
    setResult(null);
    setSavedFeedbackByVariantId({});
  }, []);

  return {
    sourceText,
    setSourceText,
    styleSample,
    setStyleSample,
    targetMode,
    setTargetMode,
    lengthPreference,
    setLengthPreference,
    outputFormat,
    setOutputFormat,
    promptMode,
    setPromptMode,
    instructionBlurb,
    setInstructionBlurb,
    provider,
    setProvider,
    rewriteMethod,
    setRewriteMethod,
    modelOverride,
    setModelOverride,
    variantCount,
    setVariantCount,
    temperature,
    setTemperature,
    rewriteDepth,
    setRewriteDepth,
    styleStrength,
    setStyleStrength,
    aiStrictness,
    setAiStrictness,
    internalRefine,
    setInternalRefine,
    antiAiCleanup,
    setAntiAiCleanup,
    evaluationEnabled,
    setEvaluationEnabled,
    improvedFinalEnabled,
    setImprovedFinalEnabled,
    activeExploreDirection,
    activeCustomExploreInstruction,
    result,
    isLoading,
    history,
    isHistoryLoading,
    savedFeedbackByVariantId,
    setSavedFeedbackByVariantId,
    copiedVariantId,
    refreshHistory,
    runRewrite,
    submitRewrite,
    loadRewriteRun,
    copyVariant,
    useVariantAsSource,
    exploreVariantDirection: exploreVariantDirectionWithOption,
    clearWorkspace,
    resetRewriteState
  };
}

function wait(durationMs: number) {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}

function getRewriteErrorMessage(
  body: RewriteResponse | { error?: string; code?: string; details?: Record<string, unknown> | null },
  input: { isSignedIn: boolean }
) {
  const code = "code" in body && typeof body.code === "string" ? body.code : null;
  const message = "error" in body && typeof body.error === "string" ? body.error : "Rewrite failed";

  if (code === "public_demo_quota_exceeded") {
    return "Anonymous demo quota reached. Create an account or upgrade to keep rewriting with saved history and higher limits.";
  }
  if (code === "monthly_rewrites_exceeded") {
    return input.isSignedIn ? "You have reached your monthly rewrite limit for this plan." : message;
  }
  if (code === "monthly_source_chars_exceeded") {
    return input.isSignedIn ? "You have reached your monthly source character limit for this plan." : message;
  }
  if (code === "rate_limited") {
    return input.isSignedIn
      ? "You are sending rewrites too quickly. Wait a moment, then try again."
      : "The anonymous demo is being used too quickly from this IP. Wait a moment or create an account for a better limit.";
  }
  return message;
}

function getExploreDirectionFromRun(run: RewriteRunDetail["run"]) {
  const maybeDirection = (run as RewriteRunDetail["run"] & { requestMeta?: { exploreDirection?: string | null } }).requestMeta?.exploreDirection;
  return typeof maybeDirection === "string" ? maybeDirection as ExploreDirection : null;
}

function getCustomExploreInstructionFromRun(run: RewriteRunDetail["run"]) {
  const maybeInstruction = (run as RewriteRunDetail["run"] & { requestMeta?: { customExploreInstruction?: string | null } }).requestMeta?.customExploreInstruction;
  return typeof maybeInstruction === "string" && maybeInstruction.trim().length > 0 ? maybeInstruction : null;
}

function getOutputFormatFromRun(run: RewriteRunDetail["run"]): OutputFormat {
  const maybeFormat = (run as RewriteRunDetail["run"] & { requestMeta?: { outputFormat?: string | null } }).requestMeta?.outputFormat;
  return maybeFormat === "paragraphs"
    || maybeFormat === "email"
    || maybeFormat === "notes"
    || maybeFormat === "bulleted"
    || maybeFormat === "shortLines"
    ? maybeFormat
    : "auto";
}

function getPromptModeFromRun(run: RewriteRunDetail["run"]): PromptMode {
  const maybePromptMode = (run as RewriteRunDetail["run"] & { requestMeta?: { promptMode?: string | null } }).requestMeta?.promptMode;
  if (maybePromptMode === "full" || maybePromptMode === "promptsOnly" || maybePromptMode === "noSamples") {
    return maybePromptMode;
  }

  const fullPrompt = getFullPromptFromRun(run);
  if (fullPrompt.includes("Compiled style metrics:") || fullPrompt.includes("Compiled writing signature:")) {
    return "full";
  }
  if (fullPrompt.includes("Learned style profile:") || fullPrompt.includes("Recent user feedback:")) {
    return "full";
  }
  if (fullPrompt.includes("Compiled writing guidance:")) {
    if (fullPrompt.includes("Vocabulary signals:") || fullPrompt.includes("Phrase signals:") || fullPrompt.includes("Avoid words like:")) {
      return "promptsOnly";
    }
    return "noSamples";
  }

  return "noSamples";
}

function getFullPromptFromRun(run: RewriteRunDetail["run"]) {
  const maybePrompt = (run as RewriteRunDetail["run"] & { requestMeta?: { fullPrompt?: string | null } }).requestMeta?.fullPrompt;
  return typeof maybePrompt === "string" && maybePrompt.trim().length > 0 ? maybePrompt : "";
}

function getEvaluationEnabledFromRun(run: RewriteRunDetail["run"]) {
  const maybeEnabled = (run as RewriteRunDetail["run"] & { requestMeta?: { evaluationEnabled?: boolean | null } }).requestMeta?.evaluationEnabled;
  return typeof maybeEnabled === "boolean" ? maybeEnabled : false;
}

function getImprovedFinalEnabledFromRun(run: RewriteRunDetail["run"]) {
  const maybeEnabled = (run as RewriteRunDetail["run"] & { requestMeta?: { improvedFinalEnabled?: boolean | null } }).requestMeta?.improvedFinalEnabled;
  return typeof maybeEnabled === "boolean" ? maybeEnabled : false;
}

function getEvaluationFromRun(run: RewriteRunDetail["run"]): RewriteResponse["meta"]["evaluation"] {
  const maybeEvaluation = (run as RewriteRunDetail["run"] & { requestMeta?: { evaluation?: RewriteResponse["meta"]["evaluation"] | null } }).requestMeta?.evaluation;
  if (!maybeEvaluation || typeof maybeEvaluation !== "object") return null;
  return maybeEvaluation;
}

function getCostSummaryFromRun(run: RewriteRunDetail["run"]): RewriteResponse["meta"]["costSummary"] {
  const maybeCostSummary = (run as RewriteRunDetail["run"] & { requestMeta?: { costSummary?: RewriteResponse["meta"]["costSummary"] | null } }).requestMeta?.costSummary;
  if (!maybeCostSummary || typeof maybeCostSummary !== "object") return null;
  return maybeCostSummary;
}
