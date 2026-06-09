export type TargetMode = "fromSample" | "natural" | "casual" | "professional" | "polished";
export type LengthPreference = "shorter" | "same" | "fuller";
export type LlmProvider = "openai" | "gemini";
export type RewriteMethod = "promptOnly" | "rewriteModel";
export type RewriteDepth = "minimal" | "balanced" | "full";
export type StyleStrength = "off" | "light" | "normal" | "strong";
export type AiStrictness = "normal" | "high" | "max";
export type ExploreDirection = "natural" | "shorter" | "moreDirect";
export type OutputFormat = "auto" | "paragraphs" | "email" | "notes" | "bulleted" | "shortLines";
export type PromptMode = "full" | "promptsOnly" | "noSamples";

export interface VoiceModeContext {
  useCase?: "general" | "email" | "marketing" | "technical" | "marketplace" | "shortReply" | "artist" | "product" | "creative";
  medium?: "email" | "shortForm" | "text" | "website" | "listing" | "document" | "longForm" | "other";
  audience?: "client" | "customer" | "public" | "internal" | "peer" | "team" | "manager" | "founder" | "unknown";
  purpose?: "inform" | "reply" | "explain" | "persuade" | "sell" | "describe" | "announce" | "request" | "unknown";
  formality?: "casual" | "neutral" | "professional" | "formal" | "unknown";
  relationship?: "peer" | "client" | "customer" | "audience" | "internal" | "manager" | "founder" | "unknown";
  emotionalRegister?: "flat" | "warm" | "friendly" | "enthusiastic" | "serious" | "confident" | "reflective" | "unknown";
  format?: "general" | "message" | "reply" | "request" | "complaint" | "announcement" | "update" | "statement" | "listing" | "documentation";
  domain?: "general" | "support" | "product" | "marketing" | "sales" | "technical" | "creative" | "operations" | "personal";
  interactionType?: "oneToOne" | "oneToMany" | "broadcast" | "transactional";
  visibility?: "private" | "internal" | "public";
}

export interface StyleMetrics {
  sentenceCount?: number;
  avgSentenceWords?: number;
  sentenceWordCounts?: number[];
  paragraphCount?: number;
  avgParagraphSentences?: number;
  newlineDensity?: number;
  avgLineLength?: number;
  shortLineFrequency?: number;
  singleSentenceParagraphFrequency?: number;
  bulletFrequency?: number;
  numberedListFrequency?: number;
  greetingPresence?: boolean;
  signoffPresence?: boolean;
  chunkingStyle?: "dense" | "mixed" | "separated";
  gunningFogIndex?: number;
  punctuation?: {
    commaPerSentence?: number;
    exclamationPerSentence?: number;
    questionPerSentence?: number;
    semicolonCount?: number;
    colonCount?: number;
    emDashCount?: number;
    parenthesisCount?: number;
  };
  casing?: {
    allCapsWordCount?: number;
  };
  contractions?: string[];
  frequentWords?: string[];
  sentenceShapeNotes?: string[];
  summary?: string[];
}

export interface WritingSignature {
  summaryPrompt?: string;
  tonePrompt?: string;
  rhythmPrompt?: string;
  punctuationPrompt?: string;
  vocabularyPrompt?: string;
  formatPrompt?: string;
  antiPrompt?: string;
  structuralHabits?: string[];
  formattingHabits?: string[];
  messageStructureHabits?: string[];
  punctuationHabits?: string[];
  notableVocabulary?: string[];
  notablePhrases?: string[];
  avoidedWords?: string[];
}

export interface SourceStats {
  charCount?: number;
  wordCount?: number;
  sentenceCount?: number;
}

export interface SampleRoutingDecision {
  selectedModeId: string | null;
  matchQuality: "strong" | "okay" | "weak" | "none";
  shouldCreateNewMode: boolean;
  reason: string;
  alternatives?: ModeAlternative[];
  inferredContext?: VoiceModeContext;
  suggestedMode: null | {
    name: string;
    summary: string;
    context: VoiceModeContext;
  };
}

export interface ModeAlternative {
  modeId: string;
  modeName: string;
  score: number;
  verdict: "selected" | "close" | "rejected" | "fallback";
  reason: string;
}

