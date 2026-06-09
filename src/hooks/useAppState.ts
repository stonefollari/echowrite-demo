import { useCallback, useEffect, useRef, useState } from "react";
import type { AppState } from "../appTypes";
import { applyMockAppState, getMockScenario, getMockUser } from "../dev/mockAppState";
import { useSession } from "../features/auth/hooks/useSession";
import { useDeveloperState } from "../features/developer/hooks/useDeveloperState";
import { useRewriteState } from "../features/rewrite/hooks/useRewriteState";
import { useVoiceState } from "../features/voice/hooks/useVoiceState";

export function useAppState(input: { path: string; hash: string; search: string; navigateTo: (path: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [developerModeEnabled, setDeveloperModeEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("echowrite:developer-mode") === "true";
  });
  const toastTimer = useRef<number | null>(null);

  const scrollToCurrentHash = useCallback(() => {
    const id = input.hash.slice(1);
    if (!id) {
      window.scrollTo({ top: 0 });
      return;
    }
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [input.hash]);

  const navigate = useCallback((nextPath: string) => {
    input.navigateTo(nextPath);
    scrollToCurrentHash();
  }, [input, scrollToCurrentHash]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 1800);
  }, []);

  const session = useSession({ navigate, setError });
  const [selectedVoiceId, setSelectedVoiceId] = useState("");
  const [selectedModeId, setSelectedModeId] = useState("auto");
  const rewrite = useRewriteState({
    user: session.user,
    selectedVoiceId,
    selectedModeId,
    setSelectedVoiceId,
    setSelectedModeId,
    setError,
    showToast
  });
  const developer = useDeveloperState({
    userId: session.user?.id ?? null,
    apiAccessEnabled: session.planCapabilities.apiAccess,
    path: input.path,
    setError,
    showToast
  });
  const voice = useVoiceState({
    userId: session.user?.id ?? null,
    styleSample: rewrite.styleSample,
    instructionBlurb: rewrite.instructionBlurb,
    sourceText: rewrite.sourceText,
    rewriteRunId: rewrite.result?.rewriteRunId ?? null,
    setSavedFeedbackByVariantId: rewrite.setSavedFeedbackByVariantId,
    setError,
    showToast
  });
  const currentUserId = session.user?.id ?? null;
  const refreshHistory = rewrite.refreshHistory;
  const resetRewriteState = rewrite.resetRewriteState;
  const resetDeveloperState = developer.resetDeveloperState;
  const refreshVoices = voice.refreshVoices;
  const resetVoiceState = voice.resetVoiceState;

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem("echowrite:developer-mode", developerModeEnabled ? "true" : "false");
  }, [developerModeEnabled]);

  useEffect(() => {
    if (session.isAuthLoaded) scrollToCurrentHash();
  }, [scrollToCurrentHash, session.isAuthLoaded]);

  useEffect(() => {
    if (currentUserId) {
      void refreshHistory();
      void refreshVoices();
      return;
    }

    resetRewriteState();
    resetDeveloperState();
    resetVoiceState();
  }, [
    currentUserId,
    refreshHistory,
    resetRewriteState,
    resetDeveloperState,
    refreshVoices,
    resetVoiceState
  ]);

  const state: AppState = {
    email: session.email,
    setEmail: session.setEmail,
    password: session.password,
    setPassword: session.setPassword,
    confirmPassword: session.confirmPassword,
    setConfirmPassword: session.setConfirmPassword,
    sourceText: rewrite.sourceText,
    setSourceText: rewrite.setSourceText,
    styleSample: rewrite.styleSample,
    setStyleSample: rewrite.setStyleSample,
    targetMode: rewrite.targetMode,
    setTargetMode: rewrite.setTargetMode,
    lengthPreference: rewrite.lengthPreference,
    setLengthPreference: rewrite.setLengthPreference,
    outputFormat: rewrite.outputFormat,
    setOutputFormat: rewrite.setOutputFormat,
    promptMode: rewrite.promptMode,
    setPromptMode: rewrite.setPromptMode,
    instructionBlurb: rewrite.instructionBlurb,
    setInstructionBlurb: rewrite.setInstructionBlurb,
    provider: rewrite.provider,
    setProvider: rewrite.setProvider,
    rewriteMethod: rewrite.rewriteMethod,
    setRewriteMethod: rewrite.setRewriteMethod,
    modelOverride: rewrite.modelOverride,
    setModelOverride: rewrite.setModelOverride,
    variantCount: rewrite.variantCount,
    setVariantCount: rewrite.setVariantCount,
    temperature: rewrite.temperature,
    setTemperature: rewrite.setTemperature,
    rewriteDepth: rewrite.rewriteDepth,
    setRewriteDepth: rewrite.setRewriteDepth,
    styleStrength: rewrite.styleStrength,
    setStyleStrength: rewrite.setStyleStrength,
    aiStrictness: rewrite.aiStrictness,
    setAiStrictness: rewrite.setAiStrictness,
    internalRefine: rewrite.internalRefine,
    setInternalRefine: rewrite.setInternalRefine,
    antiAiCleanup: rewrite.antiAiCleanup,
    setAntiAiCleanup: rewrite.setAntiAiCleanup,
    evaluationEnabled: rewrite.evaluationEnabled,
    setEvaluationEnabled: rewrite.setEvaluationEnabled,
    improvedFinalEnabled: rewrite.improvedFinalEnabled,
    setImprovedFinalEnabled: rewrite.setImprovedFinalEnabled,
    activeExploreDirection: rewrite.activeExploreDirection,
    activeCustomExploreInstruction: rewrite.activeCustomExploreInstruction,
    result: rewrite.result,
    error,
    isLoading: rewrite.isLoading,
    history: rewrite.history,
    isHistoryLoading: rewrite.isHistoryLoading,
    voices: voice.voices,
    voiceDetail: voice.voiceDetail,
    selectedVoiceId: voice.selectedVoiceId,
    setSelectedVoiceId: voice.setSelectedVoiceId,
    selectedModeId: voice.selectedModeId,
    setSelectedModeId: voice.setSelectedModeId,
    isVoicesLoading: voice.isVoicesLoading,
    isVoiceDetailLoading: voice.isVoiceDetailLoading,
    isSavingVoiceSample: voice.isSavingVoiceSample,
    savingVoiceSampleStage: voice.savingVoiceSampleStage,
    savedFeedbackByVariantId: rewrite.savedFeedbackByVariantId,
    copiedVariantId: rewrite.copiedVariantId,
    toastMessage,
    developerModeEnabled,
    setDeveloperModeEnabled,
    planCapabilities: session.planCapabilities,
    isOnboardingOpen,
    setIsOnboardingOpen,
    apiKeys: developer.apiKeys,
    developerUsage: developer.developerUsage,
    newApiKeySecret: developer.newApiKeySecret,
    isDeveloperLoading: developer.isDeveloperLoading,
    createApiKey: developer.createApiKey,
    revokeApiKey: developer.revokeApiKey,
    refreshDeveloperData: developer.refreshDeveloperData,
    createVoice: voice.createVoice,
    updateVoice: voice.updateVoice,
    updateVoiceMode: voice.updateVoiceMode,
    deleteVoiceMode: voice.deleteVoiceMode,
    submitAuth: session.submitAuth,
    submitRewrite: rewrite.submitRewrite,
    runRewrite: rewrite.runRewrite,
    refreshHistory: rewrite.refreshHistory,
    refreshVoices: voice.refreshVoices,
    refreshVoiceDetail: voice.refreshVoiceDetail,
    createVoiceMode: voice.createVoiceMode,
    saveStyleSampleToVoice: voice.saveStyleSampleToVoice,
    saveVoiceSample: voice.saveVoiceSample,
    updateVoiceSample: voice.updateVoiceSample,
    deleteVoiceSample: voice.deleteVoiceSample,
    splitVoiceSampleIntoNewMode: voice.splitVoiceSampleIntoNewMode,
    submitVoiceFeedback: voice.submitVoiceFeedback,
    loadRewriteRun: rewrite.loadRewriteRun,
    copyVariant: rewrite.copyVariant,
    useVariantAsSource: rewrite.useVariantAsSource,
    exploreVariantDirection: rewrite.exploreVariantDirection,
    clearWorkspace: rewrite.clearWorkspace,
    logout: session.logout,
    navigate
  };

  const mockScenario = getMockScenario(input.search, input.path);
  const mockedState = applyMockAppState(state, mockScenario);
  const mockedUser = getMockUser(mockScenario, session.user);

  return { state: mockedState, user: mockedUser, isAuthLoaded: session.isAuthLoaded };
}
