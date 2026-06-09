import type { AppState } from "../../../appTypes";
import { primaryButtonClass, secondaryButtonClass } from "../../../classNames";
import { MarketingBlock, SectionIntro } from "../../../components/ui";

const tintedMarketingBlockClass = "echo-glass-panel !border-[#bad7e4]/70 !bg-white/34 shadow-[0_18px_54px_rgba(77,126,148,0.10)]";

export function BenefitsSection({ state, compact = false }: { state: AppState; compact?: boolean }) {
  return (
    <section className="border-t border-[#bad7e4]/45 bg-white/18" id="benefits">
      <div className="mx-auto grid max-w-7xl gap-8 px-3 py-12 sm:px-6 sm:py-16 lg:px-8">
        <SectionIntro eyebrow="Why use EchoWrite" title="Built for rewriting into your voice." body="Keep the meaning. Change the phrasing. Make it sound natural in your voice." />
        <div className="grid gap-4 md:grid-cols-3">
          <MarketingBlock className={tintedMarketingBlockClass} title="Fix stiff, awkward drafts" items={["Turn stiff source text into language that reads naturally", "Sharpen phrasing and flow", "Make rough AI output usable faster"]} />
          <MarketingBlock className={tintedMarketingBlockClass} title="Adapt your voice to different contexts" items={["Keep separate writing modes for emails, updates, bios, listings, and more", "Route samples into the closest mode automatically", "Split broader modes into narrower ones when needed"]} />
          <MarketingBlock className={tintedMarketingBlockClass} title="Get to a believable result faster" items={["Generate multiple directions", "Push the strongest option further in one more step", "Strip out the polished AI feel"]} />
        </div>
        {/* {compact ? <button className={secondaryButtonClass} type="button" onClick={() => state.navigate("/benefits")}>Read more benefits</button> : null} */}
        {/* {!compact ? <div className="grid gap-4 md:grid-cols-2"><MarketingBlock title="Train from real examples" items={["Use writing you have actually sent or published", "Build stronger voice matching from real samples instead of one-off prompts", "Learn from accepted rewrites as the system improves"]} /><MarketingBlock title="More control when you need it" items={["Use a saved writing mode or paste a style reference for one-off jobs", "Tune rewrite depth and strength without turning the app into a prompt playground", "Keep the simple path simple"]} /><MarketingBlock title="Useful while editing" items={["Generate multiple directions quickly", "Explore the best result one step further", "Use the strongest output as the new source when you want to narrow in"]} /><MarketingBlock title="Built around voice, not templates" items={["Track which writing mode was used", "Compare auto-selected modes against manual selection", "Keep refining how each mode actually sounds over time"]} /></div> : null} */}
      </div>
    </section>
  );
}

export function UseCasesSection() {
  return <section className="border-t border-[#bad7e4]/45 bg-white/18" id="use-cases"><div className="mx-auto grid max-w-7xl gap-8 px-3 py-12 sm:px-6 sm:py-16 lg:px-8"><SectionIntro eyebrow="Use cases" title="Use it anywhere words need to sound like yours." body="Use it for artist statements, emails, product copy, captions, bios, listings, and any draft that says the right thing in the wrong voice." /><div className="grid gap-4 md:grid-cols-4"><MarketingBlock className={tintedMarketingBlockClass} title="Creators" items={["Artist statements", "Gallery notes", "Social posts"]} /><MarketingBlock className={tintedMarketingBlockClass} title="Work" items={["Emails", "Internal updates", "Follow-ups"]} /><MarketingBlock className={tintedMarketingBlockClass} title="Commerce" items={["Product copy", "Listings", "Descriptions"]} /><MarketingBlock className={tintedMarketingBlockClass} title="Personal" items={["Replies", "Messages", "Short notes"]} /></div></div></section>;
}

