import { getJson, sendJson } from "../../shared/api/http";
import type { VoiceDetail, VoiceFeedbackKind, VoiceFeedbackRating, VoiceModeContext, VoiceOnboardingPlan, VoiceWithModes } from "../../types";

export function listVoices() {
  return getJson<{ voices: VoiceWithModes[] }>("/api/voices");
}

export function getVoice(voiceId: string) {
  return getJson<{ voice: VoiceDetail }>(`/api/voices/${voiceId}`);
}

export function createVoiceRequest(input: { name: string; description?: string | null }) {
  return sendJson<{ voice?: { id: string }; error?: string }>("/api/voices", {
    method: "POST",
    body: input
  });
}

export function updateVoiceRequest(voiceId: string, input: { name?: string; description?: string | null; status?: "active" | "archived"; defaultModeId?: string | null }) {
  return sendJson<{ voice?: { id: string }; error?: string }>(`/api/voices/${voiceId}`, {
    method: "PATCH",
    body: input
  });
}

export function createVoiceModeRequest(voiceId: string, input: {
  name: string;
  description?: string | null;
  seedPurpose?: string | null;
  seedInstruction?: string | null;
  seedContext?: VoiceModeContext;
}) {
  return sendJson<{ mode?: { id: string }; error?: string }>(`/api/voices/${voiceId}/modes`, {
    method: "POST",
    body: input
  });
}

export function updateVoiceModeRequest(voiceId: string, modeId: string, input: {
  name?: string;
  description?: string | null;
  seedPurpose?: string | null;
  seedInstruction?: string | null;
  seedContext?: VoiceModeContext;
  context?: VoiceModeContext;
  isDefault?: boolean;
}) {
  return sendJson<{ mode?: { id: string }; error?: string }>(`/api/voices/${voiceId}/modes/${modeId}`, {
    method: "PATCH",
    body: input
  });
}

export function deleteVoiceModeRequest(voiceId: string, modeId: string) {
  return getJson<{ reassignedModeId?: string; error?: string }>(`/api/voices/${voiceId}/modes/${modeId}`, {
    method: "DELETE"
  });
}

export function createVoiceSampleRequest(input: {
  voiceId: string;
  modeId?: string | null;
  title?: string | null;
  rawText: string;
  sourceType: "pastedText" | "acceptedRewrite";
  userContextNote?: string | null;
}) {
  const endpoint = input.modeId
    ? `/api/voices/${input.voiceId}/modes/${input.modeId}/samples`
    : `/api/voices/${input.voiceId}/samples`;

  return sendJson<{ error?: string }>(endpoint, {
    method: "POST",
    body: {
      title: input.title ?? null,
      rawText: input.rawText,
      sourceType: input.sourceType,
      userContextNote: input.userContextNote ?? null
    }
  });
}

export function updateVoiceSampleRequest(voiceId: string, sampleId: string, input: { modeId?: string | null; included?: boolean }) {
  return sendJson<{ error?: string }>(`/api/voices/${voiceId}/samples/${sampleId}`, {
    method: "PATCH",
    body: input
  });
}

export function deleteVoiceSampleRequest(voiceId: string, sampleId: string) {
  return getJson<{ deletedSampleId?: string; error?: string }>(`/api/voices/${voiceId}/samples/${sampleId}`, {
    method: "DELETE"
  });
}

export function splitVoiceSampleIntoModeRequest(voiceId: string, sampleId: string) {
  return sendJson<{ mode?: { id: string }; error?: string }>(`/api/voices/${voiceId}/samples/${sampleId}/split-mode`, {
    method: "POST"
  });
}

export function submitVoiceFeedbackRequest(voiceId: string, input: {
  modeId: string | null;
  rewriteRunId: string | null;
  rewriteVariantId: string;
  rating: VoiceFeedbackRating | null;
  kind: VoiceFeedbackKind;
  quickTags: string[];
  userNote?: string | null;
  sourceText: string | null;
  variantText: string;
  acceptedText: string | null;
}) {
  return sendJson<{ error?: string }>(`/api/voices/${voiceId}/feedback`, {
    method: "POST",
    body: input
  });
}

export function buildVoiceOnboardingPlanRequest(voiceId: string, input: {
  goal: string;
  sampleTypes: string[];
  preferredContexts: string[];
}) {
  return sendJson<{ plan?: VoiceOnboardingPlan; error?: string }>(`/api/voices/${voiceId}/onboarding-plan`, {
    method: "POST",
    body: input
  });
}
