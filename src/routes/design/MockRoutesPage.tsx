import { mockCaptureRoutes } from "../../dev/mockAppState";

const groups = Array.from(new Set(mockCaptureRoutes.map((route) => route.group)));

export function MockRoutesPage() {
  const origin = typeof window === "undefined" ? "http://localhost:4001" : window.location.origin;

  return (
    <main className="min-h-screen bg-[#edf6fa] px-4 py-8 text-[#10202c] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4f7e90]">Figma capture map</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#173447] sm:text-5xl">EchoWrite UI states</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5f7280] sm:text-base">
            Use these URLs to capture the full product workflow into Figma. Mock states only run on local/dev hosts and are intended for design documentation.
          </p>
        </header>

        <div className="grid gap-5">
          {groups.map((group) => {
            const routes = mockCaptureRoutes.filter((route) => route.group === group);
            return (
              <section className="rounded-[1.5rem] border border-white/70 bg-white/72 p-4 shadow-[0_20px_70px_rgba(77,126,148,0.16)] sm:p-6" key={group}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold tracking-[-0.02em] text-[#173447]">{group}</h2>
                  <span className="rounded-full border border-[#bad7e4] bg-white px-3 py-1 text-xs font-semibold text-[#4f7e90]">{routes.length} views</span>
                </div>
                <div className="grid gap-3">
                  {routes.map((route) => (
                    <a
                      className="group grid gap-2 rounded-2xl border border-[#d5e7ee] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#9acfe3] hover:shadow-[0_14px_42px_rgba(77,126,148,0.16)]"
                      href={route.path}
                      key={`${route.group}-${route.path}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-[#10202c]">{route.title}</p>
                        <code className="rounded-full bg-[#edf6fa] px-3 py-1 text-xs font-semibold text-[#1e3a5f]">{route.path}</code>
                      </div>
                      <p className="text-sm leading-6 text-[#5f7280]">{route.notes}</p>
                      <p className="break-all text-xs font-medium text-[#4f7e90] group-hover:text-[#173447]">{origin}{route.path}</p>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
