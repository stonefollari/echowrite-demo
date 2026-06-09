import { useMemo, useState } from "react";
import {
  voiceModeAudiences,
  voiceModeDomains,
  voiceModeEmotionalRegisters,
  voiceModeFormats,
  voiceModeFormalities,
  voiceModeInteractionTypes,
  voiceModeMediums,
  voiceModePurposes,
  voiceModeRelationships,
  voiceModeUseCases,
  voiceModeVisibilities
} from "../../../appConstants";
import type { AppState } from "../../../appTypes";
import { primaryButtonClass, secondaryButtonClass, tinyButtonClass } from "../../../classNames";
import { Button, FeedbackLine, Modal, Panel, Select, Surface, TextInputField, TextareaField, formatHistoryDate } from "../../../components/ui";
import type { ModeAlternative, SampleRoutingDecision, VoiceMode, VoiceModeContext, VoiceOnboardingPlan, VoiceSample } from "../../../types";
import { buildSampleRoutingSummary, formatContextValue, getAlternativeVerdictLabel, getAlternativeVerdictTone, isRecord } from "../../../lib/writingContext";
import { buildVoiceOnboardingPlanRequest } from "../api";

const ADD_VOICE_VALUE = "__add_voice__";
const SAMPLES_PER_PAGE = 5;

