import type { AppState, User } from "../appTypes";
import { isPortfolioDemo } from "../lib/demoEnv";
import type {
  ApiKeySummary,
  DeveloperUsage,
  PlanCapabilities,
  RewriteResponse,
  RewriteRunSummary,
  SampleRoutingDecision,
  VoiceDetail,
  VoiceMode,
  VoiceSample,
  VoiceWithModes
} from "../types";

export type MockScenario =
  | "public-home-empty"
  | "public-home-compose"
  | "public-home-loading"
  | "public-home-post"
  | "public-home-voice"
  | "auth-login"
  | "auth-login-error"
  | "auth-signup"
  | "auth-signup-error"
  | "dashboard-empty"
  | "dashboard-compose-style"
  | "dashboard-compose-voice"
  | "dashboard-post"
  | "dashboard-loading"
  | "dashboard-error"
  | "dashboard-history"
  | "voice-empty"
  | "voice-populated"
  | "voice-saving"
  | "voice-mode-modal"
  | "dev-empty"
  | "dev-pro"
  | "dev-secret"
  | "dev-quota"
  | "account-full"
  | "settings-full";

export const mockCaptureRoutes: Array<{ group: string; title: string; path: string; notes: string }> = [
  { group: "Public", title: "Homepage empty preview", path: "/?mock=public-home-empty", notes: "Unauthenticated landing page with an empty preview form." },
  { group: "Public", title: "Homepage composed preview", path: "/?mock=public-home-compose", notes: "Source and style reflection filled, ready to echo." },
  { group: "Public", title: "Homepage loading preview", path: "/?mock=public-home-loading", notes: "Public preview while Echo button is in loading state." },
  { group: "Public", title: "Homepage post preview", path: "/?mock=public-home-post", notes: "Single generated Echo plus Go Further signup CTA." },
  { group: "Public", title: "Homepage voice-gated preview", path: "/?mock=public-home-voice", notes: "Voice tab selected with account-required messaging." },
  { group: "Public", title: "Benefits", path: "/benefits?mock=public-home-empty", notes: "Static marketing page, forced into public capture mode." },
  { group: "Public", title: "Use cases", path: "/use-cases?mock=public-home-empty", notes: "Static marketing page, forced into public capture mode." },
  { group: "Public", title: "Pricing", path: "/pricing?mock=public-home-empty", notes: "Static marketing page, forced into public capture mode." },
  { group: "Public", title: "About", path: "/about?mock=public-home-empty", notes: "Static company page placeholder, forced into public capture mode." },
  { group: "Public", title: "Privacy", path: "/privacy?mock=public-home-empty", notes: "Static legal placeholder, forced into public capture mode." },
  { group: "Public", title: "Terms", path: "/terms?mock=public-home-empty", notes: "Static legal placeholder, forced into public capture mode." },
  { group: "Auth", title: "Login", path: "/login?mock=auth-login", notes: "Login form with realistic filled email." },
  { group: "Auth", title: "Login error", path: "/login?mock=auth-login-error", notes: "Login form with validation/auth error." },
  { group: "Auth", title: "Signup", path: "/signup?mock=auth-signup", notes: "Signup form with realistic filled email." },
  { group: "Auth", title: "Signup error", path: "/signup?mock=auth-signup-error", notes: "Signup form with account creation error." },
  { group: "Rewrite", title: "Dashboard empty", path: "/dashboard?mock=dashboard-empty", notes: "Logged-in rewrite dashboard with blank source." },
  { group: "Rewrite", title: "Dashboard style compose", path: "/dashboard?mock=dashboard-compose-style", notes: "Main rewrite flow with Style reflection filled." },
  { group: "Rewrite", title: "Dashboard voice compose", path: "/dashboard?mock=dashboard-compose-voice", notes: "Main rewrite flow with Voice controls selected." },
  { group: "Rewrite", title: "Dashboard loading", path: "/dashboard?mock=dashboard-loading", notes: "Post-submit loading state." },
  { group: "Rewrite", title: "Dashboard post rewrite", path: "/dashboard?mock=dashboard-post", notes: "Generated Echo cards, copied toast, saved feedback." },
  { group: "Rewrite", title: "Dashboard error", path: "/dashboard?mock=dashboard-error", notes: "Provider timeout/error state." },
  { group: "Voice", title: "Voice empty", path: "/voice?mock=voice-empty", notes: "Voice page before a user has trained any voice." },
  { group: "Voice", title: "Voice populated", path: "/voice?mock=voice-populated", notes: "Voice, modes, samples, routing suggestions." },
  { group: "Voice", title: "Voice saving", path: "/voice?mock=voice-saving", notes: "Voice page while sample processing is in progress." },
  { group: "Voice", title: "Add writing mode modal", path: "/voice?mock=voice-mode-modal", notes: "Writing mode creation modal with seed guidance controls." },
  { group: "Developer", title: "Developer empty", path: "/dev?mock=dev-empty", notes: "Developer/API dashboard before keys are created." },
  { group: "Developer", title: "Developer pro", path: "/dev?mock=dev-pro", notes: "API keys, usage, integration docs." },
  { group: "Developer", title: "Developer new secret", path: "/dev?mock=dev-secret", notes: "New API key secret reveal state." },
  { group: "Developer", title: "Developer quota error", path: "/dev?mock=dev-quota", notes: "Quota exceeded/API error state." },
  { group: "Account", title: "Account", path: "/account?mock=account-full", notes: "Profile, billing, security, danger zone." },
  { group: "Settings", title: "Settings", path: "/settings?mock=settings-full", notes: "Preferences, privacy, notifications." }
];

