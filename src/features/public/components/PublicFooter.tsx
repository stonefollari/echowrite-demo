import type { AppState } from "../../../appTypes";
import { Wordmark } from "../../../components/brand";

export function PublicFooter({ state }: { state: AppState }) {
  return <footer className="border-t border-[#e5e7eb] bg-[#0b1f36] text-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-3 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"><div><Wordmark light /><p className="mt-2 text-sm text-[#cbd5e1]">Copyright 2026 EchoWrite. All rights reserved.</p></div><div className="flex flex-wrap gap-3 text-sm text-[#cbd5e1]"><button type="button" onClick={() => state.navigate("/about")}>About</button><button type="button" onClick={() => state.navigate("/privacy")}>Privacy</button><button type="button" onClick={() => state.navigate("/terms")}>Terms</button><a href="mailto:support@echowrite.app">Support</a></div></div></footer>;
}