export function PricingSection({ state, compact = false }: { state: AppState; compact?: boolean }) {
  return (
      <section className="border-t border-[#bad7e4]/45 bg-white/22" id="pricing">
      <div className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8">
        <SectionIntro eyebrow="Pricing" title="Start for free, upgrade to build a real voice workflow." body="The difference is simple: free lets you test the rewrite loop. Pro is where higher monthly limits, saved voice depth, and API access start to matter." />
        <div className="grid gap-4 py-8 md:grid-cols-3">
          <PriceCard name="Free" price="$0" items={["1 saved voice", "Up to 5 writing modes", "Limited monthly rewrites and source characters", "No API access"]} action="Start free" state={state} />
          <PriceCard name="Pro" price="$12/mo" items={["Multiple saved voices", "More writing modes and higher monthly limits", "API access for server-to-server rewrites", "Manage billing through Stripe"]} action="Choose Pro" state={state} featured />
          <PriceCard name="Team" price="Later" items={["Shared voice libraries", "Team workflows and admin controls", "Not part of the current product yet"]} action="Join waitlist" state={state} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button className={secondaryButtonClass} type="button" onClick={() => state.navigate("/api")}>View API docs</button>
        </div>
        {/* {!compact ? <div className="mt-10 grid gap-4 md:grid-cols-3"><MarketingBlock title="Free plan details" items={["Use the splash page and basic account features to test rewrite quality", "Good for proving whether EchoWrite is useful for your writing at all", "Best if you only need one voice and a small set of modes"]} /><MarketingBlock title="Pro plan details" items={["Built for repeat use, not one-off testing", "Keeps multiple voices and more writing modes available at once", "Better fit once EchoWrite becomes part of your normal workflow"]} /><MarketingBlock title="Team plan details" items={["This is not a finished team product yet", "Listed here so the pricing structure has a place to grow", "Not something to actively sell until the core product is stronger"]} /></div> : null} */}
        {/* {compact ? <button className={`${secondaryButtonClass} mt-6`} type="button" onClick={() => state.navigate("/pricing")}>View pricing details</button> : null} */}
      </div>
    </section>
  );
}