const mockDate = "2026-04-27T06:30:00.000Z";

export function getMockScenario(search: string, path = "/"): MockScenario | null {
  if (!isDevMode()) return null;
  const value = new URLSearchParams(search).get("mock");
  if (isMockScenario(value)) return value;
  return isPortfolioDemo ? getDefaultPortfolioScenario(path) : null;
}

export function getMockUser(scenario: MockScenario | null, user: User | null): User | null {
  if (!scenario) return user;
  if (isPublicOrAuthScenario(scenario)) return null;
  return user ?? { id: "mock-user", email: "founder@example.com", emailVerifiedAt: "2026-04-27T06:30:00.000Z" };
}

export function applyMockAppState(state: AppState, scenario: MockScenario | null): AppState {
  if (!scenario) return state;

  const planCapabilities = getPlanCapabilities(scenario);
  const voices = getMockVoices();
  const voiceDetail = getMockVoiceDetail();
  const rewriteResult = getMockRewriteResult();
  const sourceText = "I want to explain echo writing in a way that feels natural and direct. The current version sounds stiff and like it was generated by AI. Keep the meaning, but make the phrasing sound more like me.";

  const base: AppState = {
    ...state,
    sourceText,
    styleSample: "When I explain something, I usually keep it practical. I do not want it to sound polished for the sake of polish. I want it to feel specific, useful, and like a real person wrote it.",
    instructionBlurb: "Make this direct, grounded, and less polished.",
    outputFormat: "paragraphs",
    promptMode: "noSamples",
    targetMode: "fromSample",
    lengthPreference: "same",
    provider: "openai",
    rewriteMethod: "promptOnly",
    modelOverride: "",
    variantCount: 3,
    temperature: 0.8,
    rewriteDepth: "full",
    styleStrength: "strong",
    aiStrictness: "high",
    evaluationEnabled: true,
    improvedFinalEnabled: false,
    planCapabilities,
    voices,
    voiceDetail,
    selectedVoiceId: "voice-founder",
    selectedModeId: "auto",
    isVoicesLoading: false,
    isVoiceDetailLoading: false,
    developerModeEnabled: scenario === "dev-pro" || scenario === "dev-secret" || scenario === "dev-quota",
    apiKeys: getMockApiKeys(scenario),
    developerUsage: getMockDeveloperUsage(scenario),
    newApiKeySecret: scenario === "dev-secret" ? "ew_live_sk_mock_8K2Fh91nVxR4mPq7zY0cD4nR2" : null,
    isDeveloperLoading: false,
    history: getMockHistory(),
    isHistoryLoading: false,
    result: null,
    error: scenario === "dev-quota" ? "API quota exceeded. Upgrade your plan or wait until the monthly reset to continue sending API requests." : null,
    isLoading: false,
    savedFeedbackByVariantId: {},
    copiedVariantId: null,
    toastMessage: null
  };

  switch (scenario) {
    case "public-home-empty":
      return {
        ...base,
        sourceText: "",
        styleSample: "",
        result: null,
        error: null,
        isLoading: false
      };
    case "public-home-compose":
      return {
        ...base,
        result: null,
        error: null,
        isLoading: false
      };
    case "public-home-loading":
      return {
        ...base,
        result: null,
        error: null,
        isLoading: true
      };
    case "public-home-post":
      return {
        ...base,
        result: getMockPublicRewriteResult(),
        error: null,
        isLoading: false
      };
    case "public-home-voice":
      return {
        ...base,
        result: null,
        error: null,
        isLoading: false
      };
    case "auth-login":
      return { ...base, email: "founder@example.com", password: "demo-password", error: null };
    case "auth-login-error":
      return { ...base, email: "stone@example.com", password: "wrong-password", error: "Could not log in with those credentials." };
    case "auth-signup":
      return { ...base, email: "founder@example.com", password: "demo-password", confirmPassword: "demo-password", error: null };
    case "auth-signup-error":
      return { ...base, email: "founder@example.com", password: "short", error: "Password must be at least 8 characters." };
    case "dashboard-empty":
      return {
        ...base,
        sourceText: "",
        styleSample: "",
        instructionBlurb: "",
        result: null,
        error: null,
        isLoading: false
      };
    case "dashboard-compose-style":
      return {
        ...base,
        result: null,
        error: null,
        isLoading: false
      };
    case "dashboard-compose-voice":
      return {
        ...base,
        styleSample: "",
        targetMode: "natural",
        selectedModeId: "mode-launch",
        result: null,
        error: null,
        isLoading: false
      };
    case "dashboard-post":
      return {
        ...base,
        result: rewriteResult,
        savedFeedbackByVariantId: { "variant-2": ["voiceMatch", "clarity"] },
        copiedVariantId: "variant-1",
        toastMessage: "Copied to clipboard"
      };
    case "dashboard-loading":
      return { ...base, result: null, isLoading: true };
    case "dashboard-error":
      return { ...base, result: null, error: "Rewrite failed because the provider timed out. Try again or switch providers." };
    case "dashboard-history":
      return { ...base, result: rewriteResult, history: getMockHistory() };
    case "voice-empty":
      return {
        ...base,
        voices: [],
        voiceDetail: null,
        selectedVoiceId: "",
        selectedModeId: "auto",
        isVoicesLoading: false,
        isVoiceDetailLoading: false
      };
    case "voice-populated":
      return { ...base, selectedModeId: "mode-launch" };
    case "voice-saving":
      return { ...base, selectedModeId: "mode-launch", isSavingVoiceSample: true, savingVoiceSampleStage: "style" };
    case "voice-mode-modal":
      return { ...base, selectedModeId: "mode-launch" };
    case "dev-empty":
      return {
        ...base,
        developerModeEnabled: true,
        apiKeys: [],
        developerUsage: null,
        newApiKeySecret: null,
        error: null
      };
    case "dev-pro":
    case "dev-secret":
    case "dev-quota":
    case "account-full":
    case "settings-full":
      return base;
    default:
      return base;
  }
}

