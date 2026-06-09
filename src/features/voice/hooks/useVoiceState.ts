import { useCallback, useEffect, useState } from "react";
import type { VoiceDetail, VoiceFeedbackKind, VoiceFeedbackRating, VoiceModeContext, VoiceWithModes } from "../../../types";
import type { ModeSeedInput } from "../../../appTypes";
import { getMockVoiceDetail, getMockVoices } from "../../../dev/mockAppState";
import { isPortfolioDemo } from "../../../lib/demoEnv";
import { createVoiceModeRequest, createVoiceRequest, createVoiceSampleRequest, deleteVoiceModeRequest, deleteVoiceSampleRequest, getVoice, listVoices, splitVoiceSampleIntoModeRequest, submitVoiceFeedbackRequest, updateVoiceModeRequest, updateVoiceRequest, updateVoiceSampleRequest } from "../api";

export function useVoiceState(input: {
  userId: string | null;
  styleSample: string;
  instructionBlurb: string;
  sourceText: string;
  rewriteRunId: string | null;
  setSavedFeedbackByVariantId: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  setError: (value: string | null) => void;
  showToast: (message: string) => void;
}) {
  const [voices, setVoices] = useState<VoiceWithModes[]>([]);
  const [voiceDetail, setVoiceDetail] = useState<VoiceDetail | null>(null);
  const [selectedVoiceId, setSelectedVoiceId] = useState("");
  const [selectedModeId, setSelectedModeId] = useState("auto");
  const [isVoicesLoading, setIsVoicesLoading] = useState(false);
  const [isVoiceDetailLoading, setIsVoiceDetailLoading] = useState(false);
  const [isSavingVoiceSample, setIsSavingVoiceSample] = useState(false);
  const [savingVoiceSampleStage, setSavingVoiceSampleStage] = useState<"processing" | "context" | "style" | "updating" | null>(null);

  const refreshVoices = useCallback(async () => {
    if (isPortfolioDemo) {
      const mockVoices = getMockVoices();
      setVoices(mockVoices);
      setSelectedVoiceId((current) => current || mockVoices[0]?.id || "");
      setSelectedModeId((current) => current || "auto");
      setIsVoicesLoading(false);
      return;
    }

    setIsVoicesLoading(true);
    try {
      const { response, body } = await listVoices();
      if (!response.ok) return;
      setVoices(body.voices);
      const currentVoice = body.voices.find((voice) => voice.id === selectedVoiceId);
      const defaultVoice = currentVoice ?? body.voices.find((voice) => voice.isDefault) ?? body.voices[0];
      if (!defaultVoice) {
        setSelectedVoiceId("");
        setSelectedModeId("auto");
        return;
      }
      setSelectedVoiceId(defaultVoice.id);
      const selectedModeStillExists = defaultVoice.modes.some((mode) => mode.id === selectedModeId);
      if (!selectedModeStillExists && selectedModeId !== "auto") {
        setSelectedModeId("auto");
      }
    } finally {
      setIsVoicesLoading(false);
    }
  }, [selectedModeId, selectedVoiceId]);

  const refreshVoiceDetail = useCallback(async (voiceId = selectedVoiceId) => {
    if (isPortfolioDemo) {
      setVoiceDetail(getMockVoiceDetail());
      setIsVoiceDetailLoading(false);
      return;
    }

    if (!voiceId) {
      setVoiceDetail(null);
      return;
    }

    setIsVoiceDetailLoading(true);
    try {
      const { response, body } = await getVoice(voiceId);
      if (!response.ok) return;
      setVoiceDetail(body.voice);
    } finally {
      setIsVoiceDetailLoading(false);
    }
  }, [selectedVoiceId]);

  useEffect(() => {
    if (input.userId && selectedVoiceId) {
      void refreshVoiceDetail(selectedVoiceId);
    } else {
      setVoiceDetail(null);
    }
  }, [input.userId, refreshVoiceDetail, selectedVoiceId]);

  const resetVoiceState = useCallback(() => {
    if (isPortfolioDemo) {
      setVoices(getMockVoices());
      setVoiceDetail(getMockVoiceDetail());
      setSelectedVoiceId("voice-founder");
      setSelectedModeId("auto");
      return;
    }

    setVoices([]);
    setVoiceDetail(null);
    setSelectedVoiceId("");
    setSelectedModeId("auto");
  }, []);

  async function createVoiceMode(inputValue: ModeSeedInput) {
    const trimmedName = inputValue.name.trim();
    if (!selectedVoiceId || !trimmedName) return;

    input.setError(null);
    if (isPortfolioDemo) {
      setSelectedModeId("mode-launch");
      input.showToast("Mock writing mode created");
      return;
    }

    try {
      const { response, body } = await createVoiceModeRequest(selectedVoiceId, {
        name: trimmedName,
        description: inputValue.description?.trim() || null,
        seedPurpose: inputValue.seedPurpose?.trim() || null,
        seedInstruction: inputValue.seedInstruction?.trim() || null,
        seedContext: inputValue.seedContext
      });
      if (!response.ok || !body.mode) throw new Error(body.error ?? "Could not create writing mode");
      setSelectedModeId(body.mode.id);
      input.showToast("Writing mode created");
      await refreshVoices();
      await refreshVoiceDetail(selectedVoiceId);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not create writing mode");
    }
  }

  async function createVoice(inputValue: { name: string; description?: string | null }) {
    const name = inputValue.name.trim();
    if (!name) return;

    input.setError(null);
    if (isPortfolioDemo) {
      setSelectedVoiceId("voice-founder");
      setSelectedModeId("auto");
      setVoices(getMockVoices());
      setVoiceDetail(getMockVoiceDetail());
      input.showToast("Mock voice created");
      return;
    }

    try {
      const { response, body } = await createVoiceRequest({ name, description: inputValue.description?.trim() || null });
      if (!response.ok || !body.voice) throw new Error(body.error ?? "Could not create voice");
      setSelectedVoiceId(body.voice.id);
      setSelectedModeId("auto");
      input.showToast("Voice created");
      await refreshVoices();
      await refreshVoiceDetail(body.voice.id);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not create voice");
    }
  }

  async function updateVoice(voiceId: string, inputValue: { name?: string; description?: string | null; status?: "active" | "archived"; defaultModeId?: string | null }) {
    if (!voiceId) return;

    input.setError(null);
    if (isPortfolioDemo) {
      input.showToast(inputValue.status === "archived" ? "Mock voice archived" : "Mock voice updated");
      return;
    }

    try {
      const { response, body } = await updateVoiceRequest(voiceId, inputValue);
      if (!response.ok || !body.voice) throw new Error(body.error ?? "Could not update voice");
      input.showToast(inputValue.status === "archived" ? "Voice archived" : "Voice updated");
      await refreshVoices();
      if (inputValue.status === "archived") {
        setVoiceDetail(null);
        setSelectedModeId("auto");
      } else {
        await refreshVoiceDetail(voiceId);
      }
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not update voice");
    }
  }

  async function updateVoiceMode(modeId: string, inputValue: {
    name?: string;
    description?: string | null;
    seedPurpose?: string | null;
    seedInstruction?: string | null;
    seedContext?: VoiceModeContext;
    context?: VoiceModeContext;
    isDefault?: boolean;
  }) {
    if (!selectedVoiceId || !modeId) return;

    input.setError(null);
    if (isPortfolioDemo) {
      input.showToast(inputValue.isDefault ? "Mock default writing mode updated" : "Mock writing mode updated");
      return;
    }

    try {
      const { response, body } = await updateVoiceModeRequest(selectedVoiceId, modeId, inputValue);
      if (!response.ok || !body.mode) throw new Error(body.error ?? "Could not update writing mode");
      input.showToast(inputValue.isDefault ? "Default writing mode updated" : "Writing mode updated");
      await refreshVoices();
      await refreshVoiceDetail(selectedVoiceId);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not update writing mode");
    }
  }

  async function deleteVoiceMode(modeId: string) {
    if (!selectedVoiceId || !modeId) return;

    input.setError(null);
    if (isPortfolioDemo) {
      setSelectedModeId("auto");
      input.showToast("Mock writing mode deleted");
      return;
    }

    try {
      const { response, body } = await deleteVoiceModeRequest(selectedVoiceId, modeId);
      if (!response.ok) throw new Error(body.error ?? "Could not delete writing mode");
      setSelectedModeId(body.reassignedModeId ?? "auto");
      input.showToast("Writing mode deleted");
      await refreshVoices();
      await refreshVoiceDetail(selectedVoiceId);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not delete writing mode");
    }
  }

  async function saveStyleSampleToVoice() {
    const voice = voices.find((item) => item.id === selectedVoiceId);
    const sampleText = input.styleSample.trim();
    if (!voice || !sampleText) return;
    const selectedMode = voice.modes.find((mode) => mode.id === selectedModeId);

    input.setError(null);
    if (isPortfolioDemo) {
      input.showToast(selectedMode ? "Mock sample added to writing mode" : "Mock sample added to voice");
      return;
    }

    setIsSavingVoiceSample(true);
    try {
      const { response, body } = await createVoiceSampleRequest({
        voiceId: voice.id,
        modeId: selectedMode?.id ?? null,
        title: selectedMode ? `${selectedMode.name} sample` : "Voice sample",
        rawText: sampleText,
        sourceType: "pastedText",
        userContextNote: input.instructionBlurb || null
      });
      if (!response.ok) throw new Error(body.error ?? "Could not save voice sample");
      input.showToast(selectedMode ? "Sample added to writing mode" : "Sample added to voice");
      await refreshVoices();
      await refreshVoiceDetail(voice.id);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not save voice sample");
    } finally {
      setIsSavingVoiceSample(false);
    }
  }

  async function saveVoiceSample(inputValue: { title?: string | null; rawText: string; userContextNote?: string | null; modeId?: string | null }) {
    const voice = voices.find((item) => item.id === selectedVoiceId);
    const sampleText = inputValue.rawText.trim();
    if (!voice || !sampleText) return;

    const targetModeId = inputValue.modeId === "auto" ? null : inputValue.modeId;

    input.setError(null);
    setIsSavingVoiceSample(true);
    setSavingVoiceSampleStage("processing");
    if (isPortfolioDemo) {
      window.setTimeout(() => setSavingVoiceSampleStage("context"), 160);
      window.setTimeout(() => setSavingVoiceSampleStage("style"), 340);
      window.setTimeout(() => setSavingVoiceSampleStage("updating"), 520);
      await wait(760);
      setIsSavingVoiceSample(false);
      setSavingVoiceSampleStage(null);
      input.showToast("Mock writing sample saved");
      return;
    }

    try {
      setSavingVoiceSampleStage("context");
      window.setTimeout(() => setSavingVoiceSampleStage("style"), 240);
      window.setTimeout(() => setSavingVoiceSampleStage("updating"), 520);
      const { response, body } = await createVoiceSampleRequest({
        voiceId: voice.id,
        modeId: targetModeId,
        title: inputValue.title?.trim() || null,
        rawText: sampleText,
        sourceType: "pastedText",
        userContextNote: inputValue.userContextNote?.trim() || null
      });
      if (!response.ok) throw new Error(body.error ?? "Could not save voice sample");
      input.showToast("Writing sample saved");
      await refreshVoices();
      await refreshVoiceDetail(voice.id);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not save voice sample");
    } finally {
      setIsSavingVoiceSample(false);
      setSavingVoiceSampleStage(null);
    }
  }

  async function updateVoiceSample(sampleId: string, inputValue: { modeId?: string | null; included?: boolean }) {
    const voice = voices.find((item) => item.id === selectedVoiceId);
    if (!voice) return;

    input.setError(null);
    if (isPortfolioDemo) {
      input.showToast("Mock writing sample updated");
      return;
    }

    try {
      const { response, body } = await updateVoiceSampleRequest(voice.id, sampleId, inputValue);
      if (!response.ok) throw new Error(body.error ?? "Could not update voice sample");
      input.showToast("Writing sample updated");
      await refreshVoices();
      await refreshVoiceDetail(voice.id);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not update voice sample");
    }
  }

  async function deleteVoiceSample(sampleId: string) {
    const voice = voices.find((item) => item.id === selectedVoiceId);
    if (!voice) return;

    input.setError(null);
    if (isPortfolioDemo) {
      input.showToast("Mock sample removed");
      return;
    }

    try {
      const { response, body } = await deleteVoiceSampleRequest(voice.id, sampleId);
      if (!response.ok) throw new Error(body.error ?? "Could not remove voice sample");
      input.showToast("Sample removed");
      await refreshVoices();
      await refreshVoiceDetail(voice.id);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not remove voice sample");
    }
  }

  async function splitVoiceSampleIntoNewMode(sampleId: string) {
    const voice = voices.find((item) => item.id === selectedVoiceId);
    if (!voice) return;

    input.setError(null);
    if (isPortfolioDemo) {
      setSelectedModeId("mode-investor");
      input.showToast("Mock writing mode created from sample");
      return;
    }

    try {
      const { response, body } = await splitVoiceSampleIntoModeRequest(voice.id, sampleId);
      if (!response.ok || !body.mode) throw new Error(body.error ?? "Could not create writing mode from sample");
      await refreshVoices();
      await refreshVoiceDetail(voice.id);
      setSelectedModeId(body.mode.id);
      input.showToast("Created new writing mode from sample");
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not create writing mode from sample");
    }
  }

  async function submitVoiceFeedback(
    variant: { id: string; text: string },
    feedback: {
      rating: VoiceFeedbackRating | null;
      kind: VoiceFeedbackKind;
      quickTags: string[];
      userNote?: string | null;
    }
  ) {
    const voiceId = selectedVoiceId || voiceDetail?.id;
    if (!voiceId) {
      input.showToast("Select a voice first");
      return;
    }

    input.setError(null);
    if (isPortfolioDemo) {
      input.setSavedFeedbackByVariantId((current) => ({
        ...current,
        [variant.id]: uniqueStrings([...(current[variant.id] ?? []), ...feedback.quickTags])
      }));
      input.showToast("Mock voice feedback saved");
      return;
    }

    try {
      const { response, body } = await submitVoiceFeedbackRequest(voiceId, {
        modeId: selectedModeId === "auto" ? null : selectedModeId || null,
        rewriteRunId: input.rewriteRunId,
        rewriteVariantId: variant.id,
        rating: feedback.rating,
        kind: feedback.kind,
        quickTags: feedback.quickTags,
        userNote: feedback.userNote ?? null,
        sourceText: input.sourceText || null,
        variantText: variant.text,
        acceptedText: feedback.rating === "positive" ? variant.text : null
      });
      if (!response.ok) throw new Error(body.error ?? "Could not save feedback");
      input.setSavedFeedbackByVariantId((current) => ({
        ...current,
        [variant.id]: uniqueStrings([...(current[variant.id] ?? []), ...feedback.quickTags])
      }));
      input.showToast("Voice feedback saved");
      await refreshVoices();
      await refreshVoiceDetail(voiceId);
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not save feedback");
    }
  }

  return {
    voices,
    voiceDetail,
    selectedVoiceId,
    setSelectedVoiceId,
    selectedModeId,
    setSelectedModeId,
    isVoicesLoading,
    isVoiceDetailLoading,
    isSavingVoiceSample,
    savingVoiceSampleStage,
    refreshVoices,
    refreshVoiceDetail,
    resetVoiceState,
    createVoiceMode,
    createVoice,
    updateVoice,
    updateVoiceMode,
    deleteVoiceMode,
    saveStyleSampleToVoice,
    saveVoiceSample,
    updateVoiceSample,
    deleteVoiceSample,
    splitVoiceSampleIntoNewMode,
    submitVoiceFeedback
  };
}

function uniqueStrings(values: string[]) {
  return Array.from(new Set(values));
}

function wait(durationMs: number) {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}
