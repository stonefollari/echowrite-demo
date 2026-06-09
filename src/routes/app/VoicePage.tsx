import type { AppState } from "../../appTypes";
import { VoicePage as VoicePageContent } from "../../features/voice/components/VoicePage";

export function VoicePage({ state }: { state: AppState }) {
  return <VoicePageContent state={state} />;
}