function isDevMode() {
  if (isPortfolioDemo) return true;
  const meta = import.meta as unknown as { env?: { DEV?: boolean } };
  if (meta.env?.DEV) return true;
  if (typeof window === "undefined") return false;
  return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
}

function getDefaultPortfolioScenario(path: string): MockScenario | null {
  switch (path) {
    case "/":
      return "public-home-post";
    case "/login":
      return "auth-login";
    case "/signup":
      return "auth-signup";
    case "/forgot-password":
    case "/reset-password":
    case "/verify-email":
      return "auth-login";
    case "/dashboard":
      return "dashboard-post";
    case "/voice":
      return "voice-populated";
    case "/dev":
      return "dev-pro";
    case "/account":
      return "account-full";
    case "/settings":
      return "settings-full";
    case "/benefits":
    case "/use-cases":
    case "/pricing":
    case "/api":
    case "/about":
    case "/privacy":
    case "/terms":
      return "public-home-empty";
    default:
      return null;
  }
}

function isMockScenario(value: string | null): value is MockScenario {
  return value === "public-home-empty"
    || value === "public-home-compose"
    || value === "public-home-loading"
    || value === "public-home-post"
    || value === "public-home-voice"
    || value === "auth-login"
    || value === "auth-login-error"
    || value === "auth-signup"
    || value === "auth-signup-error"
    || value === "dashboard-empty"
    || value === "dashboard-compose-style"
    || value === "dashboard-compose-voice"
    || value === "dashboard-post"
    || value === "dashboard-loading"
    || value === "dashboard-error"
    || value === "dashboard-history"
    || value === "voice-empty"
    || value === "voice-populated"
    || value === "voice-saving"
    || value === "voice-mode-modal"
    || value === "dev-empty"
    || value === "dev-pro"
    || value === "dev-secret"
    || value === "dev-quota"
    || value === "account-full"
    || value === "settings-full";
}

