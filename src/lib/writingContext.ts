import type { ModeAlternative, SampleRoutingDecision, VoiceMode, VoiceModeContext, VoiceSelectionMeta, VoiceSample } from "../types";

export function formatUseCase(value: string) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
}

export function formatContextValue(value: string) {
  return formatUseCase(value).replace("Short Form", "Short-form");
}

export function getContextChips(context: (VoiceModeContext & { wordCount?: number }) | null | undefined, limit = 7) {
  if (!context) return [];

  const values = [
    context.useCase,
    context.medium,
    context.format,
    context.domain,
    context.audience,
    context.purpose,
    context.formality && context.formality !== "unknown" ? context.formality : null,
    context.relationship && context.relationship !== "unknown" ? context.relationship : null,
    context.emotionalRegister && context.emotionalRegister !== "unknown" ? context.emotionalRegister : null,
    context.interactionType,
    context.visibility
  ];

  const chips: string[] = [];
  for (const value of values) {
    if (typeof value === "string" && value.length > 0) {
      chips.push(formatContextValue(value));
    }
  }

  return chips.slice(0, limit);
}

export function getRoutingOutcomeLabel(matchQuality: SampleRoutingDecision["matchQuality"]) {
  if (matchQuality === "strong") return "Strong match";
  if (matchQuality === "okay") return "Close match";
  return "General fallback";
}

export function getRoutingOutcomeTone(matchQuality: SampleRoutingDecision["matchQuality"]) {
  if (matchQuality === "strong") return "bg-[#dbeafe] text-[#1d4ed8]";
  if (matchQuality === "okay") return "bg-[#e2e8f0] text-[#334155]";
  return "bg-[#e5e7eb] text-[#111827]";
}

export function buildRewriteSelectionSummary(selection: VoiceSelectionMeta | null, modeName: string | null) {
  if (!selection) return null;

  const isFallbackToGeneral = selection.type === "auto" && modeName === "General";
  const title = selection.type === "explicit"
    ? "Using selected writing mode"
    : isFallbackToGeneral
      ? "General fallback"
      : "Auto-selected writing mode";
  const body = selection.type === "explicit"
    ? "Using the writing mode you selected."
    : isFallbackToGeneral
      ? "No strong existing mode matched cleanly, so this ran through General."
      : "Best-match mode was chosen automatically.";

  return {
    title,
    body: selection.reason ? `${body} ${selection.reason}` : body
  };
}

export function buildSampleRoutingSummary(
  sample: VoiceSample,
  routingDecision: SampleRoutingDecision | null,
  modes: VoiceMode[]
) {
  const inferredContext = routingDecision?.inferredContext ?? (isRecord(sample.inferredContext) ? sample.inferredContext as VoiceModeContext : null);
  const contextChips = getContextChips(inferredContext, 6);
  const selectedMode = routingDecision?.selectedModeId ? modes.find((mode) => mode.id === routingDecision.selectedModeId) ?? null : null;
  const currentMode = sample.modeId ? modes.find((mode) => mode.id === sample.modeId) ?? null : null;
  const targetModeName = currentMode?.name ?? selectedMode?.name ?? "General";

  if (!routingDecision) {
    return contextChips.length ? {
      title: `Saved to ${targetModeName}`,
      badge: "Saved",
      body: "This sample is already attached to a writing mode.",
      contextChips,
      toneClass: "bg-[#e2e8f0] text-[#475569]"
    } : null;
  }

  const title = routingDecision.shouldCreateNewMode
    ? `Saved to ${targetModeName} for now`
    : `Saved to ${targetModeName}`;

  const body = routingDecision.shouldCreateNewMode
    ? "No existing writing mode covered this sample cleanly. It stayed in General until you split it into a new mode."
    : routingDecision.matchQuality === "strong"
      ? `${targetModeName} matched this sample cleanly.`
      : routingDecision.matchQuality === "okay"
        ? `${targetModeName} was close enough to keep this sample there.`
        : `No existing writing mode matched strongly, so this sample fell back to ${targetModeName}.`;

  return {
    title,
    badge: getRoutingOutcomeLabel(routingDecision.matchQuality),
    body: routingDecision.reason ? `${body} ${routingDecision.reason}` : body,
    contextChips,
    toneClass: getRoutingOutcomeTone(routingDecision.matchQuality)
  };
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function getAlternativeVerdictLabel(verdict: ModeAlternative["verdict"]) {
  if (verdict === "selected") return "Selected";
  if (verdict === "close") return "Close";
  if (verdict === "fallback") return "Fallback";
  return "Rejected";
}

export function getAlternativeVerdictTone(verdict: ModeAlternative["verdict"]) {
  if (verdict === "selected") return "bg-[#dbeafe] text-[#1d4ed8]";
  if (verdict === "close") return "bg-[#e2e8f0] text-[#334155]";
  if (verdict === "fallback") return "bg-[#e5e7eb] text-[#111827]";
  return "bg-[#f1f5f9] text-[#475569]";
}