export function ApiDocsSection() {
  return (
    <section className="border-t border-[#bad7e4]/45 bg-white/18">
      <div className="mx-auto grid max-w-7xl gap-8 px-3 py-12 sm:px-6 sm:py-16 lg:px-8">
        <SectionIntro
          eyebrow="API"
          title="Server-to-server rewrites with a smaller launch contract."
          body="The public API is intentionally narrower than the internal app. Authenticate with a bearer API key, send source text plus a few rewrite controls, and get structured variants back."
        />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <MarketingBlock
            className={tintedMarketingBlockClass}
            title="Launch rules"
            items={[
              "Available on Pro only.",
              "Bearer auth using an EchoWrite API key.",
              "Monthly limits apply to API requests and total source characters.",
              "Internal tuning fields are not part of the public contract."
            ]}
          />
          <MarketingBlock
            className={tintedMarketingBlockClass}
            title="Supported request fields"
            items={[
              "sourceText",
              "personaId or modeId",
              "styleSample",
              "instructionBlurb",
              "outputFormat, targetMode, lengthPreference, variantCount"
            ]}
          />
        </div>
        <div className="grid gap-4">
          <ApiCodeBlock
            title="Request"
            code={`POST /api/v1/rewrite
Authorization: Bearer ew_live_...
Content-Type: application/json

{
  "sourceText": "Draft text to rewrite",
  "instructionBlurb": "Make it more direct",
  "personaId": null,
  "modeId": null,
  "styleSample": null,
  "outputFormat": "paragraphs",
  "targetMode": "natural",
  "lengthPreference": "same",
  "variantCount": 3
}`}
          />
          <ApiCodeBlock
            title="Success response"
            code={`{
  "rewriteRunId": "...",
  "variants": [
    { "id": "...", "text": "..." }
  ],
  "meta": {
    "provider": "openai",
    "model": "gpt-4.1-mini",
    "variantCount": 3
  }
}`}
          />
          <ApiCodeBlock
            title="Errors"
            code={`{
  "error": "Invalid API key",
  "code": "invalid_api_key",
  "details": null
}

{
  "error": "API access is not available on your current plan.",
  "code": "api_access_unavailable",
  "details": null
}

{
  "error": "API rate limit reached. Please try again later.",
  "code": "rate_limited",
  "details": { "retryAfterSeconds": 120 }
}

{
  "error": "You have reached your monthly API request limit.",
  "code": "monthly_api_requests_exceeded",
  "details": { "quota": 10000, "used": 10000 }
}`}
          />
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return <section className="border-t border-[#bad7e4]/45 bg-white/18"><div className="mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-16 lg:px-8"><SectionIntro eyebrow="FAQ" title="What people want to know first." body="EchoWrite is a rewrite tool, not a magic publish button. The goal is to get much closer to how you naturally write, with less generic AI texture and less manual prompt work." /><div className="grid gap-4 md:grid-cols-2"><MarketingBlock className={tintedMarketingBlockClass} title="What do I paste in?" items={["Paste in anything that says the right things but sounds wrong.", "Your own rough drafts, a stiff paraphrase, or AI output that still feels generic.", "EchoWrite works best when the source already has the right meaning and intent."]} /><MarketingBlock className={tintedMarketingBlockClass} title="What makes the result sound more like me?" items={["Real writing samples teach the system how you phrase, punctuate, and structure things.", "Writing modes help separate contexts like emails, updates, bios, and listings.", "Accepted rewrites also help tighten the voice over time."]} /><MarketingBlock className={tintedMarketingBlockClass} title="Will the first rewrite be final?" items={["Sometimes one rewrite is enough.", "Do more passes to fine tune.", "Quickly compare multiple echos, explore the best sounding one deeper, and iterate."]} /><MarketingBlock className={tintedMarketingBlockClass} title="Does this guarantee detector-safe writing?" items={["We cannot promise broad AI-detector safety.", "The goal is more natural writing, not false guarantees.", "You should still review anything important before sending or publishing."]} /></div></div></section>;
}

export function StaticInfoPage({ eyebrow, title, body, blocks }: { eyebrow: string; title: string; body: string; blocks: Array<[string, string]> }) {
  return <section className="border-t border-[#bad7e4]/45 bg-white/18"><div className="mx-auto grid max-w-7xl gap-8 px-3 py-12 sm:px-6 sm:py-16 lg:px-8"><SectionIntro eyebrow={eyebrow} title={title} body={body} /><div className="grid gap-4 md:grid-cols-3">{blocks.map(([blockTitle, blockBody]) => <MarketingBlock className={tintedMarketingBlockClass} key={blockTitle} title={blockTitle} items={[blockBody]} />)}</div></div></section>;
}

function PriceCard({ name, price, items, action, state, featured = false }: { name: string; price: string; items: string[]; action: string; state: AppState; featured?: boolean }) {
  return <section className={`echo-glass-panel rounded-[1.35rem] p-4 sm:p-6 ${featured ? "border-[#173447]/45 bg-white/44" : "bg-white/30"}`}><h3 className="text-xl font-semibold">{name}</h3><p className="mt-3 text-4xl font-semibold tracking-[-0.04em]">{price}</p><ul className="mt-5 flex flex-col gap-3 text-[#475569]">{items.map((item) => <li className="border-t border-[#bad7e4]/55 pt-3" key={item}>{item}</li>)}</ul><button className={`${featured ? primaryButtonClass : secondaryButtonClass} mt-6 w-full`} type="button" onClick={() => state.navigate("/signup")}>{action}</button></section>;
}

function ApiCodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <section className="echo-glass-panel rounded-[1.2rem] border border-[#bad7e4]/70 bg-white/34 p-4 shadow-[0_18px_54px_rgba(77,126,148,0.10)]">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#1e3a5f]">{title}</p>
      <pre className="mt-3 overflow-auto rounded-[0.9rem] border border-[#dbe3ec] bg-[#f8fafc] p-4 text-xs leading-6 text-[#334155]">{code}</pre>
    </section>
  );
}