function isPublicOrAuthScenario(scenario: MockScenario) {
  return scenario === "public-home-empty"
    || scenario === "public-home-compose"
    || scenario === "public-home-loading"
    || scenario === "public-home-post"
    || scenario === "public-home-voice"
    || scenario === "auth-login"
    || scenario === "auth-login-error"
    || scenario === "auth-signup"
    || scenario === "auth-signup-error";
}

function getPlanCapabilities(scenario: MockScenario): PlanCapabilities {
  return {
    plan: "pro",
    maxVoices: 12,
    maxModesPerVoice: 12,
    maxSamplesTotal: 300,
    maxSourceChars: 24000,
    maxSampleChars: 12000,
    apiAccess: true,
    monthlyRewriteRequests: 2500,
    monthlyApiRequests: 10000,
    monthlySourceChars: 6000000
  };
}

export function getMockRewriteResult(): RewriteResponse {
  return {
    rewriteRunId: "mock-run-post-rewrite",
    variants: [
      {
        id: "variant-1",
        text: "Echo writing is a way to study how someone actually writes and use that pattern to rewrite a draft. The point is not to copy every habit. It is to keep the meaning while making the wording feel like it came from the person who is going to send it."
      },
      {
        id: "variant-2",
        text: "Echo writing means taking a rough draft and reshaping it around a real voice. You look at sentence length, pacing, word choice, and the level of polish, then use those signals to make the new version sound more natural."
      },
      {
        id: "variant-3",
        text: "With echo writing, the goal is simple: keep the idea, change the delivery. It helps a stiff or generic draft sound closer to how someone actually explains things when they are being clear and direct."
      }
    ],
    meta: {
      provider: "openai",
      model: "gpt-4.1-mini",
      rewriteMethod: "promptOnly",
      rewriteMethodVersion: "mock",
      rewriteDepth: "full",
      styleStrength: "strong",
      aiStrictness: "high",
      outputFormat: "paragraphs",
      promptMode: "noSamples",
      temperature: 0.8,
      variantCount: 3,
      promptLength: 1820,
      evaluationEnabled: true,
      improvedFinalEnabled: false,
      evaluation: {
        evaluatorProvider: "openai",
        evaluatorModel: "gpt-4.1-mini",
        aiDetectionHigherIsBetter: true,
        perVariant: [
          { variantIndex: 0, aiDetectionScore: 86 },
          { variantIndex: 1, aiDetectionScore: 91 },
          { variantIndex: 2, aiDetectionScore: 84 }
        ],
        improvedFinal: null
      },
      costSummary: null,
      usedStyleSample: true,
      targetMode: "fromSample",
      lengthPreference: "same",
      personaName: "Founder voice",
      modeName: "Auto",
      voiceSelection: {
        type: "auto",
        inferredContext: {
          useCase: "technical",
          medium: "document",
          audience: "public",
          purpose: "explain",
          formality: "neutral",
          domain: "product",
          wordCount: 31
        },
        reason: "The draft reads like explanatory product copy, so EchoWrite selected the closest general voice mode."
      }
    }
  };
}