export interface VoiceSelectionMeta {
  type: "explicit" | "auto";
  inferredContext: (VoiceModeContext & {
    wordCount?: number;
  }) | null;
  alternatives?: ModeAlternative[] | null;
  reason?: string | null;
}

export interface RewriteRequest {
  sourceText: string;
  personaId?: string | null;
  modeId?: string | null;
  styleSample?: string | null;
  directionVariantText?: string | null;
  exploreDirection?: ExploreDirection | null;
  customExploreInstruction?: string | null;
  outputFormat: OutputFormat;
  promptMode: PromptMode;
  targetMode: TargetMode;
  lengthPreference: LengthPreference;
  instructionBlurb?: string | null;
  provider: LlmProvider;
  rewriteMethod: RewriteMethod;
  modelOverride?: string | null;
  variantCount: number;
  temperature: number;
  rewriteDepth: RewriteDepth;
  styleStrength: StyleStrength;
  aiStrictness: AiStrictness;
  internalRefine: boolean;
  antiAiCleanup: boolean;
  evaluationEnabled: boolean;
  improvedFinalEnabled: boolean;
}

export type VoicePersonaStatus = "active" | "archived";
export type VoiceSampleSourceType = "pastedText" | "uploadedFile" | "trainingPrompt" | "trainingChat" | "acceptedRewrite";
export type VoiceSampleAssignmentType = "auto" | "userSelected" | "systemSuggested";
export type VoiceFeedbackRating = "positive" | "negative" | "neutral";
export type VoiceFeedbackKind =
  | "voiceMatch"
  | "tone"
  | "style"
  | "clarity"
  | "formatting"
  | "vocabulary"
  | "accuracy"
  | "preference"
  | "other";

