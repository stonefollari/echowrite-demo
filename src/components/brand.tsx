import { assetPath } from "../lib/demoEnv";

export function AppBootScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8fafc] px-3 text-[#0f172a]">
      <div className="flex flex-col items-center gap-3">
        <div className="grid size-10 place-items-center rounded-md bg-[#142b44] shadow-[0_0_26px_rgba(169,216,234,0.42)]">
          <img className="size-5" src={assetPath("icon/icon_logo.png")} alt="" aria-hidden="true" style={{ filter: "brightness(0) invert(1)" }} />
        </div>
        <Wordmark />
      </div>
    </main>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return <p className={`text-lg font-semibold uppercase leading-none tracking-[0.18em] ${light ? "text-[#e2e8f0]" : "text-[#1e3a5f]"}`}>ECHOWRITE</p>;
}

export function WordmarkInline() {
  return <span className="font-semibold uppercase tracking-widest text-[#1e3a5f]">ECHOWRITE</span>;
}