export function getMockPublicRewriteResult(): RewriteResponse {
  return {
    ...getMockRewriteResult(),
    rewriteRunId: "mock-public-preview",
    variants: [
      {
        id: "public-variant-1",
        text: "Echo writing helps you keep the point of a draft while making it sound more like you. Instead of polishing everything into generic AI copy, it studies your phrasing, pacing, and level of directness, then uses that pattern to rewrite the text in a way that feels more natural."
      }
    ],
    meta: {
      ...getMockRewriteResult().meta,
      variantCount: 1,
      evaluationEnabled: false,
      evaluation: null
    }
  };
}

export function getMockHistory(): RewriteRunSummary[] {
  return [
    getRunSummary("run-1", "Echo writing explainer", "Founder voice", "Launch copy", "2026-04-27T05:42:00.000Z"),
    getRunSummary("run-2", "Customer follow-up", "Founder voice", "Concise updates", "2026-04-26T22:18:00.000Z"),
    getRunSummary("run-3", "Investor note", "Founder voice", "Investor notes", "2026-04-26T11:05:00.000Z")
  ];
}

function getRunSummary(id: string, reason: string, personaName: string, modeName: string, createdAt: string): RewriteRunSummary {
  return {
    id,
    provider: "openai",
    model: reason,
    rewriteMethod: "promptOnly",
    rewriteMethodVersion: "mock",
    targetMode: "fromSample",
    lengthPreference: "same",
    personaId: "voice-founder",
    personaName,
    modeId: `mode-${modeName.toLowerCase().replaceAll(" ", "-")}`,
    modeName,
    voiceSelection: null,
    createdAt
  };
}

export function getMockApiKeys(scenario: MockScenario): ApiKeySummary[] {
  if (scenario === "dev-quota") return [];
  return [
    {
      id: "key-production",
      name: "Production API key",
      keyPrefix: "ew_live_8K2F",
      lastUsedAt: "2026-04-27T05:44:00.000Z",
      revokedAt: null,
      createdAt: "2026-04-15T12:00:00.000Z"
    },
    {
      id: "key-staging",
      name: "Staging",
      keyPrefix: "ew_live_31RA",
      lastUsedAt: "2026-04-25T17:08:00.000Z",
      revokedAt: null,
      createdAt: "2026-04-12T08:30:00.000Z"
    },
    {
      id: "key-old",
      name: "Old integration",
      keyPrefix: "ew_live_9ZZQ",
      lastUsedAt: null,
      revokedAt: "2026-04-20T09:00:00.000Z",
      createdAt: "2026-04-08T10:15:00.000Z"
    }
  ];
}

