import { isPortfolioDemo, liveAppUrl } from "../lib/demoEnv";

export function DemoBanner() {
  if (!isPortfolioDemo) return null;

  return (
    <div className="relative z-50 border-b border-[#bad7e4]/55 bg-[#173447] px-3 py-2 text-center text-xs font-semibold text-[#e8f8ff] sm:text-sm">
      <span>Portfolio demo using mock data.</span>
      {liveAppUrl ? (
        <a className="ml-3 underline decoration-[#bad7e4]/80 underline-offset-4 transition hover:text-white" href={liveAppUrl} rel="noreferrer" target="_blank">
          Open live app
        </a>
      ) : null}
    </div>
  );
}