export function VoicePage({ state }: { state: AppState }) {
  const [voiceModal, setVoiceModal] = useState<null | "edit" | "create">(null);
  const [modeModal, setModeModal] = useState<null | "edit" | "create">(() => getInitialModeModal());
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isVoiceChooserOpen, setIsVoiceChooserOpen] = useState(false);
  const selectedVoice = state.voices.find((voice) => voice.id === state.selectedVoiceId) ?? null;
  const detail = state.voiceDetail;
  const availableModes = detail?.modes ?? selectedVoice?.modes ?? [];
  const hasOnlyBaselineMode = availableModes.length === 0 || (availableModes.length === 1 && availableModes[0]?.isDefault);
  const isAutoMode = state.selectedModeId === "auto";
  const selectedMode = detail?.modes.find((mode) => mode.id === state.selectedModeId) ?? detail?.modes.find((mode) => mode.isDefault) ?? detail?.modes[0] ?? null;
  const voiceLimitReached = state.voices.length >= state.planCapabilities.maxVoices;
  const modeLimitReached = availableModes.length >= state.planCapabilities.maxModesPerVoice;

  function handleVoiceSelect(value: string) {
    if (value === ADD_VOICE_VALUE) {
      setIsVoiceChooserOpen(false);
      setVoiceModal("create");
      return;
    }
    state.setSelectedVoiceId(value);
    state.setSelectedModeId("auto");
    setIsVoiceChooserOpen(false);
  }

  return (
    <>
      <section className="grid min-w-0 gap-4 overflow-visible lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <aside className="relative z-10 grid min-w-0 gap-2 self-start">
          <div className="grid min-w-0 gap-2">
            <div className="grid gap-2">
              <button
                className="flex w-full items-center justify-between rounded-[1rem] border border-[#bad7e4]/75 bg-white/38 px-4 py-3.5 text-left text-[1.05rem] font-semibold text-[#0f172a] shadow-[0_12px_34px_rgba(77,126,148,0.10)] backdrop-blur-xl transition hover:border-[#6eafc8] hover:bg-white/58"
                type="button"
                aria-expanded={isVoiceChooserOpen}
                onClick={() => setIsVoiceChooserOpen((current) => !current)}
              >
                <span className="min-w-0 truncate">{selectedVoice?.name ?? "Select voice"}</span>
                <svg aria-hidden="true" className={`size-4 shrink-0 text-[#64748b] transition ${isVoiceChooserOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 20 20">
                  <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </button>
              <div className={`relative z-20 grid transition-all duration-200 ${isVoiceChooserOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <div className="echo-glass-panel grid gap-2 rounded-[1rem] p-2">
                    {state.voices.map((voice) => (
                      <button
                        className={`voice-nav-item ${voice.id === selectedVoice?.id ? "is-active" : ""}`}
                        type="button"
                        key={voice.id}
                        onClick={() => handleVoiceSelect(voice.id)}
                      >
                        <span className="truncate text-sm font-semibold">{voice.name}</span>
                      </button>
                    ))}
                    <button className="voice-nav-item border-dashed disabled:cursor-not-allowed disabled:opacity-60" type="button" disabled={voiceLimitReached} onClick={() => handleVoiceSelect(ADD_VOICE_VALUE)}>
                      <span className="truncate text-sm font-semibold">+ Add Voice</span>
                      {voiceLimitReached ? <span className="text-xs text-[#64748b]">Free plan includes {state.planCapabilities.maxVoices} saved voice.</span> : null}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Panel title="Writing Modes">
            <div className="grid gap-2">
              <button
                className={`voice-nav-item voice-nav-item--auto ${isAutoMode ? "is-active" : ""}`}
                type="button"
                onClick={() => state.setSelectedModeId("auto")}
                disabled={!availableModes.length}
              >
                <span className="text-sm font-semibold">Auto-Select Mode</span>
                <span className="text-xs text-[#64748b]">Select the best-match mode based on sample automatically.</span>
              </button>

              <div className="grid min-w-0 gap-2">
                {availableModes.map((mode) => (
                  <button
                    className={`voice-nav-item ${mode.id === selectedMode?.id && !isAutoMode ? "is-active" : ""}`}
                    type="button"
                    key={mode.id}
                    onClick={() => state.setSelectedModeId(mode.id)}
                  >
                    <span className="text-sm font-semibold">{mode.name}</span>
                    {mode.readinessScore < 75 ? <span className="text-xs text-[#64748b]">{mode.readinessScore}% ready</span> : null}
                  </button>
                ))}
                <button className="voice-nav-item border-dashed disabled:cursor-not-allowed disabled:opacity-60" type="button" disabled={!state.selectedVoiceId || modeLimitReached} onClick={() => setModeModal("create")}>
                  <span className="text-sm font-semibold">+ Add Mode</span>
                </button>
              </div>
              {modeLimitReached ? <p className="text-xs leading-5 text-[#64748b]">This plan includes up to {state.planCapabilities.maxModesPerVoice} writing modes per voice.</p> : null}
              <button className={`${tinyButtonClass} ${hasOnlyBaselineMode ? "" : "hidden"}`} type="button" disabled={!state.selectedVoiceId} onClick={() => setIsOnboardingOpen(true)}>
                Guided onboarding
              </button>
            </div>
          </Panel>
        </aside>

        <VoicePageMain
          key={`${state.selectedVoiceId}:${state.selectedModeId}`}
          state={state}
          selectedMode={selectedMode}
          detail={detail}
          isAutoMode={isAutoMode}
          onEditMode={() => setModeModal("edit")}
        />
      </section>

      <Modal isOpen={voiceModal === "edit"} title="Edit voice" onClose={() => setVoiceModal(null)}>
        <VoiceEditor state={state} onSaved={() => setVoiceModal(null)} />
      </Modal>
      <Modal isOpen={voiceModal === "create"} title="Add voice" onClose={() => setVoiceModal(null)}>
        <VoiceCreator state={state} onCreated={() => setVoiceModal(null)} />
      </Modal>
      <Modal isOpen={modeModal === "edit"} title="Edit writing mode" onClose={() => setModeModal(null)}>
        <ModeEditor state={state} selectedMode={selectedMode} onSaved={() => setModeModal(null)} />
      </Modal>
      <Modal isOpen={modeModal === "create"} title="Add writing mode" onClose={() => setModeModal(null)}>
        <ModeCreator state={state} onCreated={() => setModeModal(null)} />
      </Modal>
      <Modal isOpen={isOnboardingOpen} title="Voice onboarding" onClose={() => setIsOnboardingOpen(false)}>
        <OnboardingStepper state={state} onClose={() => setIsOnboardingOpen(false)} />
      </Modal>
    </>
  );
}

function getInitialModeModal(): null | "edit" | "create" {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("mock") === "voice-mode-modal" ? "create" : null;
}

function VoicePageMain({
  state,
  selectedMode,
  detail,
  isAutoMode,
  onEditMode
}: {
  state: AppState;
  selectedMode: VoiceMode | null;
  detail: AppState["voiceDetail"];
  isAutoMode: boolean;
  onEditMode: () => void;
}) {
  const [showModeDetails, setShowModeDetails] = useState(false);
  const [samplePage, setSamplePage] = useState(1);
  const [expandedSampleIds, setExpandedSampleIds] = useState<string[]>([]);
  const selectedModeForTraining = isAutoMode ? null : selectedMode;
  const modeSamples = useMemo(() => (
    detail?.samples.filter((sample) => {
      if (isAutoMode) return true;
      return sample.modeId === selectedMode?.id;
    }) ?? []
  ), [detail?.samples, isAutoMode, selectedMode?.id]);
  const groupedSuggestions = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const sample of modeSamples) {
      const routingDecision = getSampleRoutingDecision(sample);
      if (!routingDecision?.shouldCreateNewMode || !routingDecision.suggestedMode?.name) continue;
      const key = routingDecision.suggestedMode.name.trim().toLowerCase();
      const current = counts.get(key);
      counts.set(key, {
        name: routingDecision.suggestedMode.name,
        count: (current?.count ?? 0) + 1
      });
    }
    return Array.from(counts.values()).sort((a, b) => b.count - a.count).slice(0, 3);
  }, [modeSamples]);
  const totalSamplePages = Math.max(1, Math.ceil(modeSamples.length / SAMPLES_PER_PAGE));
  const currentSamplePage = Math.min(samplePage, totalSamplePages);
  const paginatedSamples = modeSamples.slice((currentSamplePage - 1) * SAMPLES_PER_PAGE, currentSamplePage * SAMPLES_PER_PAGE);

  function toggleSample(sampleId: string) {
    setExpandedSampleIds((current) => (
      current.includes(sampleId)
        ? current.filter((id) => id !== sampleId)
        : [...current, sampleId]
    ));
  }

  return (
    <div className="grid min-w-0 gap-4">
      <Panel title={isAutoMode ? "Teach Modes" : `Teach Mode ${selectedMode?.name ? `"${selectedMode.name}"` : ""}`.trim()} eyebrow="samples">
        {!isAutoMode && selectedMode ? (
          <div className="mb-4 border-b border-[#bad7e4]/55 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0f172a]">{selectedMode.name}</p>
                <p className="mt-1 text-sm leading-6 text-[#64748b]">
                  {selectedMode.description || buildModeSummary(selectedMode.context)}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button kind="tiny" type="button" onClick={() => setShowModeDetails((value) => !value)}>
                  {showModeDetails ? "Hide details" : "Details"}
                </Button>
                <Button kind="tiny" type="button" onClick={onEditMode}>Edit</Button>
              </div>
            </div>
            <div className={`grid transition-all duration-200 ${showModeDetails ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <div className="mb-3 echo-soft-panel p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0f172a]">Readiness</p>
                    <span className="text-sm font-semibold text-[#1e3a5f]">{selectedMode.readinessScore}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/44">
                    <div className="h-full rounded-full bg-[#1e3a5f]" style={{ width: `${Math.max(6, selectedMode.readinessScore)}%` }} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#64748b]">{selectedMode.readinessSummary}</p>
                  {selectedMode.readinessScore < 75 && selectedMode.recommendedSampleTypes.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {dedupeStrings(selectedMode.recommendedSampleTypes).slice(0, 3).map((item) => (
                        <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4" key={`recommended:${item}`}>
                          Try adding {formatSuggestedSample(item)}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {formatModeContextChips(selectedMode.context).map((chip) => (
                    <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4" key={`mode-context:${chip}`}>
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <VoiceSampleTrainer state={state} selectedModeId={selectedModeForTraining?.id ?? null} />
        <FeedbackLine error={state.error} />
      </Panel>

      <Panel title="Samples" eyebrow={isAutoMode ? "all modes" : "current mode"}>
        {groupedSuggestions.length ? (
          <div className="mb-4 echo-soft-panel p-3">
            <p className="text-sm font-semibold text-[#0f172a]">Suggested new modes</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {groupedSuggestions.map((suggestion) => (
                <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4" key={suggestion.name}>
                  {suggestion.count} sample{suggestion.count === 1 ? "" : "s"} suggest {suggestion.name}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        {modeSamples.length === 0 ? (
          <p className="text-sm leading-6 text-[#64748b]">No samples yet.</p>
        ) : (
          <div className="grid gap-3">
            {paginatedSamples.map((sample) => {
              const isExpanded = expandedSampleIds.includes(sample.id);
              const sampleChips = getSampleChips(sample);
              const routingDecision = getSampleRoutingDecision(sample);
              const routingSummary = buildSampleRoutingSummary(sample, routingDecision, detail?.modes ?? []);
              return (
                <article className="echo-soft-panel min-w-0 overflow-hidden cursor-pointer transition hover:border-[#6eafc8] hover:bg-white/44" key={sample.id} onClick={() => toggleSample(sample.id)}>
                  <div className="flex min-w-0 items-start justify-between gap-2 p-3 sm:gap-3 sm:p-4">
                    <div className="min-w-0 flex-1 text-left">
                      <p className="truncate text-sm font-semibold text-[#0f172a]">{sample.title || "Voice sample"}</p>
                      <p className="mt-1 text-sm text-[#64748b]">{formatHistoryDate(sample.createdAt)}</p>
                      {routingDecision?.shouldCreateNewMode && routingDecision.suggestedMode ? (
                        <div className="mt-2">
                          <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4 text-[#0f172a]">
                            Split suggestion: {routingDecision.suggestedMode.name}
                          </span>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <button className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]" type="button">
                        {isExpanded ? "Hide" : "View"}
                      </button>
                    </div>
                  </div>
                  <div className={`grid transition-all duration-200 ${isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className={`overflow-hidden border-t border-[#bad7e4]/55 px-3 sm:px-4 ${isExpanded ? 'py-3 sm:py-4' : 'py-0'}`}>
                      <p className="text-sm leading-6 text-[#475569]">{sample.summary || "Distilled training sample."}</p>
                      {sampleChips.length ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {sampleChips.map((chip) => (
                            <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4" key={`sample:${sample.id}:${chip}`}>
                              {chip}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {routingSummary ? (
                        <div className="mt-4 echo-soft-panel p-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#0f172a]">{routingSummary.title}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${routingSummary.toneClass}`}>
                              {routingSummary.badge}
                            </span>
                          </div>
                          <p className="mt-1 text-sm leading-6 text-[#64748b]">{routingSummary.body}</p>
                          {routingSummary.contextChips.length ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {dedupeStrings(routingSummary.contextChips).map((chip) => (
                                <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4" key={`routing:${sample.id}:${chip}`}>
                                  {chip}
                                </span>
                              ))}
                            </div>
                          ) : null}
                          {state.developerModeEnabled && routingDecision?.alternatives?.length ? (
                            <details className="mt-3" onClick={(e) => e.stopPropagation()}>
                              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">Why not this mode?</summary>
                              <div className="mt-3 grid gap-2">
                                {routingDecision.alternatives.map((alternative) => (
                                  <AlternativeRow alternative={alternative} key={`${sample.id}:${alternative.modeId}`} />
                                ))}
                              </div>
                            </details>
                          ) : null}
                        </div>
                      ) : null}
                      {routingDecision?.shouldCreateNewMode && routingDecision.suggestedMode ? (
                        <div className="mt-4 echo-soft-panel p-3">
                          <p className="text-sm font-semibold text-[#0f172a]">Suggested new mode: {routingDecision.suggestedMode.name}</p>
                          <p className="mt-1 text-sm leading-6 text-[#64748b]">{routingDecision.reason}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {formatModeContextChips(routingDecision.suggestedMode.context).map((chip) => (
                              <span className="echo-chip max-w-full whitespace-normal px-2.5 py-1 text-xs font-semibold leading-4" key={`suggested:${sample.id}:${chip}`}>
                                {chip}
                              </span>
                            ))}
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button kind="tiny" type="button" onClick={() => void state.splitVoiceSampleIntoNewMode(sample.id)}>Split into new Writing Mode</Button>
                          </div>
                        </div>
                      ) : null}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button kind="tiny" type="button" onClick={() => void state.deleteVoiceSample(sample.id)}>Remove Sample</Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {totalSamplePages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-sm text-[#64748b]">Page {currentSamplePage} of {totalSamplePages}</p>
                <div className="flex gap-2">
                  <Button kind="tiny" type="button" onClick={() => setSamplePage((page) => Math.max(1, page - 1))} disabled={currentSamplePage === 1}>Previous</Button>
                  <Button kind="tiny" type="button" onClick={() => setSamplePage((page) => Math.min(totalSamplePages, page + 1))} disabled={currentSamplePage === totalSamplePages}>Next</Button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </Panel>
    </div>
  );
}

function formatSuggestedSample(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return value;
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function dedupeStrings(values: string[]) {
  return Array.from(new Set(values.filter((value) => value.trim().length > 0)));
}

function ModeEditor({ state, selectedMode, onSaved }: { state: AppState; selectedMode: VoiceMode | null; onSaved?: () => void }) {
  const [name, setName] = useState(selectedMode?.name ?? "");
  const [description, setDescription] = useState(selectedMode?.description ?? "");
  const [seedPurpose, setSeedPurpose] = useState(selectedMode?.seedPurpose ?? "");
  const [seedInstruction, setSeedInstruction] = useState(selectedMode?.seedInstruction ?? "");
  const [seedContext, setSeedContext] = useState<VoiceModeContext>(selectedMode?.seedContext ?? {});
  const [context, setContext] = useState<VoiceModeContext>(selectedMode?.context ?? {});
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteConfirmationName, setDeleteConfirmationName] = useState("");

  if (!selectedMode) return <p className="text-sm text-[#64748b]">Select a writing mode to edit it.</p>;
  const selectedModeId = selectedMode.id;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await state.updateVoiceMode(selectedModeId, {
      name: name.trim(),
      description: description.trim() || null,
      seedPurpose: seedPurpose.trim() || null,
      seedInstruction: seedInstruction.trim() || null,
      seedContext,
      context
    });
    onSaved?.();
  }

  async function confirmDelete() {
    await state.deleteVoiceMode(selectedModeId);
    onSaved?.();
  }

  return (
    <form className="grid gap-3" onSubmit={(event) => void submit(event)}>
      <TextInputField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <TextInputField label="Summary" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional summary for this mode" />
      <TextInputField label="Purpose" value={seedPurpose} onChange={(event) => setSeedPurpose(event.target.value)} placeholder="What is this writing mode for?" />
      <TextareaField label="Seed instruction" value={seedInstruction} onChange={(event) => setSeedInstruction(event.target.value)} textareaClassName="min-h-28" placeholder="Optional guidance to seed this mode before it has enough samples." />
      <Surface className="p-3">
        <details>
          <summary className="cursor-pointer list-none text-sm font-semibold text-[#0f172a]">Seed guidance</summary>
          <div className="grid gap-3 pt-3 sm:grid-cols-2">
            <ContextSelect label="Type of writing" value={seedContext.useCase ?? "general"} options={voiceModeUseCases} onChange={(value) => setSeedContext((current) => ({ ...current, useCase: value }))} />
            <ContextSelect label="Where it appears" value={seedContext.medium ?? "text"} options={voiceModeMediums} onChange={(value) => setSeedContext((current) => ({ ...current, medium: value }))} />
            <ContextSelect label="Format" value={seedContext.format ?? "general"} options={voiceModeFormats} onChange={(value) => setSeedContext((current) => ({ ...current, format: value }))} />
            <ContextSelect label="Who it is for" value={seedContext.audience ?? "unknown"} options={voiceModeAudiences} onChange={(value) => setSeedContext((current) => ({ ...current, audience: value }))} />
            <ContextSelect label="What it is trying to do" value={seedContext.purpose ?? "inform"} options={voiceModePurposes} onChange={(value) => setSeedContext((current) => ({ ...current, purpose: value }))} />
            <ContextSelect label="Relationship" value={seedContext.relationship ?? "unknown"} options={voiceModeRelationships} onChange={(value) => setSeedContext((current) => ({ ...current, relationship: value }))} />
            <ContextSelect label="Tone" value={seedContext.formality ?? "unknown"} options={voiceModeFormalities} onChange={(value) => setSeedContext((current) => ({ ...current, formality: value }))} />
          </div>
        </details>
      </Surface>
      <Surface className="p-3">
        <details>
          <summary className="cursor-pointer list-none text-sm font-semibold text-[#0f172a]">Mode context</summary>
          <div className="grid gap-3 pt-3 sm:grid-cols-2">
            <ContextSelect label="Type of writing" value={context.useCase ?? "general"} options={voiceModeUseCases} onChange={(value) => setContext((current) => ({ ...current, useCase: value }))} />
            <ContextSelect label="Where it appears" value={context.medium ?? "text"} options={voiceModeMediums} onChange={(value) => setContext((current) => ({ ...current, medium: value }))} />
            <ContextSelect label="Format" value={context.format ?? "general"} options={voiceModeFormats} onChange={(value) => setContext((current) => ({ ...current, format: value }))} />
            <ContextSelect label="Domain" value={context.domain ?? "general"} options={voiceModeDomains} onChange={(value) => setContext((current) => ({ ...current, domain: value }))} />
            <ContextSelect label="Who it is for" value={context.audience ?? "unknown"} options={voiceModeAudiences} onChange={(value) => setContext((current) => ({ ...current, audience: value }))} />
            <ContextSelect label="What it is trying to do" value={context.purpose ?? "inform"} options={voiceModePurposes} onChange={(value) => setContext((current) => ({ ...current, purpose: value }))} />
            <ContextSelect label="Overall tone" value={context.formality ?? "unknown"} options={voiceModeFormalities} onChange={(value) => setContext((current) => ({ ...current, formality: value }))} />
            <ContextSelect label="Relationship" value={context.relationship ?? "unknown"} options={voiceModeRelationships} onChange={(value) => setContext((current) => ({ ...current, relationship: value }))} />
            <ContextSelect label="Emotional feel" value={context.emotionalRegister ?? "unknown"} options={voiceModeEmotionalRegisters} onChange={(value) => setContext((current) => ({ ...current, emotionalRegister: value }))} />
            <ContextSelect label="Interaction type" value={context.interactionType ?? "oneToOne"} options={voiceModeInteractionTypes} onChange={(value) => setContext((current) => ({ ...current, interactionType: value }))} />
            <ContextSelect label="Visibility" value={context.visibility ?? "private"} options={voiceModeVisibilities} onChange={(value) => setContext((current) => ({ ...current, visibility: value }))} />
          </div>
        </details>
      </Surface>
      <p className="text-sm leading-6 text-[#475569]">{buildModeSummary(context)}</p>
      <div className="flex flex-wrap justify-between gap-2">
        
        {!selectedMode.isDefault ? (
          <>
            <button
              className="cursor-pointer rounded-full border border-[#fecaca]/90 bg-white/36 px-4 py-2.5 text-sm font-semibold text-[#b91c1c] backdrop-blur-xl transition hover:bg-[#fff1f2]"
              type="button"
              onClick={() => setIsDeleteConfirmOpen((value) => !value)}
            >
              Delete
            </button>
          </>
        ) : null}
        <button className={secondaryButtonClass} type="submit" disabled={!name.trim()}>Save</button>
      </div>
      {!selectedMode.isDefault ? (
        <div className={`grid transition-all duration-200 ${isDeleteConfirmOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <div className="overflow-hidden">
            <div className="rounded-[1rem] border border-[#fecaca]/90 bg-[#fff7f7]/62 p-3 backdrop-blur-xl">
              <p className="text-sm font-semibold text-[#991b1b]">Delete writing mode</p>
              <p className="mt-2 text-sm leading-6 text-[#7f1d1d]">
                This removes the mode and reassigns its samples to General. Type <strong>{selectedMode.name}</strong> to confirm.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <input
                  className="w-full rounded-[1rem] border border-[#fca5a5] bg-white/58 px-3 py-2.5 text-sm text-[#0f172a] outline-none backdrop-blur-xl transition focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/15"
                  value={deleteConfirmationName}
                  onChange={(event) => setDeleteConfirmationName(event.target.value)}
                  placeholder={selectedMode.name}
                />
                <button
                  className="cursor-pointer rounded-md bg-[#dc2626] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:bg-[#fca5a5]"
                  type="button"
                  disabled={deleteConfirmationName.trim() !== selectedMode.name}
                  onClick={() => void confirmDelete()}
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
}

function ContextSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) {
  return <Select label={label} value={value} options={options} onChange={onChange} formatOptionLabel={formatContextValue} />;
}

function VoiceEditor({ state, onSaved }: { state: AppState; onSaved?: () => void }) {
  const selectedVoice = state.voices.find((voice) => voice.id === state.selectedVoiceId);
  const [name, setName] = useState(selectedVoice?.name ?? "");
  const [description, setDescription] = useState(selectedVoice?.description ?? "");

  if (!selectedVoice) return <Surface className="p-3"><p className="text-sm text-[#64748b]">Create or select a voice to manage it.</p></Surface>;
  const selectedVoiceId = selectedVoice.id;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await state.updateVoice(selectedVoiceId, { name: name.trim(), description: description.trim() || null });
    onSaved?.();
  }

  return (
    <form className="grid gap-3" key={selectedVoiceId} onSubmit={(event) => void submit(event)}>
      <TextInputField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <TextInputField label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional context for this voice" />
      <div className="flex flex-wrap gap-2">
        <button className={secondaryButtonClass} type="submit" disabled={!name.trim()}>Save voice</button>
        <button className={tinyButtonClass} type="button" disabled={selectedVoice.isDefault} onClick={() => void state.updateVoice(selectedVoiceId, { status: "archived" })}>Archive</button>
      </div>
    </form>
  );
}

function VoiceCreator({ state, onCreated }: { state: AppState; onCreated?: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await state.createVoice({ name, description });
    setName("");
    setDescription("");
    onCreated?.();
  }

  return (
    <form className="grid gap-3" onSubmit={(event) => void submit(event)}>
      <TextInputField label="Name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Founder voice" />
      <TextInputField label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional, e.g. casual product founder writing" />
      <button className={secondaryButtonClass} type="submit" disabled={!name.trim()}>Create voice</button>
    </form>
  );
}

function ModeCreator({ state, onCreated }: { state: AppState; onCreated?: () => void }) {
  const [creationMode, setCreationMode] = useState<"direct" | "guided">("direct");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [seedPurpose, setSeedPurpose] = useState("");
  const [seedInstruction, setSeedInstruction] = useState("");
  const [seedContext, setSeedContext] = useState<VoiceModeContext>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await state.createVoiceMode({
      name,
      description,
      seedPurpose,
      seedInstruction,
      seedContext
    });
    setName("");
    setDescription("");
    setSeedPurpose("");
    setSeedInstruction("");
    setSeedContext({});
    onCreated?.();
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3">
        <div className="flex items-center gap-3">
          <button
            className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-semibold transition ${creationMode === "direct" ? "border-[#173447] bg-[#173447] text-white" : "border-[#bad7e4]/80 bg-white/36 text-[#0f172a] backdrop-blur-xl hover:border-[#6eafc8] hover:bg-white/58"}`}
            type="button"
            onClick={() => setCreationMode("direct")}
          >
            <PenLineIcon />
            <span>Create Manually</span>
          </button>
          <span className="shrink-0 text-xs tracking-[0.14em] text-[#94a3b8]">or</span>
          <button
            className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-semibold transition ${creationMode === "guided" ? "border-[#173447] bg-[#173447] text-white" : "border-[#bad7e4]/80 bg-white/36 text-[#0f172a] backdrop-blur-xl hover:border-[#6eafc8] hover:bg-white/58"}`}
            type="button"
            onClick={() => setCreationMode("guided")}
          >
            <SparkWandIcon />
            <span>Guided Setup</span>
          </button>
        </div>
        <p className="text-sm leading-6 text-[#64748b]">
          {creationMode === "direct"
            ? "Create a mode yourself with a name, purpose, and seed guidance."
            : "Let EchoWrite suggest useful writing modes and sample types based on what you want to train."}
        </p>
      </div>

      {creationMode === "guided" ? (
        <OnboardingStepper state={state} onClose={() => {
          setCreationMode("direct");
          onCreated?.();
        }} />
      ) : (
        <form className="grid gap-3" onSubmit={(event) => void submit(event)}>
          <TextInputField label="Name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Client emails" />
          <TextInputField label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional summary for this mode" />
          <TextInputField label="Purpose" value={seedPurpose} onChange={(event) => setSeedPurpose(event.target.value)} placeholder="What is this writing mode for?" />
          <TextareaField label="Seed instruction" value={seedInstruction} onChange={(event) => setSeedInstruction(event.target.value)} textareaClassName="min-h-28" placeholder="Optional guidance to seed this mode before enough samples exist." />
          <Surface className="p-3">
            <details open>
              <summary className="cursor-pointer list-none text-sm font-semibold text-[#0f172a]">Seed guidance</summary>
              <div className="grid gap-3 pt-3 sm:grid-cols-2">
                <ContextSelect label="Type of writing" value={seedContext.useCase ?? "general"} options={voiceModeUseCases} onChange={(value) => setSeedContext((current) => ({ ...current, useCase: value }))} />
                <ContextSelect label="Where it appears" value={seedContext.medium ?? "text"} options={voiceModeMediums} onChange={(value) => setSeedContext((current) => ({ ...current, medium: value }))} />
                <ContextSelect label="Format" value={seedContext.format ?? "general"} options={voiceModeFormats} onChange={(value) => setSeedContext((current) => ({ ...current, format: value }))} />
                <ContextSelect label="Who it is for" value={seedContext.audience ?? "unknown"} options={voiceModeAudiences} onChange={(value) => setSeedContext((current) => ({ ...current, audience: value }))} />
                <ContextSelect label="What it is trying to do" value={seedContext.purpose ?? "inform"} options={voiceModePurposes} onChange={(value) => setSeedContext((current) => ({ ...current, purpose: value }))} />
                <ContextSelect label="Relationship" value={seedContext.relationship ?? "unknown"} options={voiceModeRelationships} onChange={(value) => setSeedContext((current) => ({ ...current, relationship: value }))} />
                <ContextSelect label="Tone" value={seedContext.formality ?? "unknown"} options={voiceModeFormalities} onChange={(value) => setSeedContext((current) => ({ ...current, formality: value }))} />
              </div>
            </details>
          </Surface>
          <button className={secondaryButtonClass} type="submit" disabled={!state.selectedVoiceId || !name.trim()}>Create mode</button>
        </form>
      )}
    </div>
  );
}

function VoiceSampleTrainer({
  state,
  selectedModeId
}: {
  state: AppState;
  selectedModeId: string | null;
}) {
  const [rawText, setRawText] = useState("");
  const [contextNote, setContextNote] = useState("");

  async function submitSample(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await state.saveVoiceSample({ rawText, userContextNote: contextNote, modeId: selectedModeId });
    setRawText("");
    setContextNote("");
  }

  return (
    <form className="grid gap-3" onSubmit={(event) => void submitSample(event)}>
      <TextareaField
        label={(
          <span className="flex items-baseline justify-between gap-3">
            <span>Writing sample</span>
            <span className="text-xs font-medium text-[#64748b]">
              {rawText.length.toLocaleString()}/{state.planCapabilities.maxSampleChars.toLocaleString()}
            </span>
          </span>
        )}
        value={rawText}
        onChange={(event) => setRawText(event.target.value)}
        textareaClassName="min-h-36"
        placeholder="Paste something you actually wrote."
        required
      />
      <TextInputField
        label="Context note"
        value={contextNote}
        onChange={(event) => setContextNote(event.target.value)}
        placeholder="Optional, e.g. casual product update to existing users"
      />
      <div className="flex justify-end">
        <button className={primaryButtonClass} type="submit" disabled={!state.selectedVoiceId || rawText.trim().length === 0 || rawText.trim().length > state.planCapabilities.maxSampleChars || state.isSavingVoiceSample}>
          {state.isSavingVoiceSample && state.savingVoiceSampleStage ? getSampleProcessingLabel(state.savingVoiceSampleStage) : "Add Sample"}
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        {state.isSavingVoiceSample && state.savingVoiceSampleStage ? (
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1e3a5f]">
            <span className="inline-flex size-2.5 animate-pulse rounded-full bg-[#1e3a5f]" />
            <span>{getSampleProcessingLabel(state.savingVoiceSampleStage)}</span>
          </div>
        ) : null}
      </div>
    </form>
  );
}

function PenLineIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M12 20H21" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="M16.5 3.5A2.12 2.12 0 1 1 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function SparkWandIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path d="M6 19L19 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="M5 5L6.5 8.5L10 10L6.5 11.5L5 15L3.5 11.5L0 10L3.5 8.5L5 5Z" transform="translate(5 0)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      <path d="M15 14L15.8 15.8L17.6 16.6L15.8 17.4L15 19.2L14.2 17.4L12.4 16.6L14.2 15.8L15 14Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function OnboardingStepper({ state, onClose }: { state: AppState; onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("");
  const [sampleTypes, setSampleTypes] = useState("");
  const [preferredContexts, setPreferredContexts] = useState("");
  const [plan, setPlan] = useState<VoiceOnboardingPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function buildPlan() {
    if (!state.selectedVoiceId || !goal.trim()) return;
    setIsLoading(true);
    setLocalError(null);
    try {
      const { response, body } = await buildVoiceOnboardingPlanRequest(state.selectedVoiceId, {
        goal: goal.trim(),
        sampleTypes: splitCommaList(sampleTypes),
        preferredContexts: splitCommaList(preferredContexts)
      });
      if (!response.ok || !body.plan) throw new Error(body.error ?? "Could not build onboarding plan");
      setPlan(body.plan);
      setStep(2);
    } catch (caught) {
      setLocalError(caught instanceof Error ? caught.message : "Could not build onboarding plan");
    } finally {
      setIsLoading(false);
    }
  }

  async function createSuggestedModes() {
    if (!plan) return;
    const existingNames = new Set((state.voiceDetail?.modes ?? []).map((mode) => mode.name.trim().toLowerCase()));
    for (const mode of plan.suggestedModes) {
      if (existingNames.has(mode.name.trim().toLowerCase())) continue;
      await state.createVoiceMode({
        name: mode.name,
        description: mode.description,
        seedPurpose: mode.seedPurpose,
        seedInstruction: mode.seedInstruction,
        seedContext: mode.seedContext
      });
    }
    onClose();
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">
        <span className={step === 1 ? "text-[#1e3a5f]" : ""}>1. Goal</span>
        <span>/</span>
        <span className={step === 2 ? "text-[#1e3a5f]" : ""}>2. Suggested modes</span>
      </div>

      {step === 1 ? (
        <div className="grid gap-3">
          <TextareaField label="What kinds of writing do you want to rewrite?" value={goal} onChange={(event) => setGoal(event.target.value)} textareaClassName="min-h-32" placeholder="Example: internal product docs, client emails, and short product updates." />
          <TextInputField label="Useful sample types" value={sampleTypes} onChange={(event) => setSampleTypes(event.target.value)} placeholder="Comma-separated, e.g. internal email, support reply, product doc" />
          <TextInputField label="Preferred contexts" value={preferredContexts} onChange={(event) => setPreferredContexts(event.target.value)} placeholder="Comma-separated, e.g. internal, client-facing, technical" />
          <div className="flex flex-wrap justify-end gap-2">
            <Button kind="secondary" type="button" onClick={onClose}>Close</Button>
            <Button kind="primary" type="button" disabled={!goal.trim() || isLoading} onClick={() => void buildPlan()}>
              {isLoading ? "Building..." : "Build guided setup"}
            </Button>
          </div>
          {localError ? <p className="text-sm leading-6 text-[#64748b]">{localError}</p> : null}
        </div>
      ) : null}

      {step === 2 && plan ? (
        <div className="grid gap-4">
          <Surface className="p-3">
            <p className="text-sm font-semibold text-[#0f172a]">Plan summary</p>
            <p className="mt-2 text-sm leading-6 text-[#64748b]">{plan.summary}</p>
          </Surface>
          <div className="grid gap-3">
            {plan.suggestedModes.map((mode, index) => (
              <Surface className="p-3" key={`${mode.name}:${index}`}>
                <p className="text-sm font-semibold text-[#0f172a]">{mode.name}</p>
                <p className="mt-1 text-sm leading-6 text-[#64748b]">{mode.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {formatModeContextChips(mode.seedContext).map((chip) => (
                    <span className="echo-chip px-2.5 py-1 text-xs font-semibold" key={`${mode.name}:${chip}`}>
                      {chip}
                    </span>
                  ))}
                </div>
              </Surface>
            ))}
          </div>
          {plan.nextSamples.length ? (
            <Surface className="p-3">
              <p className="text-sm font-semibold text-[#0f172a]">Best next samples</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {dedupeStrings(plan.nextSamples).map((item) => (
                  <span className="echo-chip px-2.5 py-1 text-xs font-semibold" key={`next-sample:${item}`}>
                    {item}
                  </span>
                ))}
              </div>
            </Surface>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2">
            <Button kind="secondary" type="button" onClick={() => setStep(1)}>Back</Button>
            <Button kind="primary" type="button" onClick={() => void createSuggestedModes()}>Create suggested modes</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function buildModeSummary(context: VoiceModeContext) {
  const parts = [
    context.useCase ? `Used for ${formatContextValue(context.useCase).toLowerCase()}` : null,
    context.audience ? `for ${formatContextValue(context.audience).toLowerCase()} readers` : null,
    context.purpose ? `to ${formatContextValue(context.purpose).toLowerCase()}` : null,
    context.format ? `${formatContextValue(context.format).toLowerCase()} format` : null,
    context.domain ? `${formatContextValue(context.domain).toLowerCase()} domain` : null,
    context.formality && context.formality !== "unknown" ? `with a ${formatContextValue(context.formality).toLowerCase()} tone` : null,
    context.relationship && context.relationship !== "unknown" ? `from a ${formatContextValue(context.relationship).toLowerCase()} relationship` : null,
    context.emotionalRegister && context.emotionalRegister !== "unknown" ? `and a ${formatContextValue(context.emotionalRegister).toLowerCase()} feel` : null,
    context.interactionType ? `${formatContextValue(context.interactionType).toLowerCase()} interaction` : null,
    context.visibility ? `${formatContextValue(context.visibility).toLowerCase()} visibility` : null
  ].filter(Boolean);
  if (parts.length === 0) return "This mode still needs context.";
  const sentence = parts.join(" ");
  return sentence.endsWith(".") ? sentence : `${sentence}.`;
}

function formatModeContextChips(context: VoiceModeContext) {
  const values = [
    context.useCase,
    context.medium,
    context.audience,
    context.purpose,
    context.format,
    context.domain,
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
  return dedupeStrings(chips);
}

function getSampleChips(sample: VoiceSample) {
  const chips = new Set<string>();
  const inferred = isRecord(sample.inferredContext) ? sample.inferredContext : null;
  const profile = isRecord(sample.styleMetrics) ? sample.styleMetrics : null;
  const punctuation = profile && isRecord(profile.punctuation) ? profile.punctuation : null;

  const contextKeys = ["useCase", "medium", "audience", "purpose", "formality", "relationship", "emotionalRegister", "format", "domain", "interactionType", "visibility"] as const;
  for (const key of contextKeys) {
    const value = inferred?.[key];
    if (typeof value === "string" && value && value !== "unknown") {
      chips.add(formatContextValue(value));
    }
  }

  const summary = Array.isArray(profile?.summary)
    ? profile.summary.find((value): value is string => typeof value === "string")
    : null;
  if (summary) chips.add(summary);

  const gunningFog = typeof profile?.gunningFogIndex === "number" ? profile.gunningFogIndex : null;
  if (gunningFog !== null) chips.add(`Fog ${gunningFog.toFixed(1)}`);

  const avgSentenceWords = typeof profile?.avgSentenceWords === "number" ? profile.avgSentenceWords : null;
  if (avgSentenceWords !== null) chips.add(`${avgSentenceWords.toFixed(1)} words/sentence`);

  const paragraphCount = typeof profile?.paragraphCount === "number" ? profile.paragraphCount : null;
  if (paragraphCount !== null) chips.add(`${paragraphCount} paragraph${paragraphCount === 1 ? "" : "s"}`);

  const commaRate = typeof punctuation?.commaPerSentence === "number" ? punctuation.commaPerSentence : null;
  if (commaRate !== null && commaRate > 0) chips.add(`${commaRate.toFixed(1)} commas/sentence`);

  if (sample.evidenceLevel) chips.add(`${formatContextValue(sample.evidenceLevel)} evidence`);

  return Array.from(chips).slice(0, 8);
}

function getSampleRoutingDecision(sample: VoiceSample): SampleRoutingDecision | null {
  const routingQualities: SampleRoutingDecision["matchQuality"][] = ["strong", "okay", "weak", "none"];
  const sourceMeta = isRecord(sample.sourceMeta) ? sample.sourceMeta : null;
  const routing = sourceMeta && isRecord(sourceMeta.routingDecision) ? sourceMeta.routingDecision : null;
  const suggestedModeValue = routing && isRecord(routing.suggestedMode) ? routing.suggestedMode : null;
  const matchQuality = routing && typeof routing.matchQuality === "string" ? routing.matchQuality : null;
  if (!routing || !matchQuality || !routingQualities.includes(matchQuality as SampleRoutingDecision["matchQuality"])) {
    return null;
  }

  return {
    selectedModeId: typeof routing.selectedModeId === "string" ? routing.selectedModeId : null,
    matchQuality: matchQuality as SampleRoutingDecision["matchQuality"],
    shouldCreateNewMode: routing.shouldCreateNewMode === true,
    reason: typeof routing.reason === "string" ? routing.reason : "Sample routed automatically.",
    alternatives: Array.isArray(routing.alternatives)
      ? routing.alternatives.flatMap((value) => {
          if (!isRecord(value)) return [];
          if (
            typeof value.modeId !== "string"
            || typeof value.modeName !== "string"
            || typeof value.score !== "number"
            || typeof value.reason !== "string"
          ) {
            return [];
          }
          const verdict = value.verdict;
          if (verdict !== "selected" && verdict !== "close" && verdict !== "rejected" && verdict !== "fallback") {
            return [];
          }
          return [{
            modeId: value.modeId,
            modeName: value.modeName,
            score: value.score,
            verdict,
            reason: value.reason
          }];
        })
      : [],
    suggestedMode: suggestedModeValue && typeof suggestedModeValue.name === "string"
      ? {
          name: suggestedModeValue.name,
          summary: typeof suggestedModeValue.summary === "string" ? suggestedModeValue.summary : "",
          context: isRecord(suggestedModeValue.context) ? suggestedModeValue.context as VoiceModeContext : {}
        }
      : null,
    inferredContext: isRecord(sample.inferredContext) ? sample.inferredContext as VoiceModeContext : {}
  };
}

function getSampleProcessingLabel(stage: "processing" | "context" | "style" | "updating") {
  switch (stage) {
    case "processing":
      return "Processing sample";
    case "context":
      return "Extracting context";
    case "style":
      return "Extracting style";
    case "updating":
      return "Updating writing mode";
    default:
      return "Processing sample";
  }
}

function splitCommaList(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function AlternativeRow({ alternative }: { alternative: ModeAlternative }) {
  return (
    <div className="echo-soft-panel p-3">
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