export function getMockDeveloperUsage(scenario: MockScenario): DeveloperUsage {
  if (scenario === "dev-quota") {
    return {
      requestsThisMonth: 9800,
      rewriteRequestsThisMonth: 1240,
      sourceCharsThisMonth: 1920440,
      apiRequestsRemaining: 200,
      sourceCharsRemaining: 4079560,
      periodStart: "2026-04-01T00:00:00.000Z",
      lastRequestAt: "2026-04-27T06:10:00.000Z"
    };
  }
  return {
    requestsThisMonth: 427,
    rewriteRequestsThisMonth: 1284,
    sourceCharsThisMonth: 2930140,
    apiRequestsRemaining: 9573,
    sourceCharsRemaining: 3069860,
    periodStart: "2026-04-01T00:00:00.000Z",
    lastRequestAt: "2026-04-27T05:44:00.000Z"
  };
}

export function getMockVoices(): VoiceWithModes[] {
  const modes = getMockModes();
  return [
    {
      id: "voice-founder",
      userId: "mock-user",
      name: "Founder voice",
      description: "Direct, specific, low-polish writing for product and company updates.",
      defaultModeId: "mode-concise",
      isDefault: true,
      status: "active",
      createdAt: mockDate,
      updatedAt: mockDate,
      modes
    },
    {
      id: "voice-commerce",
      userId: "mock-user",
      name: "Commerce voice",
      description: "Plainspoken product listings and customer replies.",
      defaultModeId: null,
      isDefault: false,
      status: "active",
      createdAt: mockDate,
      updatedAt: mockDate,
      modes: []
    }
  ];
}

export function getMockVoiceDetail(): VoiceDetail {
  const modes = getMockModes();
  return {
    ...getMockVoices()[0],
    modes,
    samples: getMockSamples()
  };
}

function getMockModes(): VoiceMode[] {
  return [
    getMode("mode-concise", "Concise updates", "Short, direct updates for emails and internal notes.", 86, true, {
      useCase: "email",
      medium: "email",
      audience: "team",
      purpose: "inform",
      formality: "neutral",
      emotionalRegister: "confident",
      domain: "operations"
    }),
    getMode("mode-launch", "Launch copy", "Direct product copy with specific benefits and no inflated claims.", 92, false, {
      useCase: "product",
      medium: "website",
      audience: "customer",
      purpose: "announce",
      formality: "professional",
      emotionalRegister: "confident",
      domain: "product",
      visibility: "public"
    }),
    getMode("mode-investor", "Investor notes", "Clear business updates with concrete context and restrained confidence.", 71, false, {
      useCase: "general",
      medium: "document",
      audience: "founder",
      purpose: "inform",
      formality: "professional",
      emotionalRegister: "serious",
      domain: "operations",
      visibility: "private"
    })
  ];
}

function getMode(id: string, name: string, description: string, readinessScore: number, isDefault: boolean, context: VoiceMode["context"]): VoiceMode {
  return {
    id,
    userId: "mock-user",
    personaId: "voice-founder",
    name,
    description,
    context,
    seedContext: context,
    seedPurpose: description,
    seedInstruction: "Keep the writing direct, grounded, and specific.",
    styleMetrics: {
      sentenceCount: 8,
      avgSentenceWords: 13.4,
      paragraphCount: 3,
      gunningFogIndex: 7.8,
      punctuation: { commaPerSentence: 0.8 },
      summary: ["Direct pacing", "Concrete verbs"]
    },
    writingSignature: {
      summaryPrompt: "Direct, specific, restrained.",
      tonePrompt: "Confident without sounding inflated.",
      rhythmPrompt: "Short and medium sentences, few ornamental transitions.",
      vocabularyPrompt: "Plain product vocabulary.",
      structuralHabits: ["Lead with the point", "Use concrete examples"],
      notableVocabulary: ["direct", "specific", "useful"],
      avoidedWords: ["seamless", "transformative", "unlock"]
    },
    readinessScore,
    readinessSummary: readinessScore >= 85 ? "Enough samples to route this mode confidently." : "Add two more samples to improve routing confidence.",
    recommendedSampleTypes: ["customer email", "product update", "short reply"],
    missingSignals: readinessScore >= 85 ? [] : ["More long-form samples", "More public-facing copy"],
    rules: ["Avoid inflated claims", "Keep phrasing specific"],
    antiPatterns: {},
    promptBlock: "Write with direct, specific phrasing. Avoid inflated marketing language.",
    sampleIds: ["sample-launch", "sample-founder"],
    feedbackIds: [],
    confidence: readinessScore / 100,
    version: 1,
    isDefault,
    isAutoGenerated: false,
    createdReason: null,
    createdAt: mockDate,
    updatedAt: mockDate
  };
}

