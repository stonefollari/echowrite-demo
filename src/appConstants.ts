import type { AiStrictness, LengthPreference, LlmProvider, OutputFormat, PromptMode, RewriteDepth, RewriteMethod, StyleStrength, TargetMode, VoiceModeContext } from "./types";

export const targetModes: TargetMode[] = ["fromSample", "natural", "casual", "professional", "polished"];
export const lengthPreferences: LengthPreference[] = ["shorter", "same", "fuller"];
export const outputFormats: OutputFormat[] = ["auto", "paragraphs", "email", "notes", "bulleted", "shortLines"];
export const promptModes: PromptMode[] = ["noSamples", "promptsOnly", "full"];
export const providers: LlmProvider[] = ["openai", "gemini"];
export const rewriteMethods: RewriteMethod[] = ["promptOnly", "rewriteModel"];
export const rewriteDepths: RewriteDepth[] = ["minimal", "balanced", "full"];
export const styleStrengths: StyleStrength[] = ["off", "light", "normal", "strong"];
export const aiStrictnesses: AiStrictness[] = ["normal", "high", "max"];

export const voiceModeUseCases: NonNullable<VoiceModeContext["useCase"]>[] = ["general", "email", "marketing", "technical", "marketplace", "shortReply", "artist", "product", "creative"];
export const voiceModeMediums: NonNullable<VoiceModeContext["medium"]>[] = ["email", "shortForm", "text", "website", "listing", "document", "longForm", "other"];
export const voiceModeAudiences: NonNullable<VoiceModeContext["audience"]>[] = ["client", "customer", "public", "internal", "peer", "team", "manager", "founder", "unknown"];
export const voiceModePurposes: NonNullable<VoiceModeContext["purpose"]>[] = ["inform", "reply", "explain", "persuade", "sell", "describe", "announce", "request", "unknown"];
export const voiceModeFormalities: NonNullable<VoiceModeContext["formality"]>[] = ["casual", "neutral", "professional", "formal", "unknown"];
export const voiceModeRelationships: NonNullable<VoiceModeContext["relationship"]>[] = ["peer", "client", "customer", "audience", "internal", "manager", "founder", "unknown"];
export const voiceModeEmotionalRegisters: NonNullable<VoiceModeContext["emotionalRegister"]>[] = ["flat", "warm", "friendly", "enthusiastic", "serious", "confident", "reflective", "unknown"];
export const voiceModeFormats: NonNullable<VoiceModeContext["format"]>[] = ["general", "message", "reply", "request", "complaint", "announcement", "update", "statement", "listing", "documentation"];
export const voiceModeDomains: NonNullable<VoiceModeContext["domain"]>[] = ["general", "support", "product", "marketing", "sales", "technical", "creative", "operations", "personal"];
export const voiceModeInteractionTypes: NonNullable<VoiceModeContext["interactionType"]>[] = ["oneToOne", "oneToMany", "broadcast", "transactional"];
export const voiceModeVisibilities: NonNullable<VoiceModeContext["visibility"]>[] = ["private", "internal", "public"];

export const modelPresets: Record<LlmProvider, string[]> = {
  openai: [
    "gpt-5.5",
    "gpt-5.5-pro",
    "gpt-5.4",
    "gpt-5.4-pro",
    "gpt-5.4-mini",
    "gpt-5.4-nano",
    "gpt-5-mini",
    "gpt-5-nano",
    "gpt-5",
    "gpt-4.1"
  ],
  gemini: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"]
};