export interface VoicePersona {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  defaultModeId: string | null;
  isDefault: boolean;
  status: VoicePersonaStatus;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceMode {
  id: string;
  userId: string;
  personaId: string;
  name: string;
  description: string | null;
  context: VoiceModeContext;
  seedContext: VoiceModeContext;
  seedPurpose: string | null;
  seedInstruction: string | null;
  styleMetrics: StyleMetrics;
  writingSignature: WritingSignature;
  readinessScore: number;
  readinessSummary: string;
  recommendedSampleTypes: string[];
  missingSignals: string[];
  rules: string[];
  antiPatterns: Record<string, unknown>;
  promptBlock: string;
  sampleIds: string[];
  feedbackIds: string[];
  confidence: number;
  version: number;
  isDefault: boolean;
  isAutoGenerated: boolean;
  createdReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceSample {
  id: string;
  userId: string;
  personaId: string;
  modeId: string | null;
  title: string | null;
  summary: string;
  rawText: string | null;
  sourceType: VoiceSampleSourceType;
  sourceMeta: Record<string, unknown>;
  assignmentType: VoiceSampleAssignmentType;
  userContextNote: string | null;
  inferredContext: VoiceModeContext & { wordCount?: number };
  styleMetrics: StyleMetrics;
  writingSignature: WritingSignature;
  sourceStats: SourceStats;
  evidenceLevel: "thin" | "medium" | "strong";
  weight: number;
  included: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceWithModes extends VoicePersona {
  modes: VoiceMode[];
}

export interface VoiceDetail extends VoiceWithModes {
  samples: VoiceSample[];
}

export interface VoiceOnboardingPlan {
  summary: string;
  suggestedModes: Array<{
    name: string;
    description: string;
    seedPurpose: string;
    seedInstruction: string;
    seedContext: VoiceModeContext;
  }>;
  nextSamples: string[];
}

export interface RewriteVariant {
  id: string;
  text: string;
}

export interface RewriteVariantEvaluation {
  variantIndex: number;
  aiDetectionScore: number;
}

export interface RewriteImprovedFinal {
  text: string;
  aiDetectionScore: number;
  basedOnVariantIndex: number | null;
}

export interface RewriteCallUsage {
  purpose: string;
  provider: LlmProvider;
  model: string;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number | null;
}

export interface RewriteCostSummary {
  provider: LlmProvider;
  model: string;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  estimatedInputCostUsd: number | null;
  estimatedCachedInputCostUsd: number | null;
  estimatedOutputCostUsd: number | null;
  estimatedTotalCostUsd: number | null;
  calls: RewriteCallUsage[];
}

export interface RewriteResponse {
  rewriteRunId: string;
  variants: RewriteVariant[];
  meta: {
    provider: LlmProvider;
    model: string;
    rewriteMethod: RewriteMethod;
    rewriteMethodVersion: string;
    rewriteDepth: RewriteDepth;
    styleStrength: StyleStrength;
    aiStrictness: AiStrictness;
    internalRefine?: boolean;
    antiAiCleanup?: boolean;
    exploreDirection?: ExploreDirection | null;
    customExploreInstruction?: string | null;
    outputFormat?: OutputFormat;
    promptMode?: PromptMode;
    temperature: number;
    variantCount: number;
    promptLength: number;
    fullPrompt?: string;
    evaluationEnabled?: boolean;
    improvedFinalEnabled?: boolean;
    evaluation?: {
      evaluatorProvider: LlmProvider;
      evaluatorModel: string;
      aiDetectionHigherIsBetter?: boolean;
      perVariant: RewriteVariantEvaluation[];
      improvedFinal: RewriteImprovedFinal | null;
    } | null;
    costSummary?: RewriteCostSummary | null;
    usedStyleSample: boolean;
    targetMode: TargetMode;
    lengthPreference: LengthPreference;
    personaName?: string | null;
    modeName?: string | null;
    voiceSelection?: VoiceSelectionMeta | null;
  };
}

export interface RewriteRunSummary {
  id: string;
  provider: LlmProvider;
  model: string;
  rewriteMethod: RewriteMethod;
  rewriteMethodVersion: string;
  targetMode: TargetMode;
  lengthPreference: LengthPreference;
  personaId: string | null;
  personaName: string | null;
  modeId: string | null;
  modeName: string | null;
  voiceSelection: VoiceSelectionMeta | null;
  createdAt: string;
}

export interface RewriteRunDetail {
  run: {
    id: string;
    personaId: string | null;
    personaName: string | null;
    modeId: string | null;
    modeName: string | null;
    voiceModeVersion: number | null;
    voicePromptBlock: string | null;
    provider: LlmProvider;
    model: string;
    rewriteMethod: RewriteMethod;
    rewriteMethodVersion: string;
    sourceText: string;
    styleSample: string | null;
    targetMode: TargetMode;
    lengthPreference: LengthPreference;
    instructionBlurb: string | null;
    requestMeta?: {
      exploreDirection?: string | null;
      customExploreInstruction?: string | null;
      outputFormat?: string | null;
      promptMode?: string | null;
      fullPrompt?: string | null;
      evaluationEnabled?: boolean | null;
      improvedFinalEnabled?: boolean | null;
      evaluation?: {
        evaluatorProvider?: LlmProvider | null;
        evaluatorModel?: string | null;
        aiDetectionHigherIsBetter?: boolean | null;
        perVariant?: RewriteVariantEvaluation[] | null;
        improvedFinal?: RewriteImprovedFinal | null;
      } | null;
      costSummary?: RewriteCostSummary | null;
    };
    voiceSelection: VoiceSelectionMeta | null;
    createdAt: string;
  };
  variants: Array<RewriteVariant & { rewriteRunId: string; variantIndex: number; createdAt: string }>;
}

export interface ApiKeySummary {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface DeveloperUsage {
  requestsThisMonth: number;
  rewriteRequestsThisMonth: number;
  sourceCharsThisMonth: number;
  apiRequestsRemaining: number;
  sourceCharsRemaining: number;
  periodStart: string;
  lastRequestAt: string | null;
}

export type UserPlan = "free" | "pro";
export type SubscriptionStatus = "free" | "trialing" | "active" | "past_due" | "canceled" | "unpaid" | "incomplete";

export interface PlanCapabilities {
  plan: UserPlan;
  maxVoices: number;
  maxModesPerVoice: number;
  maxSamplesTotal: number;
  maxSourceChars: number;
  maxSampleChars: number;
  apiAccess: boolean;
  monthlyRewriteRequests: number;
  monthlyApiRequests: number;
  monthlySourceChars: number;
}

export interface BillingSummary {
  plan: UserPlan;
  subscriptionStatus: SubscriptionStatus;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  billingPeriodEndsAt: string | null;
  cancelAtPeriodEnd: boolean;
  usage: {
    periodStart: string;
    rewriteRequests: number;
    apiRequests: number;
    sourceChars: number;
  };
  capabilities: PlanCapabilities;
}