function getMockSamples(): VoiceSample[] {
  return [
    getSample("sample-launch", "Product launch email", "mode-launch", "Split suggestion: Launch copy", {
      selectedModeId: "mode-launch",
      matchQuality: "strong",
      shouldCreateNewMode: false,
      reason: "The sample is public-facing product copy with direct explanation and restrained confidence.",
      suggestedMode: null
    }),
    getSample("sample-founder", "Founder update", "mode-concise", "Matched concise internal update.", {
      selectedModeId: "mode-concise",
      matchQuality: "okay",
      shouldCreateNewMode: false,
      reason: "The sample is an internal status update with direct phrasing.",
      suggestedMode: null
    }),
    getSample("sample-investor", "Investor reply", null, "This sample suggests a more focused investor-note mode.", {
      selectedModeId: null,
      matchQuality: "weak",
      shouldCreateNewMode: true,
      reason: "The sample has a more formal investor-facing context than the existing modes.",
      suggestedMode: {
        name: "Investor notes",
        summary: "Restrained, concrete business updates.",
        context: {
          useCase: "general",
          medium: "document",
          audience: "founder",
          purpose: "inform",
          formality: "professional",
          emotionalRegister: "serious",
          domain: "operations"
        }
      }
    })
  ];
}

function getSample(
  id: string,
  title: string,
  modeId: string | null,
  summary: string,
  routingDecision: Pick<SampleRoutingDecision, "selectedModeId" | "matchQuality" | "shouldCreateNewMode" | "reason" | "suggestedMode">
): VoiceSample {
  return {
    id,
    userId: "mock-user",
    personaId: "voice-founder",
    modeId,
    title,
    summary,
    rawText: "I want this to feel direct and useful without turning into a polished memo. Keep the point clear and avoid overselling it.",
    sourceType: "pastedText",
    sourceMeta: {
      routingDecision: {
        ...routingDecision,
        alternatives: [
          { modeId: "mode-concise", modeName: "Concise updates", score: 0.72, verdict: "close", reason: "Similar brevity, but less public-facing." },
          { modeId: "mode-launch", modeName: "Launch copy", score: 0.84, verdict: modeId === "mode-launch" ? "selected" : "close", reason: "Matches product-facing explanation." }
        ]
      }
    },
    assignmentType: "auto",
    userContextNote: null,
    inferredContext: {
      useCase: "product",
      medium: "email",
      audience: "customer",
      purpose: "announce",
      formality: "neutral",
      emotionalRegister: "confident",
      format: "message",
      domain: "product",
      wordCount: 42
    },
    styleMetrics: {
      sentenceCount: 5,
      avgSentenceWords: 12.8,
      paragraphCount: 2,
      gunningFogIndex: 7.4,
      punctuation: { commaPerSentence: 0.6 },
      summary: ["Plain language", "Short paragraphs"]
    },
    writingSignature: {
      summaryPrompt: "Direct and grounded.",
      tonePrompt: "Confident but not promotional."
    },
    sourceStats: { charCount: 154, wordCount: 29, sentenceCount: 2 },
    evidenceLevel: "strong",
    weight: 1,
    included: true,
    createdAt: mockDate,
    updatedAt: mockDate
  };
}
